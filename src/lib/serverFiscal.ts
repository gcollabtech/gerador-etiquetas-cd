import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Fornecedor, FiscalNota, FiscalNotaItem } from "./fiscalTypes";
import { ParsedXmlEmitente, ParsedXmlNfeResult, formatCnpjOrCpf } from "./nfeXmlParser";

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

function readJsonFile<T>(filename: string): T[] {
  const filePath = path.join(getDataDir(), filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonFile<T>(filename: string, data: T[]): void {
  const filePath = path.join(getDataDir(), filename);
  const temp = `${filePath}.tmp.${Date.now()}`;
  try {
    fs.writeFileSync(temp, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(temp, filePath);
  } catch (err) {
    console.error(`Erro na gravação local de ${filename}:`, err);
  }
}

function toNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function toOptNum(v: unknown): number | undefined {
  if (v === null || v === undefined || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function mapFornecedorRow(row: any): Fornecedor {
  return {
    id: String(row.id),
    cnpj_cpf: String(row.cnpj_cpf || ""),
    cnpj_cpf_limpo: String(row.cnpj_cpf_limpo || ""),
    razao_social: String(row.razao_social || ""),
    nome_fantasia: row.nome_fantasia || undefined,
    inscricao_estadual: row.inscricao_estadual || undefined,
    inscricao_estadual_st: row.inscricao_estadual_st || undefined,
    inscricao_municipal: row.inscricao_municipal || undefined,
    cnae: row.cnae || undefined,
    crt: row.crt || undefined,
    logradouro: row.logradouro || undefined,
    numero: row.numero || undefined,
    complemento: row.complemento || undefined,
    bairro: row.bairro || undefined,
    codigo_municipio: row.codigo_municipio || undefined,
    municipio: row.municipio || undefined,
    uf: row.uf || undefined,
    cep: row.cep || undefined,
    codigo_pais: row.codigo_pais || undefined,
    pais: row.pais || undefined,
    telefone: row.telefone || undefined,
    email: row.email || undefined,
    contato: row.contato || undefined,
    observacoes: row.observacoes || undefined,
    status: row.status === "inativo" ? "inativo" : "ativo",
    origem: row.origem === "manual" ? "manual" : "xml",
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapFiscalNotaRow(row: any): FiscalNota {
  const tipoRaw = String(row.tipo_documento || "").toUpperCase();
  const tipo_documento =
    tipoRaw === "NFSE" ? "NFSE" : tipoRaw === "NFCE" || row.modelo === "65" ? "NFCE" : "NFE";
  return {
    id: String(row.id),
    chave_nfe: String(row.chave_nfe || ""),
    tipo_documento,
    fornecedor_id: row.fornecedor_id || null,
    numero_nfe: String(row.numero_nfe || ""),
    serie: row.serie || undefined,
    modelo: row.modelo || undefined,
    natureza_operacao: row.natureza_operacao || undefined,
    tipo_nf: row.tipo_nf || undefined,
    id_destino: row.id_destino || undefined,
    finalidade: row.finalidade || undefined,
    codigo_uf: row.codigo_uf || undefined,
    codigo_municipio_fg: row.codigo_municipio_fg || undefined,
    ambiente: row.ambiente || undefined,
    data_emissao: row.data_emissao || undefined,
    data_saida_entrada: row.data_saida_entrada || undefined,
    emitente_cnpj_cpf: row.emitente_cnpj_cpf || undefined,
    emitente_razao_social: row.emitente_razao_social || undefined,
    emitente_uf: row.emitente_uf || undefined,
    emitente_ie: row.emitente_ie || undefined,
    emitente_crt: row.emitente_crt || undefined,
    destinatario_cnpj_cpf: row.destinatario_cnpj_cpf || undefined,
    destinatario_razao_social: row.destinatario_razao_social || undefined,
    destinatario_ie: row.destinatario_ie || undefined,
    destinatario_uf: row.destinatario_uf || undefined,
    destinatario_municipio: row.destinatario_municipio || undefined,
    v_bc: toNum(row.v_bc),
    v_icms: toNum(row.v_icms),
    v_icms_deson: toNum(row.v_icms_deson),
    v_fcp: toNum(row.v_fcp),
    v_bc_st: toNum(row.v_bc_st),
    v_st: toNum(row.v_st),
    v_fcp_st: toNum(row.v_fcp_st),
    v_fcp_st_ret: toNum(row.v_fcp_st_ret),
    v_prod: toNum(row.v_prod),
    v_frete: toNum(row.v_frete),
    v_seg: toNum(row.v_seg),
    v_desc: toNum(row.v_desc),
    v_ii: toNum(row.v_ii),
    v_ipi: toNum(row.v_ipi),
    v_ipi_devol: toNum(row.v_ipi_devol),
    v_pis: toNum(row.v_pis),
    v_cofins: toNum(row.v_cofins),
    v_outro: toNum(row.v_outro),
    v_nf: toNum(row.v_nf),
    v_tot_trib: toNum(row.v_tot_trib),
    codigo_verificacao: row.codigo_verificacao || undefined,
    codigo_servico: row.codigo_servico || undefined,
    competencia: row.competencia || undefined,
    discriminacao_servico: row.discriminacao_servico || undefined,
    v_servicos: toNum(row.v_servicos),
    v_deducoes: toNum(row.v_deducoes),
    v_bc_iss: toNum(row.v_bc_iss),
    aliq_iss: toNum(row.aliq_iss),
    v_iss: toNum(row.v_iss),
    iss_retido: Boolean(row.iss_retido),
    v_iss_retido: toNum(row.v_iss_retido),
    v_inss: toNum(row.v_inss),
    v_irrf: toNum(row.v_irrf),
    v_csll: toNum(row.v_csll),
    v_outras_retencoes: toNum(row.v_outras_retencoes),
    v_liquido_nfse: toNum(row.v_liquido_nfse),
    qrcode_url: row.qrcode_url || undefined,
    v_troco: toNum(row.v_troco),
    mod_frete: row.mod_frete || undefined,
    transportadora_cnpj_cpf: row.transportadora_cnpj_cpf || undefined,
    transportadora_nome: row.transportadora_nome || undefined,
    veiculo_placa: row.veiculo_placa || undefined,
    veiculo_uf: row.veiculo_uf || undefined,
    volumes_qtd: toOptNum(row.volumes_qtd),
    volumes_especie: row.volumes_especie || undefined,
    peso_liquido: toOptNum(row.peso_liquido),
    peso_bruto: toOptNum(row.peso_bruto),
    pedido_compra: row.pedido_compra || undefined,
    fatura_numero: row.fatura_numero || undefined,
    fatura_valor_liquido: toOptNum(row.fatura_valor_liquido),
    duplicatas_json: Array.isArray(row.duplicatas_json) ? row.duplicatas_json : [],
    pagamentos_json: Array.isArray(row.pagamentos_json) ? row.pagamentos_json : [],
    info_complementar: row.info_complementar || undefined,
    info_fisco: row.info_fisco || undefined,
    protocolo_sefaz: row.protocolo_sefaz || undefined,
    cstat_sefaz: row.cstat_sefaz || undefined,
    xmotivo_sefaz: row.xmotivo_sefaz || undefined,
    status_sefaz: row.status_sefaz || "autorizada",
    nome_arquivo_xml: row.nome_arquivo_xml || undefined,
    qtd_itens: toNum(row.qtd_itens),
    xml_original: row.xml_original || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapFiscalNotaItemRow(row: any): FiscalNotaItem {
  return {
    id: String(row.id),
    fiscal_nota_id: String(row.fiscal_nota_id),
    produto_id: row.produto_id || null,
    n_item: toNum(row.n_item),
    cod_produto: String(row.cod_produto || ""),
    descricao: String(row.descricao || ""),
    ean: row.ean || undefined,
    ean_trib: row.ean_trib || undefined,
    ncm: row.ncm || undefined,
    cest: row.cest || undefined,
    extipi: row.extipi || undefined,
    cfop: row.cfop || undefined,
    u_com: row.u_com || undefined,
    q_com: toNum(row.q_com),
    v_un_com: toNum(row.v_un_com),
    v_prod: toNum(row.v_prod),
    u_trib: row.u_trib || undefined,
    q_trib: toOptNum(row.q_trib),
    v_un_trib: toOptNum(row.v_un_trib),
    v_frete: toNum(row.v_frete),
    v_seg: toNum(row.v_seg),
    v_desc: toNum(row.v_desc),
    v_outro: toNum(row.v_outro),
    ind_tot: row.ind_tot || undefined,
    x_ped: row.x_ped || undefined,
    n_item_ped: row.n_item_ped || undefined,
    lote: row.lote || undefined,
    data_fabricacao: row.data_fabricacao || undefined,
    data_validade: row.data_validade || undefined,
    v_tot_trib: toNum(row.v_tot_trib),
    icms_orig: row.icms_orig || undefined,
    icms_cst_csosn: row.icms_cst_csosn || undefined,
    icms_mod_bc: row.icms_mod_bc || undefined,
    icms_p_red_bc: toOptNum(row.icms_p_red_bc),
    icms_v_bc: toNum(row.icms_v_bc),
    icms_p_icms: toNum(row.icms_p_icms),
    icms_v_icms: toNum(row.icms_v_icms),
    icms_v_bc_st: toNum(row.icms_v_bc_st),
    icms_p_mva_st: toOptNum(row.icms_p_mva_st),
    icms_p_icms_st: toOptNum(row.icms_p_icms_st),
    icms_v_icms_st: toNum(row.icms_v_icms_st),
    icms_p_fcp: toOptNum(row.icms_p_fcp),
    icms_v_fcp: toNum(row.icms_v_fcp),
    icms_v_fcp_st: toNum(row.icms_v_fcp_st),
    icms_p_cred_sn: toOptNum(row.icms_p_cred_sn),
    icms_v_cred_icms_sn: toNum(row.icms_v_cred_icms_sn),
    icms_v_icms_deson: toNum(row.icms_v_icms_deson),
    ipi_cst: row.ipi_cst || undefined,
    ipi_c_enq: row.ipi_c_enq || undefined,
    ipi_v_bc: toNum(row.ipi_v_bc),
    ipi_p_ipi: toNum(row.ipi_p_ipi),
    ipi_v_ipi: toNum(row.ipi_v_ipi),
    pis_cst: row.pis_cst || undefined,
    pis_v_bc: toNum(row.pis_v_bc),
    pis_p_pis: toNum(row.pis_p_pis),
    pis_v_pis: toNum(row.pis_v_pis),
    cofins_cst: row.cofins_cst || undefined,
    cofins_v_bc: toNum(row.cofins_v_bc),
    cofins_p_cofins: toNum(row.cofins_p_cofins),
    cofins_v_cofins: toNum(row.cofins_v_cofins),
    ii_v_bc: toNum(row.ii_v_bc),
    ii_v_ii: toNum(row.ii_v_ii),
    difal_v_icms_uf_dest: toNum(row.difal_v_icms_uf_dest),
    difal_v_fcp_uf_dest: toNum(row.difal_v_fcp_uf_dest),
    codigo_servico: row.codigo_servico || undefined,
    iss_v_bc: toNum(row.iss_v_bc),
    iss_aliq: toNum(row.iss_aliq),
    iss_v_iss: toNum(row.iss_v_iss),
    iss_retido: Boolean(row.iss_retido),
    v_inss: toNum(row.v_inss),
    v_irrf: toNum(row.v_irrf),
    v_csll: toNum(row.v_csll),
    impostos_extras_json: row.impostos_extras_json || {},
    created_at: row.created_at,
  };
}

// ============================================================================
// FORNECEDORES (CADASTRO ÚNICO)
// ============================================================================

export async function getFornecedores(search?: string): Promise<Fornecedor[]> {
  const cfg = getSupabaseConfig();
  let list: Fornecedor[] = [];

  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fornecedores?select=*&order=created_at.desc`, {
      headers: getSupabaseHeaders(cfg.key),
      cache: "no-store",
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao consultar fornecedores no banco (HTTP ${res.status}): ${errText}`);
    }
    const rows = await res.json();
    list = Array.isArray(rows) ? rows.map(mapFornecedorRow) : [];
  } else {
    list = readJsonFile<Fornecedor>("fornecedores.json").sort((a, b) =>
      String(b.created_at || "").localeCompare(String(a.created_at || ""))
    );
  }

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    list = list.filter(
      (f) =>
        f.razao_social.toLowerCase().includes(term) ||
        (f.nome_fantasia && f.nome_fantasia.toLowerCase().includes(term)) ||
        f.cnpj_cpf.toLowerCase().includes(term) ||
        (digits.length >= 3 && f.cnpj_cpf_limpo.includes(digits)) ||
        (f.municipio && f.municipio.toLowerCase().includes(term)) ||
        (f.uf && f.uf.toLowerCase() === term)
    );
  }

  return list;
}

export async function upsertFornecedorFromXml(emitente: ParsedXmlEmitente): Promise<{
  fornecedor: Fornecedor;
  isNew: boolean;
}> {
  const cleanDoc = emitente.cnpj_cpf_limpo || emitente.cnpj_cpf.replace(/\D/g, "");
  if (!cleanDoc) {
    throw new Error("CNPJ/CPF do emitente não encontrado no XML para cadastro do fornecedor.");
  }

  const existingList = await getFornecedores();
  const existing = existingList.find((f) => f.cnpj_cpf_limpo === cleanDoc);

  const now = new Date().toISOString();
  const payload = {
    id: existing?.id || `forn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    cnpj_cpf: formatCnpjOrCpf(cleanDoc),
    cnpj_cpf_limpo: cleanDoc,
    razao_social: emitente.razao_social || existing?.razao_social || "FORNECEDOR",
    nome_fantasia: emitente.nome_fantasia || existing?.nome_fantasia || null,
    inscricao_estadual: emitente.inscricao_estadual || existing?.inscricao_estadual || null,
    inscricao_estadual_st: emitente.inscricao_estadual_st || existing?.inscricao_estadual_st || null,
    inscricao_municipal: emitente.inscricao_municipal || existing?.inscricao_municipal || null,
    cnae: emitente.cnae || existing?.cnae || null,
    crt: emitente.crt || existing?.crt || null,
    logradouro: emitente.logradouro || existing?.logradouro || null,
    numero: emitente.numero || existing?.numero || null,
    complemento: emitente.complemento || existing?.complemento || null,
    bairro: emitente.bairro || existing?.bairro || null,
    codigo_municipio: emitente.codigo_municipio || existing?.codigo_municipio || null,
    municipio: emitente.municipio || existing?.municipio || null,
    uf: emitente.uf || existing?.uf || null,
    cep: emitente.cep || existing?.cep || null,
    codigo_pais: emitente.codigo_pais || existing?.codigo_pais || "1058",
    pais: emitente.pais || existing?.pais || "BRASIL",
    telefone: emitente.telefone || existing?.telefone || null,
    email: emitente.email || existing?.email || null,
    contato: existing?.contato || null,
    observacoes: existing?.observacoes || null,
    status: existing?.status || "ativo",
    origem: existing?.origem || "xml",
    updated_at: now,
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fornecedores?on_conflict=cnpj_cpf_limpo`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao gravar fornecedor no banco (HTTP ${res.status}): ${errText}`);
    }
    const data = await res.json();
    const saved = Array.isArray(data) && data[0] ? mapFornecedorRow(data[0]) : mapFornecedorRow(payload);
    return { fornecedor: saved, isNew: !existing };
  }

  const local = readJsonFile<Fornecedor>("fornecedores.json");
  const mapped = mapFornecedorRow({ ...payload, created_at: existing?.created_at || now });
  const idx = local.findIndex((f) => f.cnpj_cpf_limpo === cleanDoc);
  if (idx >= 0) {
    local[idx] = mapped;
  } else {
    local.unshift(mapped);
  }
  writeJsonFile("fornecedores.json", local);
  return { fornecedor: mapped, isNew: !existing };
}

export async function createFornecedor(input: Partial<Fornecedor>): Promise<Fornecedor> {
  const cleanDoc = String(input.cnpj_cpf || "").replace(/\D/g, "");
  const razao = String(input.razao_social || "").trim().toUpperCase();

  if (cleanDoc.length !== 11 && cleanDoc.length !== 14) {
    throw new Error("Informe um CNPJ (14 dígitos) ou CPF (11 dígitos) válido.");
  }
  if (!razao) {
    throw new Error("A Razão Social do fornecedor é obrigatória.");
  }

  const existingList = await getFornecedores();
  const dup = existingList.find((f) => f.cnpj_cpf_limpo === cleanDoc);
  if (dup) {
    throw new Error(`Já existe um fornecedor cadastrado com o documento ${formatCnpjOrCpf(cleanDoc)} (${dup.razao_social}).`);
  }

  const now = new Date().toISOString();
  const payload = {
    id: `forn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    cnpj_cpf: formatCnpjOrCpf(cleanDoc),
    cnpj_cpf_limpo: cleanDoc,
    razao_social: razao,
    nome_fantasia: input.nome_fantasia ? input.nome_fantasia.trim().toUpperCase() : null,
    inscricao_estadual: input.inscricao_estadual?.trim() || null,
    inscricao_estadual_st: input.inscricao_estadual_st?.trim() || null,
    inscricao_municipal: input.inscricao_municipal?.trim() || null,
    cnae: input.cnae?.trim() || null,
    crt: input.crt?.trim() || null,
    logradouro: input.logradouro?.trim() || null,
    numero: input.numero?.trim() || null,
    complemento: input.complemento?.trim() || null,
    bairro: input.bairro?.trim() || null,
    codigo_municipio: input.codigo_municipio?.trim() || null,
    municipio: input.municipio?.trim() || null,
    uf: input.uf ? input.uf.trim().toUpperCase() : null,
    cep: input.cep?.trim() || null,
    codigo_pais: input.codigo_pais?.trim() || "1058",
    pais: input.pais?.trim() || "BRASIL",
    telefone: input.telefone?.trim() || null,
    email: input.email?.trim() || null,
    contato: input.contato?.trim() || null,
    observacoes: input.observacoes?.trim() || null,
    status: input.status === "inativo" ? "inativo" : "ativo",
    origem: "manual" as const,
    updated_at: now,
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fornecedores`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao cadastrar fornecedor no banco (HTTP ${res.status}): ${errText}`);
    }
    const data = await res.json();
    return Array.isArray(data) && data[0] ? mapFornecedorRow(data[0]) : mapFornecedorRow(payload);
  }

  const local = readJsonFile<Fornecedor>("fornecedores.json");
  const mapped = mapFornecedorRow({ ...payload, created_at: now });
  local.unshift(mapped);
  writeJsonFile("fornecedores.json", local);
  return mapped;
}

export async function updateFornecedor(id: string, input: Partial<Fornecedor>): Promise<Fornecedor> {
  const cleanId = String(id || "").trim();
  if (!cleanId) throw new Error("ID do fornecedor é obrigatório.");

  const list = await getFornecedores();
  const current = list.find((f) => f.id === cleanId);
  if (!current) throw new Error("Fornecedor não encontrado.");

  const cleanDoc = input.cnpj_cpf ? input.cnpj_cpf.replace(/\D/g, "") : current.cnpj_cpf_limpo;
  if (cleanDoc.length !== 11 && cleanDoc.length !== 14) {
    throw new Error("Informe um CNPJ (14 dígitos) ou CPF (11 dígitos) válido.");
  }

  const dup = list.find((f) => f.id !== cleanId && f.cnpj_cpf_limpo === cleanDoc);
  if (dup) {
    throw new Error(`O documento ${formatCnpjOrCpf(cleanDoc)} já pertence ao fornecedor ${dup.razao_social}.`);
  }

  const razao = (input.razao_social !== undefined ? input.razao_social : current.razao_social).trim().toUpperCase();
  if (!razao) throw new Error("A Razão Social do fornecedor é obrigatória.");

  const patch = {
    cnpj_cpf: formatCnpjOrCpf(cleanDoc),
    cnpj_cpf_limpo: cleanDoc,
    razao_social: razao,
    nome_fantasia: input.nome_fantasia !== undefined ? input.nome_fantasia.trim().toUpperCase() || null : current.nome_fantasia || null,
    inscricao_estadual: input.inscricao_estadual !== undefined ? input.inscricao_estadual.trim() || null : current.inscricao_estadual || null,
    inscricao_estadual_st: input.inscricao_estadual_st !== undefined ? input.inscricao_estadual_st.trim() || null : current.inscricao_estadual_st || null,
    inscricao_municipal: input.inscricao_municipal !== undefined ? input.inscricao_municipal.trim() || null : current.inscricao_municipal || null,
    cnae: input.cnae !== undefined ? input.cnae.trim() || null : current.cnae || null,
    crt: input.crt !== undefined ? input.crt.trim() || null : current.crt || null,
    logradouro: input.logradouro !== undefined ? input.logradouro.trim() || null : current.logradouro || null,
    numero: input.numero !== undefined ? input.numero.trim() || null : current.numero || null,
    complemento: input.complemento !== undefined ? input.complemento.trim() || null : current.complemento || null,
    bairro: input.bairro !== undefined ? input.bairro.trim() || null : current.bairro || null,
    municipio: input.municipio !== undefined ? input.municipio.trim() || null : current.municipio || null,
    uf: input.uf !== undefined ? input.uf.trim().toUpperCase() || null : current.uf || null,
    cep: input.cep !== undefined ? input.cep.trim() || null : current.cep || null,
    telefone: input.telefone !== undefined ? input.telefone.trim() || null : current.telefone || null,
    email: input.email !== undefined ? input.email.trim() || null : current.email || null,
    contato: input.contato !== undefined ? input.contato.trim() || null : current.contato || null,
    observacoes: input.observacoes !== undefined ? input.observacoes.trim() || null : current.observacoes || null,
    status: input.status || current.status,
    updated_at: new Date().toISOString(),
  };

  const cfg = getSupabaseConfig();
  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fornecedores?id=eq.${encodeURIComponent(cleanId)}`, {
      method: "PATCH",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "return=representation",
      },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao atualizar fornecedor no banco (HTTP ${res.status}): ${errText}`);
    }
    const data = await res.json();
    return Array.isArray(data) && data[0] ? mapFornecedorRow(data[0]) : mapFornecedorRow({ ...current, ...patch });
  }

  const local = readJsonFile<Fornecedor>("fornecedores.json");
  const updated = mapFornecedorRow({ ...current, ...patch });
  const idx = local.findIndex((f) => f.id === cleanId);
  if (idx >= 0) local[idx] = updated;
  writeJsonFile("fornecedores.json", local);
  return updated;
}

