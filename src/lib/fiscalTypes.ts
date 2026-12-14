export type TipoDocumentoFiscal = "NFE" | "NFSE" | "NFCE";

export const TIPO_DOCUMENTO_LABELS: Record<TipoDocumentoFiscal, string> = {
  NFE: "NF-e (Mod. 55)",
  NFSE: "NFS-e (Serviços)",
  NFCE: "NFC-e (Mod. 65)",
};

export interface Fornecedor {
  id: string;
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
  contato?: string;
  observacoes?: string;
  status: "ativo" | "inativo";
  origem: "xml" | "manual";
  created_at?: string;
  updated_at?: string;
}

export interface FiscalDuplicata {
  nDup: string;
  dVenc: string;
  vDup: number;
}

export interface FiscalPagamento {
  indPag?: string;
  tPag: string;
  vPag: number;
}

export interface FiscalNotaItem {
  id: string;
  fiscal_nota_id: string;
  produto_id?: string | null;
  n_item: number;
  cod_produto: string;
  descricao: string;
  ean?: string;
  ean_trib?: string;
  ncm?: string;
  cest?: string;
  extipi?: string;
  cfop?: string;
  u_com?: string;
  q_com: number;
  v_un_com: number;
  v_prod: number;
  u_trib?: string;
  q_trib?: number;
  v_un_trib?: number;
  v_frete: number;
  v_seg: number;
  v_desc: number;
  v_outro: number;
  ind_tot?: string;
  x_ped?: string;
  n_item_ped?: string;
  lote?: string;
  data_fabricacao?: string;
  data_validade?: string;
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
  codigo_servico?: string;
  iss_v_bc?: number;
  iss_aliq?: number;
  iss_v_iss?: number;
  iss_retido?: boolean;
  v_inss?: number;
  v_irrf?: number;
  v_csll?: number;
  impostos_extras_json?: Record<string, unknown>;
  created_at?: string;
}

export interface FiscalNota {
  id: string;
  chave_nfe: string;
  tipo_documento: TipoDocumentoFiscal;
  fornecedor_id?: string | null;
  numero_nfe: string;
  serie?: string;
  modelo?: string;
  natureza_operacao?: string;
  tipo_nf?: string;
  id_destino?: string;
  finalidade?: string;
  codigo_uf?: string;
  codigo_municipio_fg?: string;
  ambiente?: string;
  data_emissao?: string;
  data_saida_entrada?: string;
  emitente_cnpj_cpf?: string;
  emitente_razao_social?: string;
  emitente_uf?: string;
  emitente_ie?: string;
  emitente_crt?: string;
  destinatario_cnpj_cpf?: string;
  destinatario_razao_social?: string;
  destinatario_ie?: string;
  destinatario_uf?: string;
  destinatario_municipio?: string;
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
  // Campos específicos NFS-e (ISS e Retenções) e NFC-e (QR Code / Troco)
  codigo_verificacao?: string;
  codigo_servico?: string;
  competencia?: string;
  discriminacao_servico?: string;
  v_servicos?: number;
  v_deducoes?: number;
  v_bc_iss?: number;
  aliq_iss?: number;
  v_iss?: number;
  iss_retido?: boolean;
  v_iss_retido?: number;
  v_inss?: number;
  v_irrf?: number;
  v_csll?: number;
  v_outras_retencoes?: number;
  v_liquido_nfse?: number;
  qrcode_url?: string;
  v_troco?: number;
  mod_frete?: string;
  transportadora_cnpj_cpf?: string;
  transportadora_nome?: string;
  veiculo_placa?: string;
  veiculo_uf?: string;
  volumes_qtd?: number;
  volumes_especie?: string;
  peso_liquido?: number;
  peso_bruto?: number;
  pedido_compra?: string;
  fatura_numero?: string;
  fatura_valor_liquido?: number;
  duplicatas_json?: FiscalDuplicata[];
  pagamentos_json?: FiscalPagamento[];
  info_complementar?: string;
  info_fisco?: string;
  protocolo_sefaz?: string;
  cstat_sefaz?: string;
  xmotivo_sefaz?: string;
  status_sefaz: "autorizada" | "cancelada" | "denegada" | "sem_protocolo";
  nome_arquivo_xml?: string;
  qtd_itens: number;
  xml_original?: string;
  itens?: FiscalNotaItem[];
  created_at?: string;
  updated_at?: string;
}

export const CRT_LABELS: Record<string, string> = {
  "1": "1 — Simples Nacional",
  "2": "2 — Simples Nacional (Excesso Sublimite)",
  "3": "3 — Regime Normal (Lucro Presumido / Real)",
  "4": "4 — Simples Nacional — MEI",
};

export const MOD_FRETE_LABELS: Record<string, string> = {
  "0": "0 — Por conta do Remetente (CIF)",
  "1": "1 — Por conta do Destinatário (FOB)",
  "2": "2 — Por conta de Terceiros",
  "3": "3 — Transporte Próprio (Remetente)",
  "4": "4 — Transporte Próprio (Destinatário)",
  "9": "9 — Sem Ocorrência de Transporte",
};

export const ORIGEM_MERCADORIA_LABELS: Record<string, string> = {
  "0": "0 — Nacional",
  "1": "1 — Estrangeira (Importação Direta)",
  "2": "2 — Estrangeira (Adq. Mercado Interno)",
  "3": "3 — Nacional (Conteúdo Imp. 40% a 70%)",
  "4": "4 — Nacional (Processos Produtivos Básicos)",
  "5": "5 — Nacional (Conteúdo Imp. <= 40%)",
  "6": "6 — Estrangeira (Imp. Direta s/ Similar)",
  "7": "7 — Estrangeira (Merc. Interno s/ Similar)",
  "8": "8 — Nacional (Conteúdo Imp. > 70%)",
};

export const TIPO_PAGAMENTO_LABELS: Record<string, string> = {
  "01": "Dinheiro",
  "02": "Cheque",
  "03": "Cartão de Crédito",
  "04": "Cartão de Débito",
  "05": "Crédito Loja",
  "10": "Vale Alimentação",
  "11": "Vale Refeição",
  "12": "Vale Presente",
  "13": "Vale Combustível",
  "14": "Duplicata Mercantil",
  "15": "Boleto Bancário",
  "16": "Depósito Bancário",
  "17": "PIX",
  "18": "Transferência / Carteira Digital",
  "19": "Programa de Fidelidade",
  "90": "Sem Pagamento",
  "99": "Outros",
};
