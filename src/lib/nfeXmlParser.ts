import { ErpNfeInfo } from "./wmsRecebimentoTypes";

export interface ParsedXmlNfeItem {
  nItem: number;
  cod_produto: string;
  descricao: string;
  ean: string;
  barra?: string;
  ncm?: string;
  unidade_medida: string;
  qtd_nota: number;
  fator_conversao: number;
  valor_unitario?: number;
  valor_total?: number;
  lote?: string;
  data_fabricacao?: string;
  data_validade?: string;
  pedido_compra_item?: string;
}

export interface ParsedXmlNfeResult {
  chave_nfe: string;
  numero_nfe: string;
  serie_nfe: string;
  data_emissao: string;
  fornecedor_nome: string;
  fornecedor_cnpj: string;
  pedido_compra: string;
  valor_total: number;
  protocolo_sefaz?: string;
  cstat_sefaz?: string;
  cancelada_sefaz: boolean;
  itens: ParsedXmlNfeItem[];
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .trim();
}

/**
 * Extrai o conteúdo interno da primeira ocorrência de uma tag XML (suportando prefixo de namespace opcional).
 */
function extractTagBlock(xml: string, tagName: string): string | null {
  const regex = new RegExp(
    `<(?:[a-zA-Z0-9_-]+:)?${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${tagName}>`,
    "i"
  );
  const match = xml.match(regex);
  return match && match[1] !== undefined ? match[1] : null;
}

function extractTagText(xml: string, tagName: string): string {
  const raw = extractTagBlock(xml, tagName);
  if (!raw) return "";
  return decodeXmlEntities(raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"));
}

function extractAllTagBlocks(xml: string, tagName: string): { attrs: string; content: string }[] {
  const regex = new RegExp(
    `<(?:[a-zA-Z0-9_-]+:)?${tagName}(\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${tagName}>`,
    "gi"
  );
  const results: { attrs: string; content: string }[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    results.push({
      attrs: match[1] || "",
      content: match[2] || "",
    });
  }
  return results;
}

function formatCnpjOrCpf(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
  }
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  return raw;
}

function formatNumeroNfe(nNF: string): string {
  const digits = nNF.replace(/\D/g, "");
  if (!digits) return nNF;
  const padded = digits.padStart(9, "0");
  return `${padded.slice(0, 3)}.${padded.slice(3, 6)}.${padded.slice(6, 9)}`;
}

function normalizeEanFromXml(rawEan: string, rawEanTrib: string): string {
  for (const candidate of [rawEan, rawEanTrib]) {
    const clean = (candidate || "").trim().toUpperCase();
    if (!clean || clean === "SEM GTIN" || clean === "SEM EAN" || clean === "NAO INFORMADO") {
      continue;
    }
    const digits = clean.replace(/\D/g, "");
    if (digits.length >= 8 && digits.length <= 14 && !/^0+$/.test(digits)) {
      return digits;
    }
  }
  return "";
}

