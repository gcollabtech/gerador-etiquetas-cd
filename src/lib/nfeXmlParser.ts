import { ErpNfeInfo } from "./wmsRecebimentoTypes";
import { FiscalDuplicata, FiscalPagamento, TipoDocumentoFiscal } from "./fiscalTypes";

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
  email?: string;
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
  // Campos específicos NFS-e
  v_servicos: number;
  v_deducoes: number;
  v_bc_iss: number;
  aliq_iss: number;
  v_iss: number;
  iss_retido: boolean;
  v_iss_retido: number;
  v_inss: number;
  v_irrf: number;
  v_csll: number;
  v_outras_retencoes: number;
  v_liquido_nfse: number;
  // Campo específico NFC-e
  v_troco: number;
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
  // ISS e Retenções (NFS-e)
  codigo_servico?: string;
  iss_v_bc: number;
  iss_aliq: number;
  iss_v_iss: number;
  iss_retido: boolean;
  v_inss: number;
  v_irrf: number;
  v_csll: number;
  impostos_extras_json?: Record<string, unknown>;
}

export interface ParsedXmlNfeItem {
  nItem: number;
  tipo_item: "produto" | "servico";
  cod_produto: string;
  descricao: string;
  ean: string;
  ean_trib?: string;
  barra?: string;
  ncm?: string;
  cest?: string;
  extipi?: string;
  cfop?: string;
  codigo_servico?: string;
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
  tipo_documento: TipoDocumentoFiscal;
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
  // Campos específicos NFS-e e NFC-e
  codigo_verificacao?: string;
  codigo_servico?: string;
  competencia?: string;
  discriminacao_servico?: string;
  qrcode_url?: string;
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
  if (digits.length <= 9) {
    const padded = digits.padStart(9, "0");
    return `${padded.slice(0, 3)}.${padded.slice(3, 6)}.${padded.slice(6, 9)}`;
  }
  return digits;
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

/**
 * Normaliza alíquota ISS: algumas prefeituras/ABRASF enviam 0.05 (= 5%), outras enviam 5.00 (= 5%).
 */
function normalizeIssAliquota(raw: string): number {
  const val = parseNumber(raw);
  if (val > 0 && val < 1) {
    return Math.round(val * 10000) / 100;
  }
  return val;
}

function emptyTotais(): ParsedXmlTotais {
  return {
    v_bc: 0,
    v_icms: 0,
    v_icms_deson: 0,
    v_fcp: 0,
    v_bc_st: 0,
    v_st: 0,
    v_fcp_st: 0,
    v_fcp_st_ret: 0,
    v_prod: 0,
    v_frete: 0,
    v_seg: 0,
    v_desc: 0,
    v_ii: 0,
    v_ipi: 0,
    v_ipi_devol: 0,
    v_pis: 0,
    v_cofins: 0,
    v_outro: 0,
    v_nf: 0,
    v_tot_trib: 0,
    v_servicos: 0,
    v_deducoes: 0,
    v_bc_iss: 0,
    aliq_iss: 0,
    v_iss: 0,
    iss_retido: false,
    v_iss_retido: 0,
    v_inss: 0,
    v_irrf: 0,
    v_csll: 0,
    v_outras_retencoes: 0,
    v_liquido_nfse: 0,
    v_troco: 0,
  };
}

function emptyItemImpostos(): ParsedXmlItemImpostos {
  return {
    v_tot_trib: 0,
    icms_v_bc: 0,
    icms_p_icms: 0,
    icms_v_icms: 0,
    icms_v_bc_st: 0,
    icms_v_icms_st: 0,
    icms_v_fcp: 0,
    icms_v_fcp_st: 0,
    icms_v_cred_icms_sn: 0,
    icms_v_icms_deson: 0,
    ipi_v_bc: 0,
    ipi_p_ipi: 0,
    ipi_v_ipi: 0,
    pis_v_bc: 0,
    pis_p_pis: 0,
    pis_v_pis: 0,
    cofins_v_bc: 0,
    cofins_p_cofins: 0,
    cofins_v_cofins: 0,
    ii_v_bc: 0,
    ii_v_ii: 0,
    difal_v_icms_uf_dest: 0,
    difal_v_fcp_uf_dest: 0,
    iss_v_bc: 0,
    iss_aliq: 0,
    iss_v_iss: 0,
    iss_retido: false,
    v_inss: 0,
    v_irrf: 0,
    v_csll: 0,
    impostos_extras_json: {},
  };
}

function parseItemImpostos(impostoBlock: string): ParsedXmlItemImpostos {
  const icmsBlock = extractTagBlock(impostoBlock, "ICMS") || "";
  const ipiBlock = extractTagBlock(impostoBlock, "IPI") || "";
  const pisBlock = extractTagBlock(impostoBlock, "PIS") || "";
  const cofinsBlock = extractTagBlock(impostoBlock, "COFINS") || "";
  const iiBlock = extractTagBlock(impostoBlock, "II") || "";
  const difalBlock = extractTagBlock(impostoBlock, "ICMSUFDest") || "";
  const issqnBlock = extractTagBlock(impostoBlock, "ISSQN") || "";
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
    codigo_servico: extractTagText(issqnBlock, "cListServ") || undefined,
    iss_v_bc: parseNumber(extractTagText(issqnBlock, "vBC")),
    iss_aliq: normalizeIssAliquota(extractTagText(issqnBlock, "vAliq")),
    iss_v_iss: parseNumber(extractTagText(issqnBlock, "vISSQN")),
    iss_retido: false,
    v_inss: 0,
    v_irrf: 0,
    v_csll: 0,
    impostos_extras_json: extras,
  };
}

