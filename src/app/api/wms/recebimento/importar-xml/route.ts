import { NextRequest, NextResponse } from "next/server";
import { parseNfeXml, buildErpNfeFromXml } from "@/lib/nfeXmlParser";
import { getProducts, bulkSaveProducts } from "@/lib/serverProducts";
import { getRecebimentos } from "@/lib/serverRecebimento";
import { Produto } from "@/lib/productTypes";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
};

function findExistingProduct(
  existingProducts: Produto[],
  codProduto: string,
  ean: string,
  barra?: string
): Produto | undefined {
  const cleanCod = codProduto.trim().toUpperCase();
  const cleanEan = ean.replace(/\D/g, "");
  const cleanBarra = (barra || "").trim().toUpperCase();

  return existingProducts.find((p) => {
    const pCod = (p.cod_produto || "").trim().toUpperCase();
    const pEan = (p.ean || "").replace(/\D/g, "");
    const pBarra = (p.barra || "").trim().toUpperCase();

    if (cleanCod && pCod && pCod === cleanCod) return true;
    if (cleanEan.length >= 8 && pEan && pEan === cleanEan) return true;
    if (cleanBarra && pBarra && pBarra === cleanBarra) return true;
    return false;
  });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let xmlContent = "";
    let nomeArquivo = "nfe.xml";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json(
          { sucesso: false, mensagem: "Nenhum arquivo XML foi enviado." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      nomeArquivo = file.name || "nfe.xml";
      if (!nomeArquivo.toLowerCase().endsWith(".xml") && !file.type.includes("xml")) {
        return NextResponse.json(
          { sucesso: false, mensagem: "Formato inválido. Selecione um arquivo de NF-e com extensão .xml." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      xmlContent = await file.text();
    } else {
      const body = await req.json();
      xmlContent = String(body.xmlContent || "");
      nomeArquivo = String(body.fileName || "nfe.xml");
    }

    if (!xmlContent.trim()) {
      return NextResponse.json(
        { sucesso: false, mensagem: "O arquivo XML está vazio." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // 1. Parse estruturado da NF-e
    const parsed = parseNfeXml(xmlContent);

    // 2. Validação fiscal básica (NF-e cancelada no protocolo do XML)
    if (parsed.cancelada_sefaz) {
      return NextResponse.json(
        {
          sucesso: false,
          bloqueio: true,
          codigo_erro: "CANCELADA_SEFAZ",
          mensagem: `A NF-e ${parsed.numero_nfe} consta como CANCELADA no protocolo SEFAZ (cStat ${parsed.cstat_sefaz}). Recebimento bloqueado.`,
          motivo_bloqueio: "Nota fiscal cancelada no XML/SEFAZ.",
          origem: "xml",
          nomeArquivo,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    // 3. Verificação de duplicidade no histórico de recebimentos
    const recebimentosExistentes = await getRecebimentos();
    const jaFinalizada = recebimentosExistentes.find(
      (r) => r.chave_nfe === parsed.chave_nfe && r.status === "recebido"
    );
    if (jaFinalizada) {
      return NextResponse.json(
        {
          sucesso: false,
          bloqueio: true,
          codigo_erro: "JA_RECEBIDA",
          mensagem: `A NF-e ${parsed.numero_nfe} (Chave ${parsed.chave_nfe}) já foi recebida e finalizada no CD.`,
          motivo_bloqueio: "Tentativa de importação em duplicidade.",
          origem: "xml",
          nomeArquivo,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    // 4. Validação contra o cadastro de produtos + inclusão automática de produtos novos
    const existingProducts = await getProducts();
    const productsToCreate: Partial<Produto>[] = [];
    const pendingCreationKeys = new Set<string>();
    const productStatusMap = new Map<
      string,
      {
        status: "novo_cadastrado" | "existente";
        codProdutoCadastro: string;
        eanCadastro?: string;
        barraCadastro?: string;
      }
    >();

    let produtosJaExistentes = 0;

    for (const item of parsed.itens) {
      const existing = findExistingProduct(existingProducts, item.cod_produto, item.ean, item.barra);
      if (existing) {
        produtosJaExistentes++;
        productStatusMap.set(String(item.nItem), {
          status: "existente",
          codProdutoCadastro: existing.cod_produto,
          eanCadastro: existing.ean || undefined,
          barraCadastro: existing.barra || undefined,
        });
      } else {
        const dedupKey = `${item.cod_produto.toUpperCase()}|${item.ean || item.barra || ""}`;
        const eanForSave = item.ean ? item.ean.replace(/\D/g, "") : "";
        const barraForSave = eanForSave ? (item.barra || "") : (item.barra || item.cod_produto.toUpperCase());

        if (!pendingCreationKeys.has(dedupKey)) {
          pendingCreationKeys.add(dedupKey);
          productsToCreate.push({
            cod_produto: item.cod_produto,
            descricao: item.descricao,
            ean: eanForSave,
            barra: barraForSave,
          });
        }

        productStatusMap.set(String(item.nItem), {
          status: "novo_cadastrado",
          codProdutoCadastro: item.cod_produto,
          eanCadastro: eanForSave || undefined,
          barraCadastro: barraForSave || undefined,
        });
      }
    }

    let novosSalvos: Produto[] = [];
    if (productsToCreate.length > 0) {
      const savedResult = await bulkSaveProducts(productsToCreate);
      novosSalvos = savedResult.saved;
    }

    const nfe = buildErpNfeFromXml(parsed, productStatusMap);

    const msgCadastro =
      novosSalvos.length > 0
        ? `${novosSalvos.length} novo(s) produto(s) cadastrado(s) automaticamente e ${produtosJaExistentes} já existente(s).`
        : `Todos os ${produtosJaExistentes} item(ns) já estavam cadastrados no catálogo de produtos.`;

    return NextResponse.json(
      {
        sucesso: true,
        origem: "xml",
        nomeArquivo,
        mensagem: `XML da NF-e ${nfe.numero_nfe} importado com sucesso! ${msgCadastro}`,
        nfe,
        resumoProdutos: {
          totalItensXml: parsed.itens.length,
          produtosNovosCadastrados: novosSalvos.length,
          produtosJaExistentes,
          novosProdutos: novosSalvos.map((p) => ({
            id: p.id,
            cod_produto: p.cod_produto,
            descricao: p.descricao,
            ean: p.ean,
            barra: p.barra,
          })),
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao processar arquivo XML da NF-e.";
    console.error("POST /api/wms/recebimento/importar-xml erro:", err);
    return NextResponse.json(
      {
        sucesso: false,
        bloqueio: true,
        mensagem: message,
        motivo_bloqueio: message,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}
