import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Produto, ProdutoFiltros, SEED_PRODUTOS } from "./productTypes";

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
  return {
    id: p.id || crypto.randomUUID(),
    cod_produto: String(p.cod_produto || "").trim().toUpperCase(),
    descricao: String(p.descricao || "").trim().toUpperCase(),
    ean: p.ean ? String(p.ean).replace(/\D/g, "") : "",
    barra: p.barra ? String(p.barra).trim().toUpperCase() : null,
    updated_at: new Date().toISOString(),
  };
}

function fromDbRow(row: any): Produto {
  return {
    id: String(row.id),
    cod_produto: String(row.cod_produto || ""),
    descricao: String(row.descricao || ""),
    ean: row.ean ? String(row.ean) : "",
    barra: row.barra ? String(row.barra) : "",
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at,
  };
}

/**
 * Consulta produtos com suporte a busca textual por descrição, código, EAN ou Barra.
 */
export async function getProducts(filters?: ProdutoFiltros): Promise<Produto[]> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      let queryUrl = `${cfg.url}/rest/v1/produtos?select=*&order=created_at.desc`;
      
      const res = await fetch(queryUrl, {
        headers: getSupabaseHeaders(cfg.key),
        cache: "no-store",
      });

      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          let list = rows.map(fromDbRow);
          
          if (filters?.search) {
            const term = filters.search.trim().toLowerCase();
            list = list.filter(
              (p) =>
                p.descricao.toLowerCase().includes(term) ||
                p.cod_produto.toLowerCase().includes(term) ||
                (p.ean && p.ean.includes(term)) ||
                (p.barra && p.barra.toLowerCase().includes(term))
            );
          }
          return list;
        }
      } else {
        console.warn("Supabase /rest/v1/produtos retornou status:", res.status);
      }
    } catch (err) {
      console.error("Erro ao buscar produtos no Supabase:", err);
    }
  }

  // Fallback local (mais recentes primeiro)
  let local = [...readLocalProducts()].sort((a, b) =>
    String(b.created_at || "").localeCompare(String(a.created_at || ""))
  );
  if (filters?.search) {
    const term = filters.search.trim().toLowerCase();
    local = local.filter(
      (p) =>
        p.descricao.toLowerCase().includes(term) ||
        p.cod_produto.toLowerCase().includes(term) ||
        (p.ean && p.ean.includes(term)) ||
        (p.barra && p.barra.toLowerCase().includes(term))
    );
  }
  return local;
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

  const item: Produto = {
    id: product.id || `prd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    cod_produto: codClean || `PRD-${Date.now().toString().slice(-5)}`,
    descricao: descClean,
    ean: eanClean,
    barra: barraClean,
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

  const updatedItem: Produto = {
    ...current,
    id: cleanId,
    cod_produto: nextCod || current.cod_produto,
    descricao: nextDesc,
    ean: nextEan,
    barra: nextBarra,
    updated_at: new Date().toISOString(),
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const patchPayload = {
      cod_produto: updatedItem.cod_produto,
      descricao: updatedItem.descricao,
      ean: updatedItem.ean ? updatedItem.ean : "",
      barra: updatedItem.barra ? updatedItem.barra : null,
      updated_at: updatedItem.updated_at,
    };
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
}

export interface SyncProductMatchInfo {
  status: "novo_cadastrado" | "existente";
  codProdutoCadastro: string;
  eanCadastro?: string;
  barraCadastro?: string;
}

/**
 * Garante que todos os produtos recebidos (XML NF-e, DANFE/ERP ou outros módulos WMS)
 * estejam registrados no Cadastro Único de Produtos (/api/produtos).
 * Produtos inexistentes são incluídos automaticamente; existentes são reaproveitados sem duplicar.
 */
export async function syncMissingProductsToCatalog(items: SyncProductInput[]): Promise<{
  novosProdutos: Produto[];
  produtosJaExistentes: number;
  totalCatalogo: number;
  statusMap: Map<string, SyncProductMatchInfo>;
}> {
  const existingProducts = await getProducts();
  const productsToCreate: Partial<Produto>[] = [];
  const pendingCreationKeys = new Set<string>();
  const statusMap = new Map<string, SyncProductMatchInfo>();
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
        codProdutoCadastro: existing.cod_produto,
        eanCadastro: existing.ean || undefined,
        barraCadastro: existing.barra || undefined,
      });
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
        });
      }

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
