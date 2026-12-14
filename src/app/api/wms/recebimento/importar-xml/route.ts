import { NextRequest, NextResponse } from "next/server";
import { parseNfeXml, buildErpNfeFromXml } from "@/lib/nfeXmlParser";
import { processAndPersistNfeXml } from "@/lib/serverFiscalPipeline";
import { getRecebimentos } from "@/lib/serverRecebimento";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
};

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

    // 4. Pipeline unificado: Fornecedor + Cadastro Único de Produtos (com dados fiscais) + Módulo Fiscal (NF-e e Impostos)
    const unified = await processAndPersistNfeXml(xmlContent, nomeArquivo);
    const {
      novosProdutos: novosSalvos,
      produtosJaExistentes,
      totalCatalogo,
      statusMap,
      fornecedor,
      fornecedorNovo,
      fiscalNota,
    } = unified;
    const nfe = buildErpNfeFromXml(parsed, statusMap);

    const msgCadastro =
      novosSalvos.length > 0
        ? `${novosSalvos.length} novo(s) produto(s) lançado(s) no Cadastro Único e ${produtosJaExistentes} já existente(s).`
        : `Todos os ${produtosJaExistentes} item(ns) já estavam cadastrados no Cadastro Único.`;
    const msgFiscal = fornecedor
      ? ` Dados fiscais da NF-e e fornecedor (${fornecedorNovo ? "novo" : "atualizado"}) gravados no Módulo Fiscal.`
      : " Dados fiscais da NF-e gravados no Módulo Fiscal.";

    const tipoLabel =
      parsed.tipo_documento === "NFSE"
        ? "NFS-e (Serviços)"
        : parsed.tipo_documento === "NFCE"
        ? "NFC-e (Mod. 65)"
        : "NF-e (Mod. 55)";

    return NextResponse.json(
      {
        sucesso: true,
        origem: "xml",
        tipo_documento: parsed.tipo_documento,
        nomeArquivo,
        mensagem: `XML ${tipoLabel} nº ${nfe.numero_nfe} importado com sucesso! ${msgCadastro}${msgFiscal}`,
        nfe,
        fiscalNotaId: fiscalNota.id,
        fornecedor: fornecedor
          ? {
              id: fornecedor.id,
              cnpj_cpf: fornecedor.cnpj_cpf,
              razao_social: fornecedor.razao_social,
              novo: fornecedorNovo,
            }
          : undefined,
        resumoProdutos: {
          totalItensXml: parsed.itens.length,
          produtosNovosCadastrados: novosSalvos.length,
          produtosJaExistentes,
          totalCatalogo,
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