// ============================================================================
// PARSER DE NFS-e (Padrão Nacional ADN, ABRASF 1.0/2.x e Paulistana SP)
// ============================================================================
function parseNfseXml(xml: string): ParsedXmlNfeResult {
  const isNacional = Boolean(extractTagBlock(xml, "infNFSe") && extractTagBlock(xml, "DPS"));
  const isPaulistana = Boolean(extractTagBlock(xml, "ChaveNFe") && extractTagBlock(xml, "CPFCNPJPrestador"));

  // Blocos de dados conforme o padrão detectado
  const infNfseBlock = extractTagBlock(xml, "infNFSe") || extractTagBlock(xml, "InfNfse") || xml;
  const dpsBlock = extractTagBlock(infNfseBlock, "infDPS") || extractTagBlock(xml, "infDPS") || "";
  const declBlock =
    extractTagBlock(infNfseBlock, "InfDeclaracaoPrestacaoServico") ||
    extractTagBlock(infNfseBlock, "DeclaracaoPrestacaoServico") ||
    infNfseBlock;

  // 1. Número, Código Verificação, Chave, Data Emissão, Competência
  let numero =
    extractTagText(infNfseBlock, "nNFSe") ||
    extractTagText(infNfseBlock, "Numero") ||
    extractTagText(xml, "NumeroNFe") ||
    extractTagText(dpsBlock, "nDPS");

  if (!numero) {
    throw new Error("Número da NFS-e não localizado no arquivo XML.");
  }

  const codigoVerificacao =
    extractTagText(infNfseBlock, "CodigoVerificacao") ||
    extractTagText(xml, "CodigoVerificacao") ||
    extractTagText(infNfseBlock, "nDFSe") ||
    undefined;

  const dhEmiRaw =
    extractTagText(dpsBlock, "dhEmi") ||
    extractTagText(infNfseBlock, "DataEmissao") ||
    extractTagText(xml, "DataEmissaoNFe") ||
    extractTagText(infNfseBlock, "dhProc") ||
    extractTagText(declBlock, "DataEmissao");
  const dataEmissao = dhEmiRaw ? dhEmiRaw.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const dataEmissaoIso = parseIsoTimestamp(dhEmiRaw) || new Date().toISOString();
  const competencia =
    extractTagText(dpsBlock, "dCompet") ||
    extractTagText(declBlock, "Competencia") ||
    dataEmissao.slice(0, 7);

  // 2. Prestador de Serviço (Fornecedor)
  let prestDocRaw = "";
  let prestRazao = "";
  let prestFantasia = "";
  let prestIm = "";
  let prestCnae = "";
  let prestCrt = "";
  let prestLogr = "";
  let prestNum = "";
  let prestCompl = "";
  let prestBairro = "";
  let prestCMun = "";
  let prestMun = "";
  let prestUf = "";
  let prestCep = "";
  let prestFone = "";
  let prestEmail = "";

  if (isNacional) {
    const emitBlock = extractTagBlock(infNfseBlock, "emit") || extractTagBlock(dpsBlock, "prest") || "";
    const endBlock = extractTagBlock(emitBlock, "enderNac") || extractTagBlock(emitBlock, "end") || "";
    prestDocRaw = extractTagText(emitBlock, "CNPJ") || extractTagText(emitBlock, "CPF");
    prestRazao = extractTagText(emitBlock, "xNome") || extractTagText(emitBlock, "xFant");
    prestFantasia = extractTagText(emitBlock, "xFant");
    prestIm = extractTagText(emitBlock, "IM") || extractTagText(dpsBlock, "IM");
    prestLogr = extractTagText(endBlock, "xLgr");
    prestNum = extractTagText(endBlock, "nro");
    prestCompl = extractTagText(endBlock, "xCpl");
    prestBairro = extractTagText(endBlock, "xBairro");
    prestCMun = extractTagText(endBlock, "cMun");
    prestMun = extractTagText(infNfseBlock, "xLocEmi") || extractTagText(endBlock, "xMun");
    prestUf = extractTagText(endBlock, "UF");
    prestCep = extractTagText(endBlock, "CEP");
    prestFone = extractTagText(emitBlock, "fone");
    prestEmail = extractTagText(emitBlock, "email");
    const opSimp = extractTagText(dpsBlock, "opSimpNac");
    if (opSimp === "3" || opSimp === "2") prestCrt = "1";
    else if (opSimp === "1") prestCrt = "3";
  } else if (isPaulistana) {
    const cpfcnpjBlock = extractTagBlock(xml, "CPFCNPJPrestador") || "";
    const endBlock = extractTagBlock(xml, "EnderecoPrestador") || "";
    prestDocRaw = extractTagText(cpfcnpjBlock, "CNPJ") || extractTagText(cpfcnpjBlock, "CPF");
    prestRazao = extractTagText(xml, "RazaoSocialPrestador");
    prestIm = extractTagText(xml, "InscricaoPrestador");
    prestLogr = `${extractTagText(endBlock, "TipoLogradouro")} ${extractTagText(endBlock, "Logradouro")}`.trim();
    prestNum = extractTagText(endBlock, "NumeroEndereco");
    prestCompl = extractTagText(endBlock, "ComplementoEndereco");
    prestBairro = extractTagText(endBlock, "Bairro");
    prestMun = extractTagText(endBlock, "Cidade");
    prestUf = extractTagText(endBlock, "UF");
    prestCep = extractTagText(endBlock, "CEP");
    prestEmail = extractTagText(xml, "EmailPrestador");
    const optSimples = extractTagText(xml, "OpcaoSimples");
    if (optSimples && optSimples !== "0") prestCrt = "1";
  } else {
    // ABRASF 1.0 / 2.x
    const prestBlock =
      extractTagBlock(infNfseBlock, "PrestadorServico") ||
      extractTagBlock(declBlock, "Prestador") ||
      "";
    const idPrest = extractTagBlock(prestBlock, "IdentificacaoPrestador") || prestBlock;
    const endBlock = extractTagBlock(prestBlock, "Endereco") || "";
    const contBlock = extractTagBlock(prestBlock, "Contato") || "";
    prestDocRaw = extractTagText(idPrest, "Cnpj") || extractTagText(idPrest, "Cpf");
    prestRazao = extractTagText(prestBlock, "RazaoSocial") || extractTagText(prestBlock, "NomeFantasia");
    prestFantasia = extractTagText(prestBlock, "NomeFantasia");
    prestIm = extractTagText(idPrest, "InscricaoMunicipal");
    prestLogr = extractTagText(endBlock, "Endereco");
    prestNum = extractTagText(endBlock, "Numero");
    prestCompl = extractTagText(endBlock, "Complemento");
    prestBairro = extractTagText(endBlock, "Bairro");
    prestCMun = extractTagText(endBlock, "CodigoMunicipio");
    prestUf = extractTagText(endBlock, "Uf");
    prestCep = extractTagText(endBlock, "Cep");
    prestFone = extractTagText(contBlock, "Telefone");
    prestEmail = extractTagText(contBlock, "Email");
    const optSimples = extractTagText(declBlock, "OptanteSimplesNacional") || extractTagText(infNfseBlock, "OptanteSimplesNacional");
    if (optSimples === "1") prestCrt = "1";
    else if (optSimples === "2") prestCrt = "3";
  }

  const prestDocLimpo = prestDocRaw.replace(/\D/g, "");
  const prestDocFmt = formatCnpjOrCpf(prestDocRaw);
  const prestRazaoFinal = (prestRazao || "PRESTADOR NÃO IDENTIFICADO").toUpperCase();

  // 3. Tomador de Serviço (Destinatário)
  let tomaDoc = "";
  let tomaRazao = "";
  let tomaUf = "";
  let tomaMun = "";
  if (isNacional) {
    const tomaBlock = extractTagBlock(dpsBlock, "toma") || "";
    const endToma = extractTagBlock(tomaBlock, "end") || "";
    tomaDoc = extractTagText(tomaBlock, "CNPJ") || extractTagText(tomaBlock, "CPF");
    tomaRazao = extractTagText(tomaBlock, "xNome");
    tomaUf = extractTagText(endToma, "UF");
    tomaMun = extractTagText(endToma, "xMun");
  } else if (isPaulistana) {
    const cpfcnpjToma = extractTagBlock(xml, "CPFCNPJTomador") || "";
    const endToma = extractTagBlock(xml, "EnderecoTomador") || "";
    tomaDoc = extractTagText(cpfcnpjToma, "CNPJ") || extractTagText(cpfcnpjToma, "CPF");
    tomaRazao = extractTagText(xml, "RazaoSocialTomador");
    tomaUf = extractTagText(endToma, "UF");
    tomaMun = extractTagText(endToma, "Cidade");
  } else {
    const tomaBlock = extractTagBlock(declBlock, "TomadorServico") || extractTagBlock(declBlock, "Tomador") || "";
    const idToma = extractTagBlock(tomaBlock, "IdentificacaoTomador") || tomaBlock;
    const endToma = extractTagBlock(tomaBlock, "Endereco") || "";
    tomaDoc = extractTagText(idToma, "Cnpj") || extractTagText(idToma, "Cpf");
    tomaRazao = extractTagText(tomaBlock, "RazaoSocial");
    tomaUf = extractTagText(endToma, "Uf");
    tomaMun = extractTagText(endToma, "CodigoMunicipio");
  }

  // 4. Serviço e Valores / Impostos (ISS, Retenções Federais)
  const servicoBlock =
    extractTagBlock(declBlock, "Servico") ||
    extractTagBlock(dpsBlock, "serv") ||
    infNfseBlock;
  const valoresBlock =
    extractTagBlock(servicoBlock, "Valores") ||
    extractTagBlock(infNfseBlock, "ValoresNfse") ||
    extractTagBlock(infNfseBlock, "valores") ||
    extractTagBlock(dpsBlock, "valores") ||
    xml;
  const valoresNfseBlock = extractTagBlock(infNfseBlock, "ValoresNfse") || extractTagBlock(infNfseBlock, "valores") || "";

  const codigoServico =
    extractTagText(servicoBlock, "ItemListaServico") ||
    extractTagText(servicoBlock, "cTribNac") ||
    extractTagText(xml, "CodigoServico") ||
    extractTagText(servicoBlock, "CodigoTributacaoMunicipio") ||
    undefined;

  prestCnae =
    extractTagText(servicoBlock, "CodigoCnae") ||
    extractTagText(servicoBlock, "cCNAE") ||
    prestCnae;

  const discriminacao =
    extractTagText(servicoBlock, "Discriminacao") ||
    extractTagText(servicoBlock, "xDescServ") ||
    extractTagText(xml, "Discriminacao") ||
    `PRESTAÇÃO DE SERVIÇOS (NFS-e ${numero})`;

  const vServicos =
    parseNumber(extractTagText(valoresBlock, "ValorServicos")) ||
    parseNumber(extractTagText(dpsBlock, "vServ")) ||
    parseNumber(extractTagText(xml, "ValorServicos"));
  const vDeducoes =
    parseNumber(extractTagText(valoresBlock, "ValorDeducoes")) ||
    parseNumber(extractTagText(xml, "ValorDeducoes"));
  const vDescIncond =
    parseNumber(extractTagText(valoresBlock, "DescontoIncondicionado")) ||
    parseNumber(extractTagText(dpsBlock, "vDescIncond"));
  const vBcIss =
    parseNumber(extractTagText(valoresNfseBlock, "BaseCalculo")) ||
    parseNumber(extractTagText(valoresNfseBlock, "vBC")) ||
    parseNumber(extractTagText(valoresBlock, "BaseCalculo")) ||
    Math.max(0, vServicos - vDeducoes - vDescIncond);
  const aliqIss = normalizeIssAliquota(
    extractTagText(valoresNfseBlock, "Aliquota") ||
      extractTagText(valoresNfseBlock, "pAliqAplic") ||
      extractTagText(valoresBlock, "Aliquota") ||
      extractTagText(dpsBlock, "pAliq") ||
      extractTagText(xml, "AliquotaServicos")
  );
  const vIss =
    parseNumber(extractTagText(valoresNfseBlock, "ValorIss")) ||
    parseNumber(extractTagText(valoresNfseBlock, "vISSQN")) ||
    parseNumber(extractTagText(valoresBlock, "ValorIss")) ||
    parseNumber(extractTagText(xml, "ValorISS")) ||
    Math.round(vBcIss * (aliqIss / 100) * 100) / 100;

  const issRetidoRaw = (
    extractTagText(valoresBlock, "IssRetido") ||
    extractTagText(servicoBlock, "IssRetido") ||
    extractTagText(xml, "ISSRetido") ||
    extractTagText(dpsBlock, "tpRetISSQN")
  )
    .trim()
    .toLowerCase();
  const issRetido = issRetidoRaw === "1" || issRetidoRaw === "true" || issRetidoRaw === "2" && isNacional;
  const vIssRetido =
    parseNumber(extractTagText(valoresBlock, "ValorIssRetido")) || (issRetido ? vIss : 0);

  const vPis =
    parseNumber(extractTagText(valoresBlock, "ValorPis")) ||
    parseNumber(extractTagText(xml, "ValorPIS")) ||
    parseNumber(extractTagText(dpsBlock, "vPis"));
  const vCofins =
    parseNumber(extractTagText(valoresBlock, "ValorCofins")) ||
    parseNumber(extractTagText(xml, "ValorCOFINS")) ||
    parseNumber(extractTagText(dpsBlock, "vCofins"));
  const vInss =
    parseNumber(extractTagText(valoresBlock, "ValorInss")) ||
    parseNumber(extractTagText(xml, "ValorINSS")) ||
    parseNumber(extractTagText(dpsBlock, "vRetCP"));
  const vIr =
    parseNumber(extractTagText(valoresBlock, "ValorIr")) ||
    parseNumber(extractTagText(xml, "ValorIR")) ||
    parseNumber(extractTagText(dpsBlock, "vRetIRRF"));
  const vCsll =
    parseNumber(extractTagText(valoresBlock, "ValorCsll")) ||
    parseNumber(extractTagText(xml, "ValorCSLL")) ||
    parseNumber(extractTagText(dpsBlock, "vRetCSLL"));
  const vOutrasRet = parseNumber(extractTagText(valoresBlock, "OutrasRetencoes"));

  const totalRetencoes = vIssRetido + vPis + vCofins + vInss + vIr + vCsll + vOutrasRet;
  const vLiquido =
    parseNumber(extractTagText(valoresNfseBlock, "ValorLiquidoNfse")) ||
    parseNumber(extractTagText(valoresNfseBlock, "vLiq")) ||
    parseNumber(extractTagText(valoresBlock, "ValorLiquidoNfse")) ||
    Math.max(0, vServicos - totalRetencoes - vDescIncond);

  // Chave única da NFS-e (chave nacional se houver no Id="NFS...", senão determinística)
  let chaveNfse = "";
  const idAttrMatch = xml.match(/<(?:[a-zA-Z0-9_-]+:)?infNFSe[^>]*\bId=["']([^"']+)["']/i);
  if (idAttrMatch && idAttrMatch[1]) {
    chaveNfse = idAttrMatch[1].trim();
  } else {
    chaveNfse = `NFSE-${prestDocLimpo || "00000000000000"}-${numero.replace(/\D/g, "")}${
      codigoVerificacao ? `-${codigoVerificacao.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}` : ""
    }`;
  }

  const cancelada =
    Boolean(extractTagBlock(xml, "NfseCancelamento")) ||
    extractTagText(xml, "StatusNFe").toUpperCase() === "C" ||
    extractTagText(infNfseBlock, "cStat") === "101";

  const codItemServico = codigoServico
    ? `SRV-${codigoServico.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()}`
    : `SRV-NFSE-${numero.replace(/\D/g, "")}`;
  const descCurta = discriminacao.replace(/\s+/g, " ").trim().slice(0, 140).toUpperCase();

  const totais: ParsedXmlTotais = {
    ...emptyTotais(),
    v_prod: vServicos,
    v_desc: vDescIncond,
    v_pis: vPis,
    v_cofins: vCofins,
    v_nf: vServicos,
    v_tot_trib: vIss + vPis + vCofins + vInss + vIr + vCsll,
    v_servicos: vServicos,
    v_deducoes: vDeducoes,
    v_bc_iss: vBcIss,
    aliq_iss: aliqIss,
    v_iss: vIss,
    iss_retido: issRetido,
    v_iss_retido: vIssRetido,
    v_inss: vInss,
    v_irrf: vIr,
    v_csll: vCsll,
    v_outras_retencoes: vOutrasRet,
    v_liquido_nfse: vLiquido,
  };

  const itemImpostos: ParsedXmlItemImpostos = {
    ...emptyItemImpostos(),
    v_tot_trib: totais.v_tot_trib,
    pis_v_pis: vPis,
    cofins_v_cofins: vCofins,
    codigo_servico: codigoServico,
    iss_v_bc: vBcIss,
    iss_aliq: aliqIss,
    iss_v_iss: vIss,
    iss_retido: issRetido,
    v_inss: vInss,
    v_irrf: vIr,
    v_csll: vCsll,
  };

  return {
    tipo_documento: "NFSE",
    chave_nfe: chaveNfse,
    numero_nfe: formatNumeroNfe(numero),
    serie_nfe: extractTagText(dpsBlock, "serie") || "UN",
    modelo: "NFSE",
    natureza_operacao: "PRESTAÇÃO DE SERVIÇOS (NFS-e)",
    tipo_nf: "1",
    data_emissao: dataEmissao,
    data_emissao_iso: dataEmissaoIso,
    fornecedor_nome: prestRazaoFinal,
    fornecedor_cnpj: prestDocFmt,
    emitente: {
      cnpj_cpf: prestDocFmt,
      cnpj_cpf_limpo: prestDocLimpo,
      razao_social: prestRazaoFinal,
      nome_fantasia: prestFantasia ? prestFantasia.toUpperCase() : undefined,
      inscricao_municipal: prestIm || undefined,
      cnae: prestCnae || undefined,
      crt: prestCrt || undefined,
      logradouro: prestLogr || undefined,
      numero: prestNum || undefined,
      complemento: prestCompl || undefined,
      bairro: prestBairro || undefined,
      codigo_municipio: prestCMun || undefined,
      municipio: prestMun || undefined,
      uf: prestUf ? prestUf.toUpperCase() : undefined,
      cep: prestCep ? formatCep(prestCep) : undefined,
      codigo_pais: "1058",
      pais: "BRASIL",
      telefone: prestFone || undefined,
      email: prestEmail || undefined,
    },
    destinatario: {
      cnpj_cpf: tomaDoc ? formatCnpjOrCpf(tomaDoc) : undefined,
      razao_social: tomaRazao ? tomaRazao.toUpperCase() : undefined,
      uf: tomaUf ? tomaUf.toUpperCase() : undefined,
      municipio: tomaMun || undefined,
    },
    totais,
    transporte: {},
    pedido_compra: `NFSE-${numero}`,
    duplicatas: [],
    pagamentos: [],
    info_complementar:
      extractTagText(infNfseBlock, "OutrasInformacoes") ||
      extractTagText(dpsBlock, "xInfComp") ||
      undefined,
    codigo_verificacao: codigoVerificacao,
    codigo_servico: codigoServico,
    competencia,
    discriminacao_servico: discriminacao,
    valor_total: vServicos,
    protocolo_sefaz: codigoVerificacao,
    cstat_sefaz: cancelada ? "101" : "100",
    xmotivo_sefaz: cancelada ? "NFS-e Cancelada" : "NFS-e Emitida",
    cancelada_sefaz: cancelada,
    itens: [
      {
        nItem: 1,
        tipo_item: "servico",
        cod_produto: codItemServico,
        descricao: descCurta,
        ean: "",
        barra: codItemServico,
        codigo_servico: codigoServico,
        unidade_medida: "SV",
        q_com: 1,
        qtd_nota: 1,
        fator_conversao: 1,
        valor_unitario: vServicos,
        valor_total: vServicos,
        v_frete: 0,
        v_seg: 0,
        v_desc: vDescIncond,
        v_outro: 0,
        impostos: itemImpostos,
      },
    ],
  };
}

