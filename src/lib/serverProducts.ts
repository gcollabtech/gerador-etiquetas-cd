import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Produto, ProdutoFiltros, SEED_PRODUTOS, TipoProduto, normalizeTipoProduto } from "./productTypes";

function getSupabaseConfig(): { url: string; key: string } | null {
  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://jnfvvcvoubimkdwrasro.supabase.co";

  const key =
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ""), key };
}

function getSupabaseHeaders(key: string): Record<string, string> {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

const CANONICAL_DATA_DIR = "/Users/fragoso/Documents/collab-finance/collab-finance/gerador-etiquetas-cd/data";

function getDataDir(): string {
  if (fs.existsSync(CANONICAL_DATA_DIR)) return CANONICAL_DATA_DIR;
  const inGerador = path.join(process.cwd(), "gerador-etiquetas-cd", "data");
  if (fs.existsSync(inGerador)) return inGerador;
  const inCwd = path.join(process.cwd(), "data");
  if (!fs.existsSync(inCwd)) {
    try {
      fs.mkdirSync(inCwd, { recursive: true });
    } catch {}
  }
  return inCwd;
}

function getProductsFilePath(): string {
  return path.join(getDataDir(), "produtos.json");
}

function atomicWrite(filePath: string, data: any): void {
  const temp = `${filePath}.tmp.${Date.now()}`;
  try {
    fs.writeFileSync(temp, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(temp, filePath);
  } catch (err) {
    console.error("Erro na gravacao atomica de produtos:", err);
  }
}

function readLocalProducts(): Produto[] {
  const file = getProductsFilePath();
  if (!fs.existsSync(file)) {
    atomicWrite(file, SEED_PRODUTOS);
    return SEED_PRODUTOS;
  }
  try {
    const raw = fs.readFileSync(file, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_PRODUTOS;
  } catch {
    return SEED_PRODUTOS;
  }
}

function toDbRow(p: Produto): Record<string, any> {
  const tipoProd: TipoProduto = normalizeTipoProduto(
    p.tipo_produto,
    p.tipo_item === "servico" ? "SE" : "AC"
  );
  const row: Record<string, any> = {
    id: p.id || crypto.randomUUID(),
    cod_produto: String(p.cod_produto || "").trim().toUpperCase(),
    descricao: String(p.descricao || "").trim().toUpperCase(),
    ean: p.ean ? String(p.ean).replace(/\D/g, "") : "",
    barra: p.barra ? String(p.barra).trim().toUpperCase() : null,
    tipo_produto: tipoProd,
    tipo_item: tipoProd === "SE" ? "servico" : "produto",
    updated_at: new Date().toISOString(),
  };

  if (p.codigo_servico !== undefined) row.codigo_servico = p.codigo_servico || null;
  if (p.aliq_iss !== undefined) row.aliq_iss = p.aliq_iss ?? null;
  if (p.ncm !== undefined) row.ncm = p.ncm || null;
  if (p.cest !== undefined) row.cest = p.cest || null;
  if (p.cfop_padrao !== undefined) row.cfop_padrao = p.cfop_padrao || null;
  if (p.unidade_medida !== undefined) row.unidade_medida = p.unidade_medida || null;
  if (p.origem_mercadoria !== undefined) row.origem_mercadoria = p.origem_mercadoria || null;
  if (p.cst_csosn_icms !== undefined) row.cst_csosn_icms = p.cst_csosn_icms || null;
  if (p.aliq_icms !== undefined) row.aliq_icms = p.aliq_icms ?? null;
  if (p.cst_ipi !== undefined) row.cst_ipi = p.cst_ipi || null;
  if (p.aliq_ipi !== undefined) row.aliq_ipi = p.aliq_ipi ?? null;
  if (p.cst_pis !== undefined) row.cst_pis = p.cst_pis || null;
  if (p.aliq_pis !== undefined) row.aliq_pis = p.aliq_pis ?? null;
  if (p.cst_cofins !== undefined) row.cst_cofins = p.cst_cofins || null;
  if (p.aliq_cofins !== undefined) row.aliq_cofins = p.aliq_cofins ?? null;
  if (p.valor_unitario_ultima_compra !== undefined) {
    row.valor_unitario_ultima_compra = p.valor_unitario_ultima_compra ?? null;
  }
  if (p.fornecedor_id !== undefined) row.fornecedor_id = p.fornecedor_id || null;
  if (p.fornecedor_nome !== undefined) row.fornecedor_nome = p.fornecedor_nome || null;

  return row;
}

function fromDbRow(row: any): Produto {
  const tipoProd = normalizeTipoProduto(
    row.tipo_produto,
    row.tipo_item === "servico" ? "SE" : "AC"
  );
  return {
    id: String(row.id),
    cod_produto: String(row.cod_produto || ""),
    descricao: String(row.descricao || ""),
    ean: row.ean ? String(row.ean) : "",
    barra: row.barra ? String(row.barra) : "",
    tipo_produto: tipoProd,
    tipo_item: tipoProd === "SE" ? "servico" : "produto",
    codigo_servico: row.codigo_servico || undefined,
    aliq_iss: row.aliq_iss !== null && row.aliq_iss !== undefined ? Number(row.aliq_iss) : undefined,
    ncm: row.ncm || undefined,
    cest: row.cest || undefined,
    cfop_padrao: row.cfop_padrao || undefined,
    unidade_medida: row.unidade_medida || undefined,
    origem_mercadoria: row.origem_mercadoria || undefined,
    cst_csosn_icms: row.cst_csosn_icms || undefined,
    aliq_icms: row.aliq_icms !== null && row.aliq_icms !== undefined ? Number(row.aliq_icms) : undefined,
    cst_ipi: row.cst_ipi || undefined,
    aliq_ipi: row.aliq_ipi !== null && row.aliq_ipi !== undefined ? Number(row.aliq_ipi) : undefined,
    cst_pis: row.cst_pis || undefined,
    aliq_pis: row.aliq_pis !== null && row.aliq_pis !== undefined ? Number(row.aliq_pis) : undefined,
    cst_cofins: row.cst_cofins || undefined,
    aliq_cofins: row.aliq_cofins !== null && row.aliq_cofins !== undefined ? Number(row.aliq_cofins) : undefined,
    valor_unitario_ultima_compra:
      row.valor_unitario_ultima_compra !== null && row.valor_unitario_ultima_compra !== undefined
        ? Number(row.valor_unitario_ultima_compra)
        : undefined,
    fornecedor_id: row.fornecedor_id || undefined,
    fornecedor_nome: row.fornecedor_nome || undefined,
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at,
  };
}

function applyProductFilters(list: Produto[], filters?: ProdutoFiltros): Produto[] {
  if (!filters) return list;
  let result = list;

  if (filters.search && filters.search.trim()) {
    const term = filters.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.descricao.toLowerCase().includes(term) ||
        p.cod_produto.toLowerCase().includes(term) ||
        (p.ean && p.ean.toLowerCase().includes(term)) ||
        (p.barra && p.barra.toLowerCase().includes(term)) ||
        (p.ncm && p.ncm.toLowerCase().includes(term)) ||
        (p.fornecedor_nome && p.fornecedor_nome.toLowerCase().includes(term))
    );
  }
  if (filters.cod_produto && filters.cod_produto.trim()) {
    const term = filters.cod_produto.trim().toLowerCase();
    result = result.filter((p) => p.cod_produto.toLowerCase().includes(term));
  }
  if (filters.descricao && filters.descricao.trim()) {
    const term = filters.descricao.trim().toLowerCase();
    result = result.filter((p) => p.descricao.toLowerCase().includes(term));
  }
  if (filters.ean && filters.ean.trim()) {
    const term = filters.ean.trim().replace(/\D/g, "") || filters.ean.trim().toLowerCase();
    result = result.filter((p) => (p.ean || "").toLowerCase().includes(term));
  }
  if (filters.barra && filters.barra.trim()) {
    const term = filters.barra.trim().toLowerCase();
    result = result.filter((p) => (p.barra || "").toLowerCase().includes(term));
  }
  if (filters.ncm && filters.ncm.trim()) {
    const term = filters.ncm.trim().toLowerCase();
    result = result.filter((p) => (p.ncm || "").toLowerCase().includes(term));
  }
  if (filters.fornecedor && filters.fornecedor.trim()) {
    const term = filters.fornecedor.trim().toLowerCase();
    result = result.filter((p) => (p.fornecedor_nome || "").toLowerCase().includes(term));
  }
  if (filters.tipo_produto && filters.tipo_produto.trim() && filters.tipo_produto !== "TODOS") {
    const target = normalizeTipoProduto(filters.tipo_produto);
    result = result.filter(
      (p) => normalizeTipoProduto(p.tipo_produto, p.tipo_item === "servico" ? "SE" : "AC") === target
    );
  }
  return result;
}

/**
 * Consulta produtos com suporte a busca textual geral e filtros específicos
 * (Código, Descrição, EAN, Barra, NCM, Fornecedor e Tipo de Produto).
 */
export async function getProducts(filters?: ProdutoFiltros): Promise<Produto[]> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const queryUrl = `${cfg.url}/rest/v1/produtos?select=*&order=created_at.desc`;
      
      const res = await fetch(queryUrl, {
        headers: getSupabaseHeaders(cfg.key),
        cache: "no-store",
      });

      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          return applyProductFilters(rows.map(fromDbRow), filters);
        }
      } else {
        console.warn("Supabase /rest/v1/produtos retornou status:", res.status);
      }
    } catch (err) {
      console.error("Erro ao buscar produtos no Supabase:", err);
    }
  }

  // Fallback local (mais recentes primeiro)
  const local = [...readLocalProducts()]
    .map((p) => ({
      ...p,
      tipo_produto: normalizeTipoProduto(p.tipo_produto, p.tipo_item === "servico" ? "SE" : "AC"),
    }))
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return applyProductFilters(local, filters);
}