export async function deleteFornecedor(id: string): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fornecedores?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getSupabaseHeaders(cfg.key),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao excluir fornecedor (HTTP ${res.status}): ${errText}`);
    }
    return true;
  }

  const local = readJsonFile<Fornecedor>("fornecedores.json").filter((f) => f.id !== id);
  writeJsonFile("fornecedores.json", local);
  return true;
}

// ============================================================================
// NOTAS FISCAIS & ITENS / IMPOSTOS (MÓDULO FISCAL)
// ============================================================================

const FISCAL_NOTA_LIST_COLUMNS = [
  "id",
  "chave_nfe",
  "tipo_documento",
  "fornecedor_id",
  "numero_nfe",
  "serie",
  "modelo",
  "natureza_operacao",
  "tipo_nf",
  "id_destino",
  "finalidade",
  "ambiente",
  "data_emissao",
  "data_saida_entrada",
  "emitente_cnpj_cpf",
  "emitente_razao_social",
  "emitente_uf",
  "emitente_ie",
  "emitente_crt",
  "destinatario_cnpj_cpf",
  "destinatario_razao_social",
  "destinatario_uf",
  "v_bc",
  "v_icms",
  "v_icms_deson",
  "v_fcp",
  "v_bc_st",
  "v_st",
  "v_fcp_st",
  "v_prod",
  "v_frete",
  "v_seg",
  "v_desc",
  "v_ii",
  "v_ipi",
  "v_pis",
  "v_cofins",
  "v_outro",
  "v_nf",
  "v_tot_trib",
  "codigo_verificacao",
  "codigo_servico",
  "competencia",
  "v_servicos",
  "v_iss",
  "iss_retido",
  "v_iss_retido",
  "v_inss",
  "v_irrf",
  "v_csll",
  "v_liquido_nfse",
  "v_troco",
  "mod_frete",
  "transportadora_nome",
  "pedido_compra",
  "protocolo_sefaz",
  "cstat_sefaz",
  "status_sefaz",
  "nome_arquivo_xml",
  "qtd_itens",
  "created_at",
  "updated_at",
].join(",");

export async function getFiscalNotas(search?: string, fornecedorId?: string): Promise<FiscalNota[]> {
  const cfg = getSupabaseConfig();
  let list: FiscalNota[] = [];

  if (cfg) {
    let url = `${cfg.url}/rest/v1/fiscal_notas?select=${FISCAL_NOTA_LIST_COLUMNS}&order=data_emissao.desc.nullslast,created_at.desc`;
    if (fornecedorId) {
      url += `&fornecedor_id=eq.${encodeURIComponent(fornecedorId)}`;
    }
    const res = await fetch(url, {
      headers: getSupabaseHeaders(cfg.key),
      cache: "no-store",
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao consultar notas fiscais no banco (HTTP ${res.status}): ${errText}`);
    }
    const rows = await res.json();
    list = Array.isArray(rows) ? rows.map(mapFiscalNotaRow) : [];
  } else {
    list = readJsonFile<FiscalNota>("fiscal_notas.json")
      .filter((n) => !fornecedorId || n.fornecedor_id === fornecedorId)
      .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  }

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    list = list.filter(
      (n) =>
        n.numero_nfe.toLowerCase().includes(term) ||
        n.chave_nfe.includes(digits || term) ||
        (n.emitente_razao_social && n.emitente_razao_social.toLowerCase().includes(term)) ||
        (n.emitente_cnpj_cpf && n.emitente_cnpj_cpf.toLowerCase().includes(term)) ||
        (n.natureza_operacao && n.natureza_operacao.toLowerCase().includes(term)) ||
        (n.pedido_compra && n.pedido_compra.toLowerCase().includes(term))
    );
  }

  return list;
}

