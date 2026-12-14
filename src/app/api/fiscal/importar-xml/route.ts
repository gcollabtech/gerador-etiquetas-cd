import { NextRequest, NextResponse } from "next/server";
import { processAndPersistNfeXml } from "@/lib/serverFiscalPipeline";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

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
          { status: 400, headers: NO_STORE }
        );
      }
      nomeArquivo = file.name || "nfe.xml";
      if (!nomeArquivo.toLowerCase().endsWith(".xml") && !file.type.includes("xml")) {
        return NextResponse.json(
          { sucesso: false, mensagem: "Formato inválido. Envie um arquivo NF-e com extensão .xml." },
          { status: 400, headers: NO_STORE }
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
        { status: 400, headers: NO_STORE }
      );
    }

    const result = await processAndPersistNfeXml(xmlContent, nomeArquivo);

    const msgForn = result.fornecedor
      ? result.fornecedorNovo
        ? `Fornecedor "${result.fornecedor.razao_social}" cadastrado.`
        : `Fornecedor "${result.fornecedor.razao_social}" vinculado.`
      : "";
    const msgProd =
      result.novosProdutos.length > 0
        ? `${result.novosProdutos.length} produto(s) novo(s) cadastrado(s) e ${result.produtosJaExistentes} atualizado(s) com dados fiscais.`
        : `${result.produtosJaExistentes} produto(s) atualizado(s) com dados fiscais.`;

    const tipoLabel =
      result.parsed.tipo_documento === "NFSE"
        ? "NFS-e (Serviços)"
        : result.parsed.tipo_documento === "NFCE"
        ? "NFC-e (Mod. 65)"
        : "NF-e (Mod. 55)";

    return NextResponse.json(
      {
        sucesso: true,
        tipo_documento: result.parsed.tipo_documento,
        mensagem: `${tipoLabel} nº ${result.fiscalNota.numero_nfe} gravada no Módulo Fiscal (${result.itensFiscaisSalvos} item(ns) e impostos). ${msgForn} ${msgProd}`,
        nota: result.fiscalNota,
        fornecedor: result.fornecedor,
        fornecedorNovo: result.fornecedorNovo,
        resumoProdutos: {
          totalItensXml: result.parsed.itens.length,
          produtosNovosCadastrados: result.novosProdutos.length,
          produtosJaExistentes: result.produtosJaExistentes,
          totalCatalogo: result.totalCatalogo,
        },
      },
      { headers: NO_STORE }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao importar XML fiscal.";
    console.error("POST /api/fiscal/importar-xml erro:", err);
    return NextResponse.json(
      { sucesso: false, mensagem: message },
      { status: 400, headers: NO_STORE }
    );
  }
}
