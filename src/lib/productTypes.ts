export interface Produto {
  id: string; // produto(id)
  cod_produto: string; // Código interno / SKU
  descricao: string; // Descrição do produto
  ean?: string; // Código de barras EAN-13 / GTIN numérico
  barra?: string; // Código de barras alfanumérico (Code 128 / interno)
  // Dados Fiscais & Tributários associados ao produto/serviço (importados de XML ou editados manualmente)
  tipo_item?: "produto" | "servico";
  codigo_servico?: string;
  aliq_iss?: number;
  ncm?: string;
  cest?: string;
  cfop_padrao?: string;
  unidade_medida?: string;
  origem_mercadoria?: string;
  cst_csosn_icms?: string;
  aliq_icms?: number;
  cst_ipi?: string;
  aliq_ipi?: number;
  cst_pis?: string;
  aliq_pis?: number;
  cst_cofins?: string;
  aliq_cofins?: number;
  valor_unitario_ultima_compra?: number;
  fornecedor_id?: string | null;
  fornecedor_nome?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProdutoFiltros {
  search?: string;
  cod_produto?: string;
  ean?: string;
  barra?: string;
}

export interface ProdutoImportPreview {
  cod_produto: string;
  descricao: string;
  ean?: string;
  barra?: string;
  tipo: "ean13" | "code128";
  status: "valid" | "warning" | "error";
  statusMessage?: string;
}

export const SEED_PRODUTOS: Produto[] = [
  {
    id: "prd-1001",
    cod_produto: "PRD-1001",
    descricao: "DETERGENTE LÍQUIDO NEUTRO 500ML",
    ean: "7891000315507",
    barra: "",
    created_at: "2026-11-18T10:00:00Z",
  },
  {
    id: "prd-1002",
    cod_produto: "PRD-1002",
    descricao: "SABÃO EM PÓ CONCENTRADO 1KG",
    ean: "7891234567895",
    barra: "",
    created_at: "2026-11-18T10:05:00Z",
  },
  {
    id: "prd-1003",
    cod_produto: "PRD-1003",
    descricao: "ÁGUA SANITÁRIA CLORADA 2L",
    ean: "7898912345678",
    barra: "",
    created_at: "2026-11-18T10:10:00Z",
  },
  {
    id: "prd-1004",
    cod_produto: "PRD-1004",
    descricao: "DESINFETANTE FLORAL 1L",
    ean: "7896000123456",
    barra: "",
    created_at: "2026-11-18T10:15:00Z",
  },
  {
    id: "prd-1005",
    cod_produto: "PRD-1005",
    descricao: "CANETA ESFEROGRÁFICA AZUL 1.0MM",
    ean: "7891000315507",
    barra: "",
    created_at: "2026-11-18T10:20:00Z",
  },
  {
    id: "prd-1006",
    cod_produto: "PRD-1006",
    descricao: "PAPEL SULFITE A4 75G PCT 500 FLS",
    ean: "7891027116521",
    barra: "",
    created_at: "2026-11-18T10:25:00Z",
  },
  {
    id: "prd-1007",
    cod_produto: "CX-MASTER-01",
    descricao: "CAIXA MASTER FIO DENTAL 50UN",
    ean: "",
    barra: "CX-MASTER-FD-050",
    created_at: "2026-11-18T10:30:00Z",
  },
  {
    id: "prd-1008",
    cod_produto: "PLT-LOG-99",
    descricao: "PALETE LOGÍSTICO REFRIGERADO",
    ean: "",
    barra: "PLT-R01-P02-N04",
    created_at: "2026-11-18T10:35:00Z",
  },
];