/**
 * Salva ou atualiza um produto individual.
 */
export async function saveProduct(
  product: Partial<Produto>,
  options?: { rejectDuplicateSku?: boolean }
): Promise<Produto> {
  const codClean = String(product.cod_produto || "").trim().toUpperCase();
  const descClean = String(product.descricao || "").trim().toUpperCase();
  const eanClean = product.ean ? String(product.ean).replace(/\D/g, "") : "";
  const barraClean = product.barra ? String(product.barra).trim().toUpperCase() : "";

  if (options?.rejectDuplicateSku && codClean) {
    const existing = await getProducts();
    const dupSku = existing.find(
      (p) =>
        p.id !== product.id &&
        p.cod_produto.trim().toUpperCase() === codClean
    );
    if (dupSku) {
      throw new Error(
        `Já existe um produto cadastrado com o código "${codClean}" (${dupSku.descricao}). Utilize a opção Alterar para editar.`
      );
    }
  }

  const tipoProd = normalizeTipoProduto(
    product.tipo_produto,
    product.tipo_item === "servico" ? "SE" : "AC"
  );

  const item: Produto = {
    ...product,
    id: product.id || `prd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    cod_produto: codClean || `PRD-${Date.now().toString().slice(-5)}`,
    descricao: descClean,
    ean: eanClean,
    barra: barraClean,
    tipo_produto: tipoProd,
    tipo_item: tipoProd === "SE" ? "servico" : "produto",
    created_at: product.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const dbRow = toDbRow(item);
    const res = await fetch(`${cfg.url}/rest/v1/produtos`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(dbRow),
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        return fromDbRow(data[0]);
      }
      return item;
    }

    const errText = await res.text().catch(() => "");
    console.error("Supabase POST /rest/v1/produtos falhou:", res.status, errText);
    throw new Error(`Falha ao gravar produto no banco de dados (HTTP ${res.status}): ${errText || "erro desconhecido"}`);
  }

  // Fallback local
  const local = readLocalProducts();
  const idx = local.findIndex((p) => p.id === item.id || p.cod_produto.toUpperCase() === item.cod_produto.toUpperCase());
  if (idx >= 0) {
    const prev = local[idx];
    local[idx] = { ...prev, ...item, created_at: prev?.created_at || item.created_at };
  } else {
    local.unshift(item);
  }
  atomicWrite(getProductsFilePath(), local);
  return item;
}

/**
 * Atualiza um produto existente estritamente pelo ID (Cadastro Único).
 */
export async function updateProduct(
  id: string,
  updates: Partial<Produto>
): Promise<Produto> {
  const cleanId = String(id || "").trim();
  if (!cleanId) {
    throw new Error("ID do produto é obrigatório para alteração.");
  }

  const existingList = await getProducts();
  const current = existingList.find((p) => p.id === cleanId);
  if (!current) {
    throw new Error("Produto não encontrado no cadastro.");
  }

  const nextCod =
    updates.cod_produto !== undefined
      ? String(updates.cod_produto).trim().toUpperCase()
      : current.cod_produto;
  const nextDesc =
    updates.descricao !== undefined
      ? String(updates.descricao).trim().toUpperCase()
      : current.descricao;
  const nextEan =
    updates.ean !== undefined
      ? String(updates.ean).replace(/\D/g, "")
      : current.ean || "";
  const nextBarra =
    updates.barra !== undefined
      ? String(updates.barra).trim().toUpperCase()
      : current.barra || "";

  if (!nextDesc) {
    throw new Error("A descrição do produto é obrigatória.");
  }
  if (!nextEan && !nextBarra) {
    throw new Error("Informe o código EAN-13 ou a Barra alfanumérica do produto.");
  }

  if (nextCod) {
    const dupSku = existingList.find(
      (p) =>
        p.id !== cleanId &&
        p.cod_produto.trim().toUpperCase() === nextCod.toUpperCase()
    );
    if (dupSku) {
      throw new Error(
        `O código "${nextCod}" já está em uso pelo produto "${dupSku.descricao}".`
      );
    }
  }

  const nextTipoProd =
    updates.tipo_produto !== undefined
      ? normalizeTipoProduto(updates.tipo_produto)
      : normalizeTipoProduto(current.tipo_produto, current.tipo_item === "servico" ? "SE" : "AC");

  const updatedItem: Produto = {
    ...current,
    id: cleanId,
    cod_produto: nextCod || current.cod_produto,
    descricao: nextDesc,
    ean: nextEan,
    barra: nextBarra,
    tipo_produto: nextTipoProd,
    tipo_item: nextTipoProd === "SE" ? "servico" : "produto",
    codigo_servico: updates.codigo_servico !== undefined ? updates.codigo_servico : current.codigo_servico,
    aliq_iss: updates.aliq_iss !== undefined ? updates.aliq_iss : current.aliq_iss,
    ncm: updates.ncm !== undefined ? updates.ncm : current.ncm,
    cest: updates.cest !== undefined ? updates.cest : current.cest,
    cfop_padrao: updates.cfop_padrao !== undefined ? updates.cfop_padrao : current.cfop_padrao,
    unidade_medida: updates.unidade_medida !== undefined ? updates.unidade_medida : current.unidade_medida,
    origem_mercadoria: updates.origem_mercadoria !== undefined ? updates.origem_mercadoria : current.origem_mercadoria,
    cst_csosn_icms: updates.cst_csosn_icms !== undefined ? updates.cst_csosn_icms : current.cst_csosn_icms,
    aliq_icms: updates.aliq_icms !== undefined ? updates.aliq_icms : current.aliq_icms,
    cst_ipi: updates.cst_ipi !== undefined ? updates.cst_ipi : current.cst_ipi,
    aliq_ipi: updates.aliq_ipi !== undefined ? updates.aliq_ipi : current.aliq_ipi,
    cst_pis: updates.cst_pis !== undefined ? updates.cst_pis : current.cst_pis,
    aliq_pis: updates.aliq_pis !== undefined ? updates.aliq_pis : current.aliq_pis,
    cst_cofins: updates.cst_cofins !== undefined ? updates.cst_cofins : current.cst_cofins,
    aliq_cofins: updates.aliq_cofins !== undefined ? updates.aliq_cofins : current.aliq_cofins,
    valor_unitario_ultima_compra:
      updates.valor_unitario_ultima_compra !== undefined
        ? updates.valor_unitario_ultima_compra
        : current.valor_unitario_ultima_compra,
    fornecedor_id: updates.fornecedor_id !== undefined ? updates.fornecedor_id : current.fornecedor_id,
    fornecedor_nome: updates.fornecedor_nome !== undefined ? updates.fornecedor_nome : current.fornecedor_nome,
    updated_at: new Date().toISOString(),
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const patchPayload = toDbRow(updatedItem);
    delete patchPayload.id;
    const res = await fetch(
      `${cfg.url}/rest/v1/produtos?id=eq.${encodeURIComponent(cleanId)}`,
      {
        method: "PATCH",
        headers: {
          ...getSupabaseHeaders(cfg.key),
          Prefer: "return=representation",
        },
        body: JSON.stringify(patchPayload),
      }
    );

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        return fromDbRow(data[0]);
      }
      return updatedItem;
    }

    const errText = await res.text().catch(() => "");
    console.error("Supabase PATCH /rest/v1/produtos falhou:", res.status, errText);
    throw new Error(`Falha ao atualizar produto no banco de dados (HTTP ${res.status}): ${errText || "erro desconhecido"}`);
  }

  // Fallback local
  const local = readLocalProducts();
  const idx = local.findIndex((p) => p.id === cleanId);
  if (idx >= 0) {
    local[idx] = updatedItem;
  } else {
    local.unshift(updatedItem);
  }
  atomicWrite(getProductsFilePath(), local);
  return updatedItem;
}

/**
 * Salva múltiplos produtos em massa (importação Excel, XML NF-e ou sincronização WMS).
 */
export async function bulkSaveProducts(products: Partial<Produto>[]): Promise<{ count: number; saved: Produto[] }> {
  // Deduplica por cod_produto (case-insensitive) preservando a última ocorrência válida
  const dedupMap = new Map<string, Produto>();
  products.forEach((p, i) => {
    const cod = String(p.cod_produto || "").trim().toUpperCase() || `PRD-${Date.now().toString().slice(-5)}-${i}`;
    const desc = String(p.descricao || "").trim().toUpperCase();
    if (!desc) return;
    const ean = p.ean ? String(p.ean).replace(/\D/g, "") : "";
    const barra = p.barra ? String(p.barra).trim().toUpperCase() : (!ean ? cod : "");
    dedupMap.set(cod, {
      ...p,
      id: p.id || `prd-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
      cod_produto: cod,
      descricao: desc,
      ean,
      barra,
      created_at: p.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  });

  const prepared = Array.from(dedupMap.values());
  if (prepared.length === 0) {
    return { count: 0, saved: [] };
  }

  const cfg = getSupabaseConfig();
  if (cfg) {
    const dbRows = prepared.map(toDbRow);
    const res = await fetch(`${cfg.url}/rest/v1/produtos`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(dbRows),
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        return { count: data.length, saved: data.map(fromDbRow) };
      }
      return { count: prepared.length, saved: prepared };
    }

    const batchErrText = await res.text().catch(() => "");
    console.warn("Falha no upsert em massa Supabase (tentando item a item):", res.status, batchErrText);

    const savedIndividually: Produto[] = [];
    const errors: string[] = [];
    for (const item of prepared) {
      const singleRes = await fetch(`${cfg.url}/rest/v1/produtos`, {
        method: "POST",
        headers: {
          ...getSupabaseHeaders(cfg.key),
          Prefer: "resolution=merge-duplicates,return=representation",
        },
        body: JSON.stringify(toDbRow(item)),
      });
      if (singleRes.ok) {
        const singleData = await singleRes.json();
        if (Array.isArray(singleData) && singleData[0]) {
          savedIndividually.push(fromDbRow(singleData[0]));
        }
      } else {
        const singleErr = await singleRes.text().catch(() => "");
        errors.push(`${item.cod_produto}: HTTP ${singleRes.status} ${singleErr}`);
      }
    }

    if (savedIndividually.length > 0) {
      return { count: savedIndividually.length, saved: savedIndividually };
    }

    throw new Error(
      `Falha ao gravar produtos no banco de dados (Supabase HTTP ${res.status}): ${errors[0] || batchErrText}`
    );
  }

  // Fallback local
  const local = readLocalProducts();
  for (const item of prepared) {
    const idx = local.findIndex(
      (p) => p.id === item.id || p.cod_produto.trim().toUpperCase() === item.cod_produto.trim().toUpperCase()
    );
    if (idx >= 0) {
      const prev = local[idx];
      local[idx] = { ...prev, ...item, created_at: prev?.created_at || item.created_at };
    } else {
      local.unshift(item);
    }
  }
  atomicWrite(getProductsFilePath(), local);
  return { count: prepared.length, saved: prepared };
}