export async function getFiscalNotaById(id: string): Promise<FiscalNota | null> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    const [notaRes, itensRes] = await Promise.all([
      fetch(`${cfg.url}/rest/v1/fiscal_notas?id=eq.${encodeURIComponent(id)}&select=*`, {
        headers: getSupabaseHeaders(cfg.key),
        cache: "no-store",
      }),
      fetch(
        `${cfg.url}/rest/v1/fiscal_nota_itens?fiscal_nota_id=eq.${encodeURIComponent(id)}&select=*&order=n_item.asc`,
        {
          headers: getSupabaseHeaders(cfg.key),
          cache: "no-store",
        }
      ),
    ]);

    if (!notaRes.ok) {
      throw new Error(`Erro ao buscar nota fiscal (HTTP ${notaRes.status})`);
    }
    const notaRows = await notaRes.json();
    if (!Array.isArray(notaRows) || !notaRows[0]) return null;
    const nota = mapFiscalNotaRow(notaRows[0]);
    const itemRows = itensRes.ok ? await itensRes.json() : [];
    nota.itens = Array.isArray(itemRows) ? itemRows.map(mapFiscalNotaItemRow) : [];
    return nota;
  }

  const notas = readJsonFile<FiscalNota>("fiscal_notas.json");
  const nota = notas.find((n) => n.id === id);
  if (!nota) return null;
  const itens = readJsonFile<FiscalNotaItem>("fiscal_nota_itens.json")
    .filter((it) => it.fiscal_nota_id === id)
    .sort((a, b) => a.n_item - b.n_item);
  return { ...nota, itens };
}

