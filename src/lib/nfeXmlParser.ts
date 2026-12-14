import { ErpNfeInfo } from "./wmsRecebimentoTypes";
import { FiscalDuplicata, FiscalPagamento } from "./fiscalTypes";

export interface ParsedXmlEmitente {
  cnpj_cpf: string;
  cnpj_cpf_limpo: string;
  razao_social: string;
  nome_fantasia?: string;
  inscricao_estadual?: string;
  inscricao_estadual_st?: string;
  inscricao_municipal?: string;
  cnae?: string;
  crt?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  codigo_municipio?: string;
  municipio?: string;
  uf?: string;
  cep?: string;
  codigo_pais?: string;
  pais?: string;
  telefone?: string;
}

export interface ParsedXmlDestinatario {
  cnpj_cpf?: string;
  razao_social?: string;
  inscricao_estadual?: string;
  uf?: string;
  municipio?: string;
}

export interface ParsedXmlTotais {
  v_bc: number;
  v_icms: number;
  v_icms_deson: number;
  v_fcp: number;
  v_bc_st: number;
  v_st: number;
  v_fcp_st: number;
  v_fcp_st_ret: number;
  v_prod: number;
  v_frete: number;
  v_seg: number;
  v_desc: number;
  v_ii: number;
  v_ipi: number;
  v_ipi_devol: number;
  v_pis: number;
  v_cofins: number;
  v_outro: number;
  v_nf: number;
  v_tot_trib: number;
}

export interface ParsedXmlTransporte {
  mod_frete?: string;
  transportadora_cnpj_cpf?: string;
  transportadora_nome?: string;
  veiculo_placa?: string;
  veiculo_uf?: string;
  volumes_qtd?: number;
  volumes_especie?: string;
  peso_liquido?: number;
  peso_bruto?: number;
}

export interface ParsedXmlItemImpostos {
  v_tot_trib: number;
  icms_orig?: string;
  icms_cst_csosn?: string;
  icms_mod_bc?: string;
  icms_p_red_bc?: number;
  icms_v_bc: number;
  icms_p_icms: number;
  icms_v_icms: number;
  icms_v_bc_st: number;
  icms_p_mva_st?: number;
  icms_p_icms_st?: number;
  icms_v_icms_st: number;
  icms_p_fcp?: number;
  icms_v_fcp: number;
  icms_v_fcp_st: number;
  icms_p_cred_sn?: number;
  icms_v_cred_icms_sn: number;
  icms_v_icms_deson: number;
  ipi_cst?: string;
  ipi_c_enq?: string;
  ipi_v_bc: number;
  ipi_p_ipi: number;
  ipi_v_ipi: number;
  pis_cst?: string;
  pis_v_bc: number;
  pis_p_pis: number;
  pis_v_pis: number;
  cofins_cst?: string;
  cofins_v_bc: number;
  cofins_p_cofins: number;
  cofins_v_cofins: number;
  ii_v_bc: number;
  ii_v_ii: number;
  difal_v_icms_uf_dest: number;
  difal_v_fcp_uf_dest: number;
  impostos_extras_json?: Record<string, unknown>;
}

export interface ParsedXmlNfeItem {
  nItem: number;
  cod_produto: string;
  descricao: string;
  ean: string;
  ean_trib?: string;
  barra?: string;
  ncm?: string;
  cest?: string;
  extipi?: string;
  cfop?: string;
  unidade_medida: string;
  q_com: number;
  u_trib?: string;
  q_trib?: number;
  v_un_trib?: number;
  qtd_nota: number;
  fator_conversao: number;
  valor_unitario?: number;
  valor_total?: number;
  v_frete: number;
  v_seg: number;
  v_desc: number;
  v_outro: number;
  ind_tot?: string;
  lote?: string;
  data_fabricacao?: string;
  data_validade?: string;
  pedido_compra_item?: string;
  n_item_ped?: string;
  impostos: ParsedXmlItemImpostos;
}