export interface SyncProductInput {
  key: string;
  cod_produto: string;
  descricao: string;
  ean?: string;
  barra?: string;
  tipo_produto?: TipoProduto;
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
}

export interface SyncProductMatchInfo {
  status: "novo_cadastrado" | "existente";
  produtoId?: string;
  codProdutoCadastro: string;
  eanCadastro?: string;
  barraCadastro?: string;
}

/**
 * Garante que todos os produtos recebidos (XML NF-e, DANFE/ERP ou outros módulos WMS)
 * estejam registrados no Cadastro Único de Produtos (/api/produtos) com seus dados fiscais.
 * Produtos inexistentes são incluídos automaticamente; existentes recebem atualização dos
 * campos fiscais (NCM, CEST, CFOP, impostos, fornecedor) sem duplicar o registro.
 */
export async function syncMissingProductsToCatalog(items: SyncProductInput[]): Promise<{
  novosProdutos: Produto[];
  produtosJaExistentes: number;
  totalCatalogo: number;
  statusMap: Map<string, SyncProductMatchInfo>;
}> {
  const existingProducts = await getProducts();
  const productsToCreate: Partial<Produto>[] = [];
  const existingToEnrich = new Map<string, Partial<Produto>>();
  const pendingCreationKeys = new Set<string>();
  const statusMap = new Map<string, SyncProductMatchInfo>();
  const pendingKeyToCod = new Map<string, string>();
  let produtosJaExistentes = 0;

  const findExisting = (codProduto: string, ean: string, barra: string): Produto | undefined => {
    const cleanCod = codProduto.trim().toUpperCase();
    const cleanEan = ean.replace(/\D/g, "");
    const cleanBarra = barra.trim().toUpperCase();

    return existingProducts.find((p) => {
      const pCod = (p.cod_produto || "").trim().toUpperCase();
      const pEan = (p.ean || "").replace(/\D/g, "");
      const pBarra = (p.barra || "").trim().toUpperCase();

      if (cleanCod && pCod && pCod === cleanCod) return true;
      if (cleanEan.length >= 8 && pEan && pEan === cleanEan) return true;
      if (cleanBarra && pBarra && pBarra === cleanBarra) return true;
      return false;
    });
  };

  for (const item of items) {
    const cleanCod = String(item.cod_produto || "").trim().toUpperCase();
    const cleanDesc = String(item.descricao || "").trim().toUpperCase();
    const cleanEan = item.ean ? String(item.ean).replace(/\D/g, "") : "";
    const validEan = cleanEan.length >= 8 && cleanEan.length <= 14 && !/^0+$/.test(cleanEan) ? cleanEan : "";
    const cleanBarra = item.barra ? String(item.barra).trim().toUpperCase() : "";

    if (!cleanDesc) continue;

    const existing = findExisting(cleanCod, validEan, cleanBarra);
    if (existing) {
      produtosJaExistentes++;
      statusMap.set(item.key, {
        status: "existente",
        produtoId: existing.id,
        codProdutoCadastro: existing.cod_produto,
        eanCadastro: existing.ean || undefined,
        barraCadastro: existing.barra || undefined,
      });

      // Atualiza dados fiscais associados ao produto já existente quando presentes no XML
      const hasFiscalData = Boolean(
        item.ncm || item.cest || item.cfop_padrao || item.cst_csosn_icms || item.codigo_servico || item.fornecedor_id
      );
      if (hasFiscalData) {
        existingToEnrich.set(existing.id, {
          tipo_item: item.tipo_item || existing.tipo_item,
          codigo_servico: item.codigo_servico || existing.codigo_servico,
          aliq_iss: item.aliq_iss !== undefined ? item.aliq_iss : existing.aliq_iss,
          ncm: item.ncm || existing.ncm,
          cest: item.cest || existing.cest,
          cfop_padrao: item.cfop_padrao || existing.cfop_padrao,
          unidade_medida: item.unidade_medida || existing.unidade_medida,
          origem_mercadoria: item.origem_mercadoria ?? existing.origem_mercadoria,
          cst_csosn_icms: item.cst_csosn_icms || existing.cst_csosn_icms,
          aliq_icms: item.aliq_icms !== undefined ? item.aliq_icms : existing.aliq_icms,
          cst_ipi: item.cst_ipi || existing.cst_ipi,
          aliq_ipi: item.aliq_ipi !== undefined ? item.aliq_ipi : existing.aliq_ipi,
          cst_pis: item.cst_pis || existing.cst_pis,
          aliq_pis: item.aliq_pis !== undefined ? item.aliq_pis : existing.aliq_pis,
          cst_cofins: item.cst_cofins || existing.cst_cofins,
          aliq_cofins: item.aliq_cofins !== undefined ? item.aliq_cofins : existing.aliq_cofins,
          valor_unitario_ultima_compra:
            item.valor_unitario_ultima_compra !== undefined
              ? item.valor_unitario_ultima_compra
              : existing.valor_unitario_ultima_compra,
          fornecedor_id: item.fornecedor_id || existing.fornecedor_id,
          fornecedor_nome: item.fornecedor_nome || existing.fornecedor_nome,
        });
      }
    } else {
      const codFinal = cleanCod || `PRD-${Date.now().toString().slice(-5)}`;
      const barraFinal = validEan ? cleanBarra : cleanBarra || codFinal;
      const dedupKey = `${codFinal}|${validEan || barraFinal}`;

      if (!pendingCreationKeys.has(dedupKey)) {
        pendingCreationKeys.add(dedupKey);
        productsToCreate.push({
          cod_produto: codFinal,
          descricao: cleanDesc,
          ean: validEan,
          barra: barraFinal,
          tipo_produto: normalizeTipoProduto(item.tipo_produto, item.tipo_item === "servico" ? "SE" : "AC"),
          tipo_item: item.tipo_item || "produto",
          codigo_servico: item.codigo_servico,
          aliq_iss: item.aliq_iss,
          ncm: item.ncm,
          cest: item.cest,
          cfop_padrao: item.cfop_padrao,
          unidade_medida: item.unidade_medida,
          origem_mercadoria: item.origem_mercadoria,
          cst_csosn_icms: item.cst_csosn_icms,
          aliq_icms: item.aliq_icms,
          cst_ipi: item.cst_ipi,
          aliq_ipi: item.aliq_ipi,
          cst_pis: item.cst_pis,
          aliq_pis: item.aliq_pis,
          cst_cofins: item.cst_cofins,
          aliq_cofins: item.aliq_cofins,
          valor_unitario_ultima_compra: item.valor_unitario_ultima_compra,
          fornecedor_id: item.fornecedor_id,
          fornecedor_nome: item.fornecedor_nome,
        });
      }

      pendingKeyToCod.set(item.key, codFinal);
      statusMap.set(item.key, {
        status: "novo_cadastrado",
        codProdutoCadastro: codFinal,
        eanCadastro: validEan || undefined,
        barraCadastro: barraFinal || undefined,
      });
    }
  }

  let novosProdutos: Produto[] = [];
  if (productsToCreate.length > 0) {
    const savedResult = await bulkSaveProducts(productsToCreate);
    novosProdutos = savedResult.saved;

    const savedByCod = new Map<string, Produto>();
    for (const sp of novosProdutos) {
      savedByCod.set(sp.cod_produto.trim().toUpperCase(), sp);
    }
    for (const [itemKey, cod] of pendingKeyToCod.entries()) {
      const saved = savedByCod.get(cod.toUpperCase());
      const info = statusMap.get(itemKey);
      if (saved && info) {
        info.produtoId = saved.id;
      }
    }
  }

  // Enriquecimento fiscal não-destrutivo de produtos já existentes
  for (const [prodId, fiscalPatch] of existingToEnrich.entries()) {
    try {
      await updateProduct(prodId, fiscalPatch);
    } catch (enrichErr) {
      console.warn("Aviso ao atualizar dados fiscais do produto existente:", prodId, enrichErr);
    }
  }

  return {
    novosProdutos,
    produtosJaExistentes,
    totalCatalogo: existingProducts.length + novosProdutos.length,
    statusMap,
  };
}

/**
 * Exclui um produto por ID.
 */
export async function deleteProduct(id: string): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/produtos?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: getSupabaseHeaders(cfg.key),
      });
      if (res.ok) return true;
    } catch (err) {
      console.error("Erro ao excluir produto no Supabase:", err);
    }
  }

  // Fallback local
  const local = readLocalProducts();
  const filtered = local.filter((p) => p.id !== id);
  atomicWrite(getProductsFilePath(), filtered);
  return true;
}

/**
 * Exclui múltiplos produtos por lista de IDs.
 */
export async function bulkDeleteProducts(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;

  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const filterIn = ids.map((id) => `"${id}"`).join(",");
      const res = await fetch(`${cfg.url}/rest/v1/produtos?id=in.(${filterIn})`, {
        method: "DELETE",
        headers: getSupabaseHeaders(cfg.key),
      });
      if (res.ok) return ids.length;
    } catch (err) {
      console.error("Erro ao excluir múltiplos produtos no Supabase:", err);
    }
  }

  // Fallback local
  const local = readLocalProducts();
  const set = new Set(ids);
  const filtered = local.filter((p) => !set.has(p.id));
  atomicWrite(getProductsFilePath(), filtered);
  return ids.length;
}