function parseNumber(raw: string): number {
  if (!raw) return 0;
  const normalized = raw.trim().replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Faz o parse de um arquivo XML padrão SEFAZ NF-e (nfeProc ou NFe, versões 3.10 / 4.00)
 * extraindo cabeçalho fiscal, emitente, protocolo e todos os itens (<det><prod>).
 */
export function parseNfeXml(xmlContent: string): ParsedXmlNfeResult {
  const xml = (xmlContent || "").trim();
  if (!xml || !xml.includes("<")) {
    throw new Error("O arquivo enviado não contém um XML válido.");
  }

  const infNFeBlock = extractTagBlock(xml, "infNFe");
  if (!infNFeBlock) {
    throw new Error("Estrutura de NF-e (<infNFe>) não encontrada no arquivo XML.");
  }

  // 1. Chave de 44 dígitos
  let chave = extractTagText(xml, "chNFe").replace(/\D/g, "");
  if (chave.length !== 44) {
    const idAttrMatch = xml.match(/<(?:[a-zA-Z0-9_-]+:)?infNFe[^>]*\bId=["'](?:NFe)?(\d{44})["']/i);
    if (idAttrMatch && idAttrMatch[1]) {
      chave = idAttrMatch[1];
    }
  }

  // 2. Identificação da NF-e (<ide>)
  const ideBlock = extractTagBlock(infNFeBlock, "ide") || "";
  const nNF = extractTagText(ideBlock, "nNF");
  const serie = extractTagText(ideBlock, "serie") || "1";
  const dhEmi = extractTagText(ideBlock, "dhEmi") || extractTagText(ideBlock, "dEmi");
  const dataEmissao = dhEmi ? dhEmi.slice(0, 10) : new Date().toISOString().slice(0, 10);

  if (!nNF) {
    throw new Error("Número da NF-e (<nNF>) não localizado no XML.");
  }

  // Se o XML de teste não tiver chave de 44 dígitos, gera chave determinística válida de 44 dígitos
  if (chave.length !== 44) {
    const fallbackSeed = `${dataEmissao.replace(/\D/g, "")}${nNF.replace(/\D/g, "")}${serie.replace(/\D/g, "")}`;
    chave = fallbackSeed.padEnd(44, "0").slice(0, 44);
  }

  // 3. Emitente / Fornecedor (<emit>)
  const emitBlock = extractTagBlock(infNFeBlock, "emit") || "";
  const fornecedorNome =
    extractTagText(emitBlock, "xNome") ||
    extractTagText(emitBlock, "xFant") ||
    "FORNECEDOR NÃO IDENTIFICADO";
  const cnpjRaw = extractTagText(emitBlock, "CNPJ") || extractTagText(emitBlock, "CPF");
  const fornecedorCnpj = formatCnpjOrCpf(cnpjRaw);

  // 4. Valor Total (<total><ICMSTot><vNF>)
  const totalBlock = extractTagBlock(infNFeBlock, "ICMSTot") || extractTagBlock(infNFeBlock, "total") || "";
  const valorTotal = parseNumber(extractTagText(totalBlock, "vNF"));

  // 5. Pedido de Compra (<compra><xPed>)
  const compraBlock = extractTagBlock(infNFeBlock, "compra") || "";
  let pedidoCompra = extractTagText(compraBlock, "xPed");

  // 6. Protocolo SEFAZ (<protNFe><infProt>)
  const infProtBlock = extractTagBlock(xml, "infProt") || "";
  const protocoloSefaz = extractTagText(infProtBlock, "nProt") || undefined;
  const cstatSefaz = extractTagText(infProtBlock, "cStat") || undefined;
  const canceladaSefaz = cstatSefaz === "101" || cstatSefaz === "135" || cstatSefaz === "151" || cstatSefaz === "155";

  // 7. Itens da NF-e (<det>)
  const detBlocks = extractAllTagBlocks(infNFeBlock, "det");
  if (detBlocks.length === 0) {
    throw new Error("Nenhum item de produto (<det><prod>) encontrado no XML da NF-e.");
  }

  const itens: ParsedXmlNfeItem[] = [];
  for (let i = 0; i < detBlocks.length; i++) {
    const det = detBlocks[i]!;
    const prodBlock = extractTagBlock(det.content, "prod");
    if (!prodBlock) continue;

    const nItemMatch = det.attrs.match(/nItem=["'](\d+)["']/i);
    const nItem = nItemMatch ? Number.parseInt(nItemMatch[1] || String(i + 1), 10) : i + 1;

    const cProd = extractTagText(prodBlock, "cProd").trim();
    const xProd = extractTagText(prodBlock, "xProd").trim().toUpperCase();
    const cEAN = extractTagText(prodBlock, "cEAN");
    const cEANTrib = extractTagText(prodBlock, "cEANTrib");
    const ean = normalizeEanFromXml(cEAN, cEANTrib);
    const ncm = extractTagText(prodBlock, "NCM") || undefined;

    const uCom = (extractTagText(prodBlock, "uCom") || "UN").trim().toUpperCase();
    const qCom = parseNumber(extractTagText(prodBlock, "qCom"));
    const qTrib = parseNumber(extractTagText(prodBlock, "qTrib"));
    const vUnCom = parseNumber(extractTagText(prodBlock, "vUnCom"));
    const vProd = parseNumber(extractTagText(prodBlock, "vProd"));
    const xPedItem = extractTagText(prodBlock, "xPed") || undefined;

    if (!pedidoCompra && xPedItem) {
      pedidoCompra = xPedItem;
    }

    // Rastreabilidade de lote e validade (<rastro>)
    const rastroBlock = extractTagBlock(prodBlock, "rastro") || "";
    const lote = extractTagText(rastroBlock, "nLote") || undefined;
    const dataFabricacao = extractTagText(rastroBlock, "dFab") || undefined;
    const dataValidade = extractTagText(rastroBlock, "dVal") || undefined;

    // Estima fator de conversão quando unidade comercial é caixa/fardo e qTrib > qCom
    let fatorConversao = 1;
    let qtdNota = qCom > 0 ? Math.round(qCom * 1000) / 1000 : 1;
    if (qCom > 0 && qTrib > qCom && Number.isInteger(Math.round((qTrib / qCom) * 100) / 100)) {
      const ratio = Math.round(qTrib / qCom);
      if (ratio > 1 && ratio <= 1000) {
        fatorConversao = ratio;
        qtdNota = Math.round(qTrib);
      }
    }

    const codProdutoFinal = cProd || `XML-${nNF}-${String(nItem).padStart(3, "0")}`;
    // Se não houver EAN válido, usa o código do produto como barra Code 128 para cadastro e bipagem
    const barra = !ean ? codProdutoFinal.toUpperCase() : undefined;

    if (!xProd) continue;

    itens.push({
      nItem,
      cod_produto: codProdutoFinal,
      descricao: xProd,
      ean,
      barra,
      ncm,
      unidade_medida: uCom,
      qtd_nota: qtdNota,
      fator_conversao: fatorConversao,
      valor_unitario: vUnCom || undefined,
      valor_total: vProd || undefined,
      lote,
      data_fabricacao: dataFabricacao,
      data_validade: dataValidade,
      pedido_compra_item: xPedItem,
    });
  }

  if (itens.length === 0) {
    throw new Error("Não foi possível extrair produtos válidos dos nós <det> do XML.");
  }

  return {
    chave_nfe: chave,
    numero_nfe: formatNumeroNfe(nNF),
    serie_nfe: serie,
    data_emissao: dataEmissao,
    fornecedor_nome: fornecedorNome.toUpperCase(),
    fornecedor_cnpj: fornecedorCnpj,
    pedido_compra: pedidoCompra || `XML-NF-${nNF}`,
    valor_total: valorTotal || itens.reduce((acc, it) => acc + (it.valor_total || 0), 0),
    protocolo_sefaz: protocoloSefaz,
    cstat_sefaz: cstatSefaz,
    cancelada_sefaz: canceladaSefaz,
    itens,
  };
}

/**
 * Converte um XML parseado para o formato ErpNfeInfo usado na conferência do Módulo 02.
 */
export function buildErpNfeFromXml(
  parsed: ParsedXmlNfeResult,
  productStatusMap: Map<string, { status: "novo_cadastrado" | "existente"; codProdutoCadastro: string; eanCadastro?: string; barraCadastro?: string }>
): ErpNfeInfo {
  return {
    chave_nfe: parsed.chave_nfe,
    numero_nfe: parsed.numero_nfe,
    serie_nfe: parsed.serie_nfe,
    data_emissao: parsed.data_emissao,
    fornecedor_nome: parsed.fornecedor_nome,
    fornecedor_cnpj: parsed.fornecedor_cnpj,
    pedido_compra: parsed.pedido_compra,
    valor_total: parsed.valor_total,
    autorizada: !parsed.cancelada_sefaz,
    cancelada_sefaz: parsed.cancelada_sefaz,
    ja_recebida: false,
    status_erp: parsed.cancelada_sefaz ? "cancelada" : "autorizada",
    itens: parsed.itens.map((it, idx) => {
      const lookup = productStatusMap.get(String(it.nItem));
      const codFinal = lookup?.codProdutoCadastro || it.cod_produto;
      const eanFinal = lookup?.eanCadastro || it.ean || lookup?.barraCadastro || it.barra || codFinal;
      const rua = String(Math.floor(idx / 8) + 1).padStart(2, "0");
      const predio = String(Math.floor((idx % 8) / 4) + 1).padStart(2, "0");
      const apto = String((idx % 4) + 1).padStart(2, "0");

      return {
        cod_produto: codFinal,
        descricao: it.descricao,
        ean: eanFinal,
        barra: lookup?.barraCadastro || it.barra,
        codigo_caixa_master: it.fator_conversao > 1 ? `CX-${codFinal}` : undefined,
        fator_conversao: it.fator_conversao,
        qtd_nota: it.qtd_nota,
        unidade_medida: it.unidade_medida,
        lote_sugerido: it.lote || `LT-${parsed.data_emissao.replace(/-/g, "").slice(0, 6)}-${String(idx + 1).padStart(2, "0")}`,
        validade_meses: 12,
        data_fabricacao: it.data_fabricacao,
        data_validade: it.data_validade,
        endereco_sugerido: `R${rua}-P${predio}-N01-A${apto}`,
        ncm: it.ncm,
        valor_unitario: it.valor_unitario,
        produto_status: lookup?.status || "existente",
      };
    }),
  };
}