export interface ParsedXmlNfeResult {
  chave_nfe: string;
  numero_nfe: string;
  serie_nfe: string;
  modelo?: string;
  natureza_operacao?: string;
  tipo_nf?: string;
  id_destino?: string;
  finalidade?: string;
  codigo_uf?: string;
  codigo_municipio_fg?: string;
  ambiente?: string;
  data_emissao: string;
  data_emissao_iso?: string;
  data_saida_entrada_iso?: string;
  fornecedor_nome: string;
  fornecedor_cnpj: string;
  emitente: ParsedXmlEmitente;
  destinatario: ParsedXmlDestinatario;
  totais: ParsedXmlTotais;
  transporte: ParsedXmlTransporte;
  pedido_compra: string;
  fatura_numero?: string;
  fatura_valor_liquido?: number;
  duplicatas: FiscalDuplicata[];
  pagamentos: FiscalPagamento[];
  info_complementar?: string;
  info_fisco?: string;
  valor_total: number;
  protocolo_sefaz?: string;
  cstat_sefaz?: string;
  xmotivo_sefaz?: string;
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

export function formatCnpjOrCpf(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
  }
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  return raw;
}

function formatCep(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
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

function parseOptionalNumber(raw: string): number | undefined {
  if (!raw || !raw.trim()) return undefined;
  const normalized = raw.trim().replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseIsoTimestamp(raw: string): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const d = new Date(raw.trim());
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString();
  }
  return undefined;
}

function parseItemImpostos(impostoBlock: string): ParsedXmlItemImpostos {
  const icmsBlock = extractTagBlock(impostoBlock, "ICMS") || "";
  const ipiBlock = extractTagBlock(impostoBlock, "IPI") || "";
  const pisBlock = extractTagBlock(impostoBlock, "PIS") || "";
  const cofinsBlock = extractTagBlock(impostoBlock, "COFINS") || "";
  const iiBlock = extractTagBlock(impostoBlock, "II") || "";
  const difalBlock = extractTagBlock(impostoBlock, "ICMSUFDest") || "";
  const ibsCbsBlock = extractTagBlock(impostoBlock, "IBSCBS") || "";

  const extras: Record<string, unknown> = {};
  if (ibsCbsBlock) {
    extras.ibs_cbs = {
      cst: extractTagText(ibsCbsBlock, "CST") || undefined,
      cClassTrib: extractTagText(ibsCbsBlock, "cClassTrib") || undefined,
      vBC: parseOptionalNumber(extractTagText(ibsCbsBlock, "vBC")),
      vIBS: parseOptionalNumber(extractTagText(ibsCbsBlock, "vIBS")),
      vCBS: parseOptionalNumber(extractTagText(ibsCbsBlock, "vCBS")),
    };
  }

  return {
    v_tot_trib: parseNumber(extractTagText(impostoBlock, "vTotTrib")),
    icms_orig: extractTagText(icmsBlock, "orig") || undefined,
    icms_cst_csosn: extractTagText(icmsBlock, "CST") || extractTagText(icmsBlock, "CSOSN") || undefined,
    icms_mod_bc: extractTagText(icmsBlock, "modBC") || undefined,
    icms_p_red_bc: parseOptionalNumber(extractTagText(icmsBlock, "pRedBC")),
    icms_v_bc: parseNumber(extractTagText(icmsBlock, "vBC")),
    icms_p_icms: parseNumber(extractTagText(icmsBlock, "pICMS")),
    icms_v_icms: parseNumber(extractTagText(icmsBlock, "vICMS")),
    icms_v_bc_st: parseNumber(extractTagText(icmsBlock, "vBCST")),
    icms_p_mva_st: parseOptionalNumber(extractTagText(icmsBlock, "pMVAST")),
    icms_p_icms_st: parseOptionalNumber(extractTagText(icmsBlock, "pICMSST")),
    icms_v_icms_st: parseNumber(extractTagText(icmsBlock, "vICMSST")),
    icms_p_fcp: parseOptionalNumber(extractTagText(icmsBlock, "pFCP")),
    icms_v_fcp: parseNumber(extractTagText(icmsBlock, "vFCP")),
    icms_v_fcp_st: parseNumber(extractTagText(icmsBlock, "vFCPST")),
    icms_p_cred_sn: parseOptionalNumber(extractTagText(icmsBlock, "pCredSN")),
    icms_v_cred_icms_sn: parseNumber(extractTagText(icmsBlock, "vCredICMSSN")),
    icms_v_icms_deson: parseNumber(extractTagText(icmsBlock, "vICMSDeson")),
    ipi_cst: extractTagText(ipiBlock, "CST") || undefined,
    ipi_c_enq: extractTagText(ipiBlock, "cEnq") || undefined,
    ipi_v_bc: parseNumber(extractTagText(ipiBlock, "vBC")),
    ipi_p_ipi: parseNumber(extractTagText(ipiBlock, "pIPI")),
    ipi_v_ipi: parseNumber(extractTagText(ipiBlock, "vIPI")),
    pis_cst: extractTagText(pisBlock, "CST") || undefined,
    pis_v_bc: parseNumber(extractTagText(pisBlock, "vBC")),
    pis_p_pis: parseNumber(extractTagText(pisBlock, "pPIS")),
    pis_v_pis: parseNumber(extractTagText(pisBlock, "vPIS")),
    cofins_cst: extractTagText(cofinsBlock, "CST") || undefined,
    cofins_v_bc: parseNumber(extractTagText(cofinsBlock, "vBC")),
    cofins_p_cofins: parseNumber(extractTagText(cofinsBlock, "pCOFINS")),
    cofins_v_cofins: parseNumber(extractTagText(cofinsBlock, "vCOFINS")),
    ii_v_bc: parseNumber(extractTagText(iiBlock, "vBC")),
    ii_v_ii: parseNumber(extractTagText(iiBlock, "vII")),
    difal_v_icms_uf_dest: parseNumber(extractTagText(difalBlock, "vICMSUFDest")),
    difal_v_fcp_uf_dest: parseNumber(extractTagText(difalBlock, "vFCPUFDest")),
    impostos_extras_json: extras,
  };
}