export async function saveFiscalNotaFromXml(params: {
  parsed: ParsedXmlNfeResult;
  xmlOriginal: string;
  nomeArquivo: string;
  fornecedorId: string | null;
  produtoIdByItemKey: Map<string, string | undefined>;
}): Promise<{ nota: FiscalNota; itensSalvos: number; isUpdate: boolean }> {
  const { parsed, xmlOriginal, nomeArquivo, fornecedorId, produtoIdByItemKey } = params;
  const now = new Date().toISOString();

  const statusSefaz: FiscalNota["status_sefaz"] = parsed.cancelada_sefaz
    ? "cancelada"
    : parsed.cstat_sefaz === "110" || parsed.cstat_sefaz === "301" || parsed.cstat_sefaz === "302"
    ? "denegada"
    : parsed.protocolo_sefaz
    ? "autorizada"
    : "sem_protocolo";

  const existingNotas = await getFiscalNotas();
  const existing = existingNotas.find((n) => n.chave_nfe === parsed.chave_nfe);
  const notaId = existing?.id || `nf-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;

  const notaPayload = {
    id: notaId,
    chave_nfe: parsed.chave_nfe,
    tipo_documento: parsed.tipo_documento,
    fornecedor_id: fornecedorId,
    numero_nfe: parsed.numero_nfe,
    serie: parsed.serie_nfe || null,
    modelo: parsed.modelo || "55",
    natureza_operacao: parsed.natureza_operacao || null,
    tipo_nf: parsed.tipo_nf || null,
    id_destino: parsed.id_destino || null,
    finalidade: parsed.finalidade || null,
    codigo_uf: parsed.codigo_uf || null,
    codigo_municipio_fg: parsed.codigo_municipio_fg || null,
    ambiente: parsed.ambiente || null,
    data_emissao: parsed.data_emissao_iso || now,
    data_saida_entrada: parsed.data_saida_entrada_iso || null,
    emitente_cnpj_cpf: parsed.emitente.cnpj_cpf || null,
    emitente_razao_social: parsed.emitente.razao_social || null,
    emitente_uf: parsed.emitente.uf || null,
    emitente_ie: parsed.emitente.inscricao_estadual || null,
    emitente_crt: parsed.emitente.crt || null,
    destinatario_cnpj_cpf: parsed.destinatario.cnpj_cpf || null,
    destinatario_razao_social: parsed.destinatario.razao_social || null,
    destinatario_ie: parsed.destinatario.inscricao_estadual || null,
    destinatario_uf: parsed.destinatario.uf || null,
    destinatario_municipio: parsed.destinatario.municipio || null,
    v_bc: parsed.totais.v_bc,
    v_icms: parsed.totais.v_icms,
    v_icms_deson: parsed.totais.v_icms_deson,
    v_fcp: parsed.totais.v_fcp,
    v_bc_st: parsed.totais.v_bc_st,
    v_st: parsed.totais.v_st,
    v_fcp_st: parsed.totais.v_fcp_st,
    v_fcp_st_ret: parsed.totais.v_fcp_st_ret,
    v_prod: parsed.totais.v_prod,
    v_frete: parsed.totais.v_frete,
    v_seg: parsed.totais.v_seg,
    v_desc: parsed.totais.v_desc,
    v_ii: parsed.totais.v_ii,
    v_ipi: parsed.totais.v_ipi,
    v_ipi_devol: parsed.totais.v_ipi_devol,
    v_pis: parsed.totais.v_pis,
    v_cofins: parsed.totais.v_cofins,
    v_outro: parsed.totais.v_outro,
    v_nf: parsed.totais.v_nf || parsed.valor_total,
    v_tot_trib: parsed.totais.v_tot_trib,
    codigo_verificacao: parsed.codigo_verificacao || null,
    codigo_servico: parsed.codigo_servico || null,
    competencia: parsed.competencia || null,
    discriminacao_servico: parsed.discriminacao_servico || null,
    v_servicos: parsed.totais.v_servicos,
    v_deducoes: parsed.totais.v_deducoes,
    v_bc_iss: parsed.totais.v_bc_iss,
    aliq_iss: parsed.totais.aliq_iss,
    v_iss: parsed.totais.v_iss,
    iss_retido: parsed.totais.iss_retido,
    v_iss_retido: parsed.totais.v_iss_retido,
    v_inss: parsed.totais.v_inss,
    v_irrf: parsed.totais.v_irrf,
    v_csll: parsed.totais.v_csll,
    v_outras_retencoes: parsed.totais.v_outras_retencoes,
    v_liquido_nfse: parsed.totais.v_liquido_nfse,
    qrcode_url: parsed.qrcode_url || null,
    v_troco: parsed.totais.v_troco,
    mod_frete: parsed.transporte.mod_frete || null,
    transportadora_cnpj_cpf: parsed.transporte.transportadora_cnpj_cpf || null,
    transportadora_nome: parsed.transporte.transportadora_nome || null,
    veiculo_placa: parsed.transporte.veiculo_placa || null,
    veiculo_uf: parsed.transporte.veiculo_uf || null,
    volumes_qtd: parsed.transporte.volumes_qtd ?? null,
    volumes_especie: parsed.transporte.volumes_especie || null,
    peso_liquido: parsed.transporte.peso_liquido ?? null,
    peso_bruto: parsed.transporte.peso_bruto ?? null,
    pedido_compra: parsed.pedido_compra || null,
    fatura_numero: parsed.fatura_numero || null,
    fatura_valor_liquido: parsed.fatura_valor_liquido ?? null,
    duplicatas_json: parsed.duplicatas || [],
    pagamentos_json: parsed.pagamentos || [],
    info_complementar: parsed.info_complementar || null,
    info_fisco: parsed.info_fisco || null,
    protocolo_sefaz: parsed.protocolo_sefaz || null,
    cstat_sefaz: parsed.cstat_sefaz || null,
    xmotivo_sefaz: parsed.xmotivo_sefaz || null,
    status_sefaz: statusSefaz,
    nome_arquivo_xml: nomeArquivo || null,
    qtd_itens: parsed.itens.length,
    xml_original: xmlOriginal,
    updated_at: now,
  };

  const itemPayloads = parsed.itens.map((it) => ({
    id: `nfi-${notaId}-${it.nItem}`,
    fiscal_nota_id: notaId,
    produto_id: produtoIdByItemKey.get(String(it.nItem)) || null,
    n_item: it.nItem,
    cod_produto: it.cod_produto,
    descricao: it.descricao,
    ean: it.ean || null,
    ean_trib: it.ean_trib || null,
    ncm: it.ncm || null,
    cest: it.cest || null,
    extipi: it.extipi || null,
    cfop: it.cfop || null,
    u_com: it.unidade_medida || null,
    q_com: it.q_com,
    v_un_com: it.valor_unitario || 0,
    v_prod: it.valor_total || 0,
    u_trib: it.u_trib || null,
    q_trib: it.q_trib ?? null,
    v_un_trib: it.v_un_trib ?? null,
    v_frete: it.v_frete,
    v_seg: it.v_seg,
    v_desc: it.v_desc,
    v_outro: it.v_outro,
    ind_tot: it.ind_tot || null,
    x_ped: it.pedido_compra_item || null,
    n_item_ped: it.n_item_ped || null,
    lote: it.lote || null,
    data_fabricacao: it.data_fabricacao || null,
    data_validade: it.data_validade || null,
    v_tot_trib: it.impostos.v_tot_trib,
    icms_orig: it.impostos.icms_orig || null,
    icms_cst_csosn: it.impostos.icms_cst_csosn || null,
    icms_mod_bc: it.impostos.icms_mod_bc || null,
    icms_p_red_bc: it.impostos.icms_p_red_bc ?? null,
    icms_v_bc: it.impostos.icms_v_bc,
    icms_p_icms: it.impostos.icms_p_icms,
    icms_v_icms: it.impostos.icms_v_icms,
    icms_v_bc_st: it.impostos.icms_v_bc_st,
    icms_p_mva_st: it.impostos.icms_p_mva_st ?? null,
    icms_p_icms_st: it.impostos.icms_p_icms_st ?? null,
    icms_v_icms_st: it.impostos.icms_v_icms_st,
    icms_p_fcp: it.impostos.icms_p_fcp ?? null,
    icms_v_fcp: it.impostos.icms_v_fcp,
    icms_v_fcp_st: it.impostos.icms_v_fcp_st,
    icms_p_cred_sn: it.impostos.icms_p_cred_sn ?? null,
    icms_v_cred_icms_sn: it.impostos.icms_v_cred_icms_sn,
    icms_v_icms_deson: it.impostos.icms_v_icms_deson,
    ipi_cst: it.impostos.ipi_cst || null,
    ipi_c_enq: it.impostos.ipi_c_enq || null,
    ipi_v_bc: it.impostos.ipi_v_bc,
    ipi_p_ipi: it.impostos.ipi_p_ipi,
    ipi_v_ipi: it.impostos.ipi_v_ipi,
    pis_cst: it.impostos.pis_cst || null,
    pis_v_bc: it.impostos.pis_v_bc,
    pis_p_pis: it.impostos.pis_p_pis,
    pis_v_pis: it.impostos.pis_v_pis,
    cofins_cst: it.impostos.cofins_cst || null,
    cofins_v_bc: it.impostos.cofins_v_bc,
    cofins_p_cofins: it.impostos.cofins_p_cofins,
    cofins_v_cofins: it.impostos.cofins_v_cofins,
    ii_v_bc: it.impostos.ii_v_bc,
    ii_v_ii: it.impostos.ii_v_ii,
    difal_v_icms_uf_dest: it.impostos.difal_v_icms_uf_dest,
    difal_v_fcp_uf_dest: it.impostos.difal_v_fcp_uf_dest,
    codigo_servico: it.codigo_servico || it.impostos.codigo_servico || null,
    iss_v_bc: it.impostos.iss_v_bc,
    iss_aliq: it.impostos.iss_aliq,
    iss_v_iss: it.impostos.iss_v_iss,
    iss_retido: it.impostos.iss_retido,
    v_inss: it.impostos.v_inss,
    v_irrf: it.impostos.v_irrf,
    v_csll: it.impostos.v_csll,
    impostos_extras_json: it.impostos.impostos_extras_json || {},
  }));

  const cfg = getSupabaseConfig();
  if (cfg) {
    const notaRes = await fetch(`${cfg.url}/rest/v1/fiscal_notas?on_conflict=chave_nfe`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(notaPayload),
    });

    if (!notaRes.ok) {
      const errText = await notaRes.text().catch(() => "");
      throw new Error(`Erro ao gravar nota fiscal no banco (HTTP ${notaRes.status}): ${errText}`);
    }
    const notaData = await notaRes.json();
    const savedNota = Array.isArray(notaData) && notaData[0] ? mapFiscalNotaRow(notaData[0]) : mapFiscalNotaRow(notaPayload);

    // Substitui itens da nota (evita duplicidade ao reimportar o mesmo XML)
    await fetch(`${cfg.url}/rest/v1/fiscal_nota_itens?fiscal_nota_id=eq.${encodeURIComponent(savedNota.id)}`, {
      method: "DELETE",
      headers: getSupabaseHeaders(cfg.key),
    });

    const fixedItems = itemPayloads.map((it) => ({
      ...it,
      id: `nfi-${savedNota.id}-${it.n_item}`,
      fiscal_nota_id: savedNota.id,
    }));

    const itemsRes = await fetch(`${cfg.url}/rest/v1/fiscal_nota_itens`, {
      method: "POST",
      headers: {
        ...getSupabaseHeaders(cfg.key),
        Prefer: "return=representation",
      },
      body: JSON.stringify(fixedItems),
    });

    if (!itemsRes.ok) {
      const errText = await itemsRes.text().catch(() => "");
      throw new Error(`Erro ao gravar itens fiscais/impostos no banco (HTTP ${itemsRes.status}): ${errText}`);
    }

    const savedItemsData = await itemsRes.json();
    savedNota.itens = Array.isArray(savedItemsData) ? savedItemsData.map(mapFiscalNotaItemRow) : [];
    return {
      nota: savedNota,
      itensSalvos: savedNota.itens.length,
      isUpdate: Boolean(existing),
    };
  }

  // Fallback local
  const notas = readJsonFile<FiscalNota>("fiscal_notas.json");
  const savedNota = mapFiscalNotaRow({ ...notaPayload, created_at: existing?.created_at || now });
  const idx = notas.findIndex((n) => n.chave_nfe === parsed.chave_nfe);
  if (idx >= 0) notas[idx] = savedNota;
  else notas.unshift(savedNota);
  writeJsonFile("fiscal_notas.json", notas);

  const allItens = readJsonFile<FiscalNotaItem>("fiscal_nota_itens.json").filter(
    (it) => it.fiscal_nota_id !== savedNota.id
  );
  const mappedItems = itemPayloads.map((it) => mapFiscalNotaItemRow({ ...it, created_at: now }));
  writeJsonFile("fiscal_nota_itens.json", [...mappedItems, ...allItens]);
  savedNota.itens = mappedItems;

  return {
    nota: savedNota,
    itensSalvos: mappedItems.length,
    isUpdate: Boolean(existing),
  };
}

export async function deleteFiscalNota(id: string): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    const res = await fetch(`${cfg.url}/rest/v1/fiscal_notas?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getSupabaseHeaders(cfg.key),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Erro ao excluir nota fiscal (HTTP ${res.status}): ${errText}`);
    }
    return true;
  }

  const notas = readJsonFile<FiscalNota>("fiscal_notas.json").filter((n) => n.id !== id);
  writeJsonFile("fiscal_notas.json", notas);
  const itens = readJsonFile<FiscalNotaItem>("fiscal_nota_itens.json").filter((i) => i.fiscal_nota_id !== id);
  writeJsonFile("fiscal_nota_itens.json", itens);
  return true;
}