/**
 * Faz o parse completo de arquivos XML fiscais brasileiros:
 * 1. NF-e (Modelo 55 — SEFAZ 3.10 / 4.00)
 * 2. NFC-e (Modelo 65 — Consumidor SEFAZ 3.10 / 4.00, com QR Code e Troco)
 * 3. NFS-e (Serviços — Padrão Nacional ADN, ABRASF 1.0/2.x e Paulistana SP)
 */
export function parseNfeXml(xmlContent: string): ParsedXmlNfeResult {
  const xml = (xmlContent || "").trim();
  if (!xml || !xml.includes("<")) {
    throw new Error("O arquivo enviado não contém um XML válido.");
  }

  // Detecção automática de NFS-e (antes de NF-e/NFC-e)
  const infNFeBlock = extractTagBlock(xml, "infNFe");
  const isNfse =
    !infNFeBlock &&
    Boolean(
      extractTagBlock(xml, "infNFSe") ||
        extractTagBlock(xml, "InfNfse") ||
        extractTagBlock(xml, "CompNfse") ||
        extractTagBlock(xml, "Nfse") ||
        (extractTagBlock(xml, "ChaveNFe") && extractTagBlock(xml, "CPFCNPJPrestador"))
    );

  if (isNfse) {
    return parseNfseXml(xml);
  }

  if (!infNFeBlock) {
    throw new Error(
      "Estrutura fiscal não reconhecida. Envie um XML válido de NF-e (Mod. 55), NFC-e (Mod. 65) ou NFS-e (Serviços)."
    );
  }

  // 1. Chave de 44 dígitos
  let chave = extractTagText(xml, "chNFe").replace(/\D/g, "");
  if (chave.length !== 44) {
    const idAttrMatch = xml.match(/<(?:[a-zA-Z0-9_-]+:)?infNFe[^>]*\bId=["'](?:NFe)?(\d{44})["']/i);
    if (idAttrMatch && idAttrMatch[1]) {
      chave = idAttrMatch[1];
    }
  }

  // 2. Identificação (<ide>) — distingue NF-e (55) e NFC-e (65)
  const ideBlock = extractTagBlock(infNFeBlock, "ide") || "";
  const nNF = extractTagText(ideBlock, "nNF");
  const serie = extractTagText(ideBlock, "serie") || "1";
  const modelo = extractTagText(ideBlock, "mod") || "55";
  const tipoDocumento: TipoDocumentoFiscal = modelo === "65" ? "NFCE" : "NFE";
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
    throw new Error(`Número do documento (<nNF>) não localizado no XML ${tipoDocumento}.`);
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

  // 4. Destinatário / Consumidor (<dest> + <enderDest>) — opcional na NFC-e!
  const destBlock = extractTagBlock(infNFeBlock, "dest") || "";
  const enderDestBlock = extractTagBlock(destBlock, "enderDest") || "";
  const destCnpjRaw = extractTagText(destBlock, "CNPJ") || extractTagText(destBlock, "CPF");
  const destinatario: ParsedXmlDestinatario = {
    cnpj_cpf: destCnpjRaw ? formatCnpjOrCpf(destCnpjRaw) : undefined,
    razao_social:
      extractTagText(destBlock, "xNome").toUpperCase() ||
      (tipoDocumento === "NFCE" ? "CONSUMIDOR FINAL" : undefined),
    inscricao_estadual: extractTagText(destBlock, "IE") || undefined,
    uf: extractTagText(enderDestBlock, "UF").toUpperCase() || undefined,
    municipio: extractTagText(enderDestBlock, "xMun") || undefined,
  };

  // 5. Totais Fiscais (<total><ICMSTot> e <ISSQNtot>)
  const totalBlock = extractTagBlock(infNFeBlock, "ICMSTot") || extractTagBlock(infNFeBlock, "total") || "";
  const issqnTotBlock = extractTagBlock(infNFeBlock, "ISSQNtot") || "";
  const pagBlock = extractTagBlock(infNFeBlock, "pag") || "";
  const vTroco = parseNumber(extractTagText(pagBlock, "vTroco"));

  const totais: ParsedXmlTotais = {
    ...emptyTotais(),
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
    v_servicos: parseNumber(extractTagText(issqnTotBlock, "vServ")),
    v_bc_iss: parseNumber(extractTagText(issqnTotBlock, "vBC")),
    v_iss: parseNumber(extractTagText(issqnTotBlock, "vISS")),
    v_troco: vTroco,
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

  // 7. Cobrança (<cobr>) e Pagamento (<pag>) + Suplementar NFC-e (<infNFeSupl>)
  const cobrBlock = extractTagBlock(infNFeBlock, "cobr") || "";
  const fatBlock = extractTagBlock(cobrBlock, "fat") || "";
  const faturaNumero = extractTagText(fatBlock, "nFat") || undefined;
  const faturaValorLiquido = parseOptionalNumber(extractTagText(fatBlock, "vLiq"));

  const duplicatas: FiscalDuplicata[] = extractAllTagBlocks(cobrBlock, "dup").map((d) => ({
    nDup: extractTagText(d.content, "nDup"),
    dVenc: extractTagText(d.content, "dVenc"),
    vDup: parseNumber(extractTagText(d.content, "vDup")),
  }));

  const pagamentos: FiscalPagamento[] = extractAllTagBlocks(pagBlock, "detPag").map((p) => ({
    indPag: extractTagText(p.content, "indPag") || undefined,
    tPag: extractTagText(p.content, "tPag") || "99",
    vPag: parseNumber(extractTagText(p.content, "vPag")),
  }));

  const infSuplBlock = extractTagBlock(xml, "infNFeSupl") || "";
  const qrcodeUrl = extractTagText(infSuplBlock, "qrCode") || extractTagText(infSuplBlock, "urlChave") || undefined;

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

  // 10. Itens (<det><prod> + <det><imposto>)
  const detBlocks = extractAllTagBlocks(infNFeBlock, "det");
  if (detBlocks.length === 0) {
    throw new Error(`Nenhum item (<det><prod>) encontrado no XML ${tipoDocumento}.`);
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

    const codProdutoFinal = cProd || `${tipoDocumento}-${nNF}-${String(nItem).padStart(3, "0")}`;
    const barra = !ean ? codProdutoFinal.toUpperCase() : undefined;

    if (!xProd) continue;

    itens.push({
      nItem,
      tipo_item: impostos.iss_v_iss > 0 ? "servico" : "produto",
      cod_produto: codProdutoFinal,
      descricao: xProd,
      ean,
      ean_trib: eanTrib || undefined,
      barra,
      ncm,
      cest,
      extipi,
      cfop,
      codigo_servico: impostos.codigo_servico,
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
    throw new Error(`Não foi possível extrair itens válidos dos nós <det> do XML ${tipoDocumento}.`);
  }

  const valorTotal = totais.v_nf || itens.reduce((acc, it) => acc + (it.valor_total || 0), 0);

  return {
    tipo_documento: tipoDocumento,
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
    pedido_compra: pedidoCompra || `${tipoDocumento}-${nNF}`,
    fatura_numero: faturaNumero,
    fatura_valor_liquido: faturaValorLiquido,
    duplicatas,
    pagamentos,
    info_complementar: infoComplementar,
    info_fisco: infoFisco,
    qrcode_url: qrcodeUrl,
    valor_total: valorTotal,
    protocolo_sefaz: protocoloSefaz,
    cstat_sefaz: cstatSefaz,
    xmotivo_sefaz: xmotivoSefaz,
    cancelada_sefaz: canceladaSefaz,
    itens,
  };
}

/**
 * Converte um XML parseado (NF-e, NFC-e ou NFS-e) para o formato ErpNfeInfo usado no Módulo 02.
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