/**
 * Faz o parse completo de um arquivo XML padrão SEFAZ NF-e (nfeProc ou NFe, versões 3.10 / 4.00)
 * extraindo cabeçalho fiscal, emitente/fornecedor, destinatário, totais ICMSTot, transporte,
 * cobrança, pagamentos, informações adicionais, protocolo e todos os itens + impostos.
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
  const modelo = extractTagText(ideBlock, "mod") || "55";
  const naturezaOperacao = extractTagText(ideBlock, "natOp") || undefined;
  const tipoNf = extractTagText(ideBlock, "tpNF") || undefined;
  const idDestino = extractTagText(ideBlock, "idDest") || undefined;
  const finalidade = extractTagText(ideBlock, "finNFe") || undefined;
  const codigoUf = extractTagText(ideBlock, "cUF") || undefined;
  const codigoMunicipioFg = extractTagText(ideBlock, "cMunFG") || undefined;
  const ambiente = extractTagText(ideBlock, "tpAmb") || undefined;
  const dhEmiRaw = extractTagText(ideBlock, "dhEmi") || extractTagText(ideBlock, "dEmi");
  const dhSaiEntRaw = extractTagText(ideBlock, "dhSaiEnt") || extractTagText(ideBlock, "dSaiEnt");
  const dataEmissao = dhEmiRaw ? dhEmiRaw.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const dataEmissaoIso = parseIsoTimestamp(dhEmiRaw) || new Date().toISOString();
  const dataSaidaEntradaIso = parseIsoTimestamp(dhSaiEntRaw);

  if (!nNF) {
    throw new Error("Número da NF-e (<nNF>) não localizado no XML.");
  }

  if (chave.length !== 44) {
    const fallbackSeed = `${dataEmissao.replace(/\D/g, "")}${nNF.replace(/\D/g, "")}${serie.replace(/\D/g, "")}`;
    chave = fallbackSeed.padEnd(44, "0").slice(0, 44);
  }

  // 3. Emitente / Fornecedor (<emit> + <enderEmit>)
  const emitBlock = extractTagBlock(infNFeBlock, "emit") || "";
  const enderEmitBlock = extractTagBlock(emitBlock, "enderEmit") || "";
  const fornecedorNome = (
    extractTagText(emitBlock, "xNome") ||
    extractTagText(emitBlock, "xFant") ||
    "FORNECEDOR NÃO IDENTIFICADO"
  ).toUpperCase();
  const cnpjRaw = extractTagText(emitBlock, "CNPJ") || extractTagText(emitBlock, "CPF");
  const cnpjLimpo = cnpjRaw.replace(/\D/g, "");
  const fornecedorCnpj = formatCnpjOrCpf(cnpjRaw);

  const emitente: ParsedXmlEmitente = {
    cnpj_cpf: fornecedorCnpj,
    cnpj_cpf_limpo: cnpjLimpo,
    razao_social: fornecedorNome,
    nome_fantasia: extractTagText(emitBlock, "xFant").toUpperCase() || undefined,
    inscricao_estadual: extractTagText(emitBlock, "IE") || undefined,
    inscricao_estadual_st: extractTagText(emitBlock, "IEST") || undefined,
    inscricao_municipal: extractTagText(emitBlock, "IM") || undefined,
    cnae: extractTagText(emitBlock, "CNAE") || undefined,
    crt: extractTagText(emitBlock, "CRT") || undefined,
    logradouro: extractTagText(enderEmitBlock, "xLgr") || undefined,
    numero: extractTagText(enderEmitBlock, "nro") || undefined,
    complemento: extractTagText(enderEmitBlock, "xCpl") || undefined,
    bairro: extractTagText(enderEmitBlock, "xBairro") || undefined,
    codigo_municipio: extractTagText(enderEmitBlock, "cMun") || undefined,
    municipio: extractTagText(enderEmitBlock, "xMun") || undefined,
    uf: extractTagText(enderEmitBlock, "UF").toUpperCase() || undefined,
    cep: formatCep(extractTagText(enderEmitBlock, "CEP")) || undefined,
    codigo_pais: extractTagText(enderEmitBlock, "cPais") || undefined,
    pais: extractTagText(enderEmitBlock, "xPais") || undefined,
    telefone: extractTagText(enderEmitBlock, "fone") || undefined,
  };

  // 4. Destinatário (<dest> + <enderDest>)
  const destBlock = extractTagBlock(infNFeBlock, "dest") || "";
  const enderDestBlock = extractTagBlock(destBlock, "enderDest") || "";
  const destCnpjRaw = extractTagText(destBlock, "CNPJ") || extractTagText(destBlock, "CPF");
  const destinatario: ParsedXmlDestinatario = {
    cnpj_cpf: destCnpjRaw ? formatCnpjOrCpf(destCnpjRaw) : undefined,
    razao_social: extractTagText(destBlock, "xNome").toUpperCase() || undefined,
    inscricao_estadual: extractTagText(destBlock, "IE") || undefined,
    uf: extractTagText(enderDestBlock, "UF").toUpperCase() || undefined,
    municipio: extractTagText(enderDestBlock, "xMun") || undefined,
  };

  // 5. Totais Fiscais (<total><ICMSTot>)
  const totalBlock = extractTagBlock(infNFeBlock, "ICMSTot") || extractTagBlock(infNFeBlock, "total") || "";
  const totais: ParsedXmlTotais = {
    v_bc: parseNumber(extractTagText(totalBlock, "vBC")),
    v_icms: parseNumber(extractTagText(totalBlock, "vICMS")),
    v_icms_deson: parseNumber(extractTagText(totalBlock, "vICMSDeson")),
    v_fcp: parseNumber(extractTagText(totalBlock, "vFCP")),
    v_bc_st: parseNumber(extractTagText(totalBlock, "vBCST")),
    v_st: parseNumber(extractTagText(totalBlock, "vST")),
    v_fcp_st: parseNumber(extractTagText(totalBlock, "vFCPST")),
    v_fcp_st_ret: parseNumber(extractTagText(totalBlock, "vFCPSTRet")),
    v_prod: parseNumber(extractTagText(totalBlock, "vProd")),
    v_frete: parseNumber(extractTagText(totalBlock, "vFrete")),
    v_seg: parseNumber(extractTagText(totalBlock, "vSeg")),
    v_desc: parseNumber(extractTagText(totalBlock, "vDesc")),
    v_ii: parseNumber(extractTagText(totalBlock, "vII")),
    v_ipi: parseNumber(extractTagText(totalBlock, "vIPI")),
    v_ipi_devol: parseNumber(extractTagText(totalBlock, "vIPIDevol")),
    v_pis: parseNumber(extractTagText(totalBlock, "vPIS")),
    v_cofins: parseNumber(extractTagText(totalBlock, "vCOFINS")),
    v_outro: parseNumber(extractTagText(totalBlock, "vOutro")),
    v_nf: parseNumber(extractTagText(totalBlock, "vNF")),
    v_tot_trib: parseNumber(extractTagText(totalBlock, "vTotTrib")),
  };

  // 6. Transporte (<transp>)
  const transpBlock = extractTagBlock(infNFeBlock, "transp") || "";
  const transportaBlock = extractTagBlock(transpBlock, "transporta") || "";
  const veicTranspBlock = extractTagBlock(transpBlock, "veicTransp") || "";
  const volBlock = extractTagBlock(transpBlock, "vol") || "";
  const transpDocRaw = extractTagText(transportaBlock, "CNPJ") || extractTagText(transportaBlock, "CPF");
  const transporte: ParsedXmlTransporte = {
    mod_frete: extractTagText(transpBlock, "modFrete") || undefined,
    transportadora_cnpj_cpf: transpDocRaw ? formatCnpjOrCpf(transpDocRaw) : undefined,
    transportadora_nome: extractTagText(transportaBlock, "xNome").toUpperCase() || undefined,
    veiculo_placa: extractTagText(veicTranspBlock, "placa").toUpperCase() || undefined,
    veiculo_uf: extractTagText(veicTranspBlock, "UF").toUpperCase() || undefined,
    volumes_qtd: parseOptionalNumber(extractTagText(volBlock, "qVol")),
    volumes_especie: extractTagText(volBlock, "esp") || undefined,
    peso_liquido: parseOptionalNumber(extractTagText(volBlock, "pesoL")),
    peso_bruto: parseOptionalNumber(extractTagText(volBlock, "pesoB")),
  };

  // 7. Cobrança (<cobr>) e Pagamento (<pag>)
  const cobrBlock = extractTagBlock(infNFeBlock, "cobr") || "";
  const fatBlock = extractTagBlock(cobrBlock, "fat") || "";
  const faturaNumero = extractTagText(fatBlock, "nFat") || undefined;
  const faturaValorLiquido = parseOptionalNumber(extractTagText(fatBlock, "vLiq"));

  const duplicatas: FiscalDuplicata[] = extractAllTagBlocks(cobrBlock, "dup").map((d) => ({
    nDup: extractTagText(d.content, "nDup"),
    dVenc: extractTagText(d.content, "dVenc"),
    vDup: parseNumber(extractTagText(d.content, "vDup")),
  }));

  const pagBlock = extractTagBlock(infNFeBlock, "pag") || "";
  const pagamentos: FiscalPagamento[] = extractAllTagBlocks(pagBlock, "detPag").map((p) => ({
    indPag: extractTagText(p.content, "indPag") || undefined,
    tPag: extractTagText(p.content, "tPag") || "99",
    vPag: parseNumber(extractTagText(p.content, "vPag")),
  }));

  // 8. Informações Adicionais (<infAdic>) e Compra (<compra>)
  const infAdicBlock = extractTagBlock(infNFeBlock, "infAdic") || "";
  const infoComplementar = extractTagText(infAdicBlock, "infCpl") || undefined;
  const infoFisco = extractTagText(infAdicBlock, "infAdFisco") || undefined;

  const compraBlock = extractTagBlock(infNFeBlock, "compra") || "";
  let pedidoCompra = extractTagText(compraBlock, "xPed");

  // 9. Protocolo SEFAZ (<protNFe><infProt>)
  const infProtBlock = extractTagBlock(xml, "infProt") || "";
  const protocoloSefaz = extractTagText(infProtBlock, "nProt") || undefined;
  const cstatSefaz = extractTagText(infProtBlock, "cStat") || undefined;
  const xmotivoSefaz = extractTagText(infProtBlock, "xMotivo") || undefined;
  const canceladaSefaz = cstatSefaz === "101" || cstatSefaz === "135" || cstatSefaz === "151" || cstatSefaz === "155";

  // 10. Itens da NF-e (<det><prod> + <det><imposto>)
  const detBlocks = extractAllTagBlocks(infNFeBlock, "det");
  if (detBlocks.length === 0) {
    throw new Error("Nenhum item de produto (<det><prod>) encontrado no XML da NF-e.");
  }

  const itens: ParsedXmlNfeItem[] = [];
  for (let i = 0; i < detBlocks.length; i++) {
    const det = detBlocks[i]!;
    const prodBlock = extractTagBlock(det.content, "prod");
    if (!prodBlock) continue;

    const impostoBlock = extractTagBlock(det.content, "imposto") || "";
    const impostos = parseItemImpostos(impostoBlock);

    const nItemMatch = det.attrs.match(/nItem=["'](\d+)["']/i);
    const nItem = nItemMatch ? Number.parseInt(nItemMatch[1] || String(i + 1), 10) : i + 1;

    const cProd = extractTagText(prodBlock, "cProd").trim();
    const xProd = extractTagText(prodBlock, "xProd").trim().toUpperCase();
    const cEAN = extractTagText(prodBlock, "cEAN");
    const cEANTrib = extractTagText(prodBlock, "cEANTrib");
    const ean = normalizeEanFromXml(cEAN, cEANTrib);
    const eanTrib = normalizeEanFromXml(cEANTrib, "");
    const ncm = extractTagText(prodBlock, "NCM") || undefined;
    const cest = extractTagText(prodBlock, "CEST") || undefined;
    const extipi = extractTagText(prodBlock, "EXTIPI") || undefined;
    const cfop = extractTagText(prodBlock, "CFOP") || undefined;

    const uCom = (extractTagText(prodBlock, "uCom") || "UN").trim().toUpperCase();
    const qCom = parseNumber(extractTagText(prodBlock, "qCom"));
    const uTrib = extractTagText(prodBlock, "uTrib").trim().toUpperCase() || undefined;
    const qTrib = parseOptionalNumber(extractTagText(prodBlock, "qTrib"));
    const vUnCom = parseNumber(extractTagText(prodBlock, "vUnCom"));
    const vUnTrib = parseOptionalNumber(extractTagText(prodBlock, "vUnTrib"));
    const vProd = parseNumber(extractTagText(prodBlock, "vProd"));
    const vFrete = parseNumber(extractTagText(prodBlock, "vFrete"));
    const vSeg = parseNumber(extractTagText(prodBlock, "vSeg"));
    const vDesc = parseNumber(extractTagText(prodBlock, "vDesc"));
    const vOutro = parseNumber(extractTagText(prodBlock, "vOutro"));
    const indTot = extractTagText(prodBlock, "indTot") || undefined;
    const xPedItem = extractTagText(prodBlock, "xPed") || undefined;
    const nItemPed = extractTagText(prodBlock, "nItemPed") || undefined;

    if (!pedidoCompra && xPedItem) {
      pedidoCompra = xPedItem;
    }

    const rastroBlock = extractTagBlock(prodBlock, "rastro") || "";
    const lote = extractTagText(rastroBlock, "nLote") || undefined;
    const dataFabricacao = extractTagText(rastroBlock, "dFab") || undefined;
    const dataValidade = extractTagText(rastroBlock, "dVal") || undefined;

    let fatorConversao = 1;
    let qtdNota = qCom > 0 ? Math.round(qCom * 1000) / 1000 : 1;
    if (qCom > 0 && qTrib && qTrib > qCom && Number.isInteger(Math.round((qTrib / qCom) * 100) / 100)) {
      const ratio = Math.round(qTrib / qCom);
      if (ratio > 1 && ratio <= 1000) {
        fatorConversao = ratio;
        qtdNota = Math.round(qTrib);
      }
    }

    const codProdutoFinal = cProd || `XML-${nNF}-${String(nItem).padStart(3, "0")}`;
    const barra = !ean ? codProdutoFinal.toUpperCase() : undefined;

    if (!xProd) continue;

    itens.push({
      nItem,
      cod_produto: codProdutoFinal,
      descricao: xProd,
      ean,
      ean_trib: eanTrib || undefined,
      barra,
      ncm,
      cest,
      extipi,
      cfop,
      unidade_medida: uCom,
      q_com: qCom,
      u_trib: uTrib,
      q_trib: qTrib,
      v_un_trib: vUnTrib,
      qtd_nota: qtdNota,
      fator_conversao: fatorConversao,
      valor_unitario: vUnCom || undefined,
      valor_total: vProd || undefined,
      v_frete: vFrete,
      v_seg: vSeg,
      v_desc: vDesc,
      v_outro: vOutro,
      ind_tot: indTot,
      lote,
      data_fabricacao: dataFabricacao,
      data_validade: dataValidade,
      pedido_compra_item: xPedItem,
      n_item_ped: nItemPed,
      impostos,
    });
  }

  if (itens.length === 0) {
    throw new Error("Não foi possível extrair produtos válidos dos nós <det> do XML.");
  }

  const valorTotal = totais.v_nf || itens.reduce((acc, it) => acc + (it.valor_total || 0), 0);

  return {
    chave_nfe: chave,
    numero_nfe: formatNumeroNfe(nNF),
    serie_nfe: serie,
    modelo,
    natureza_operacao: naturezaOperacao,
    tipo_nf: tipoNf,
    id_destino: idDestino,
    finalidade,
    codigo_uf: codigoUf,
    codigo_municipio_fg: codigoMunicipioFg,
    ambiente,
    data_emissao: dataEmissao,
    data_emissao_iso: dataEmissaoIso,
    data_saida_entrada_iso: dataSaidaEntradaIso,
    fornecedor_nome: fornecedorNome,
    fornecedor_cnpj: fornecedorCnpj,
    emitente,
    destinatario,
    totais,
    transporte,
    pedido_compra: pedidoCompra || `XML-NF-${nNF}`,
    fatura_numero: faturaNumero,
    fatura_valor_liquido: faturaValorLiquido,
    duplicatas,
    pagamentos,
    info_complementar: infoComplementar,
    info_fisco: infoFisco,
    valor_total: valorTotal,
    protocolo_sefaz: protocoloSefaz,
    cstat_sefaz: cstatSefaz,
    xmotivo_sefaz: xmotivoSefaz,
    cancelada_sefaz: canceladaSefaz,
    itens,
  };
}

/**
 * Converte um XML parseado para o formato ErpNfeInfo usado na conferência do Módulo 02.
 */
export function buildErpNfeFromXml(
  parsed: ParsedXmlNfeResult,
  productStatusMap: Map<
    string,
    { status: "novo_cadastrado" | "existente"; codProdutoCadastro: string; eanCadastro?: string; barraCadastro?: string }
  >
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
        lote_sugerido:
          it.lote || `LT-${parsed.data_emissao.replace(/-/g, "").slice(0, 6)}-${String(idx + 1).padStart(2, "0")}`,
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
