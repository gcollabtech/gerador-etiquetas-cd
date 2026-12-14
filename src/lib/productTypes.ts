export type TipoProduto = "AC" | "MP" | "SE" | "MC";

export const TIPO_PRODUTO_LIST: {
  code: TipoProduto;
  label: string;
  shortLabel: string;
  badgeClass: string;
}[] = [
  {
    code: "AC",
    label: "AC — Produto Acabado",
    shortLabel: "Produto Acabado",
    badgeClass: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  },
  {
    code: "MP",
    label: "MP — Matéria Prima",
    shortLabel: "Matéria Prima",
    badgeClass: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  },
  {
    code: "SE",
    label: "SE — Serviço",
    shortLabel: "Serviço",
    badgeClass: "bg-violet-500/15 text-violet-500 border-violet-500/30",
  },
  {
    code: "MC",
    label: "MC — Material de Consumo",
    shortLabel: "Material de Consumo",
    badgeClass: "bg-sky-500/15 text-sky-500 border-sky-500/30",
  },
];

export const TIPO_PRODUTO_MAP: Record<TipoProduto, (typeof TIPO_PRODUTO_LIST)[number]> = {
  AC: TIPO_PRODUTO_LIST[0]!,
  MP: TIPO_PRODUTO_LIST[1]!,
  SE: TIPO_PRODUTO_LIST[2]!,
  MC: TIPO_PRODUTO_LIST[3]!,
};

export function normalizeTipoProduto(raw?: string | null, fallback: TipoProduto = "AC"): TipoProduto {
  if (!raw) return fallback;
  const clean = String(raw)
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (clean === "AC" || clean.includes("ACABADO")) return "AC";
  if (clean === "MP" || clean.includes("MATERIA") || clean.includes("PRIMA")) return "MP";
  if (clean === "SE" || clean.includes("SERVICO")) return "SE";
  if (clean === "MC" || clean.includes("CONSUMO")) return "MC";
  return fallback;
}

export interface Produto {
  id: string; // produto(id)
  cod_produto: string; // Código interno / SKU
  descricao: string; // Descrição do produto
  ean?: string; // Código de barras EAN-13 / GTIN numérico
  barra?: string; // Código de barras alfanumérico (Code 128 / interno)
  tipo_produto?: TipoProduto; // AC = Produto Acabado | MP = Matéria Prima | SE = Serviço | MC = Material de Consumo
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
  descricao?: string;
  ean?: string;
  barra?: string;
  ncm?: string;
  fornecedor?: string;
  tipo_produto?: TipoProduto | string;
}

export interface ProdutoImportPreview {
  cod_produto: string;
  descricao: string;
  ean?: string;
  barra?: string;
  tipo_produto?: TipoProduto;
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
