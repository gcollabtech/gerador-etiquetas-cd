import { Fornecedor, FiscalNota } from "./fiscalTypes";

export async function fetchFornecedoresApi(search?: string): Promise<Fornecedor[]> {
  const url = search ? `/api/fornecedores?search=${encodeURIComponent(search)}` : "/api/fornecedores";
  const res = await fetch(url, { cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao consultar fornecedores (HTTP ${res.status})`);
  return json.fornecedores || [];
}

export async function createFornecedorApi(data: Partial<Fornecedor>): Promise<Fornecedor> {
  const res = await fetch("/api/fornecedores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fornecedor: data }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao cadastrar fornecedor (HTTP ${res.status})`);
  return json.fornecedor;
}

export async function updateFornecedorApi(id: string, data: Partial<Fornecedor>): Promise<Fornecedor> {
  const res = await fetch("/api/fornecedores", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fornecedor: { id, ...data } }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao atualizar fornecedor (HTTP ${res.status})`);
  return json.fornecedor;
}

export async function deleteFornecedorApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/fornecedores?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao excluir fornecedor (HTTP ${res.status})`);
  return true;
}

export async function fetchFiscalNotasApi(search?: string, fornecedorId?: string): Promise<FiscalNota[]> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (fornecedorId) params.set("fornecedorId", fornecedorId);
  const qs = params.toString();
  const res = await fetch(`/api/fiscal/notas${qs ? `?${qs}` : ""}`, { cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao consultar notas fiscais (HTTP ${res.status})`);
  return json.notas || [];
}

export async function fetchFiscalNotaDetailApi(id: string): Promise<FiscalNota> {
  const res = await fetch(`/api/fiscal/notas?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.nota) throw new Error(json.error || `Erro ao carregar detalhes da NF-e (HTTP ${res.status})`);
  return json.nota;
}

export async function deleteFiscalNotaApi(id: string): Promise<boolean> {
  const res = await fetch(`/api/fiscal/notas?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erro ao excluir nota fiscal (HTTP ${res.status})`);
  return true;
}

export interface FiscalXmlImportResponse {
  sucesso: boolean;
  mensagem: string;
  nota?: FiscalNota;
  fornecedor?: Fornecedor;
  fornecedorNovo?: boolean;
  resumoProdutos?: {
    totalItensXml: number;
    produtosNovosCadastrados: number;
    produtosJaExistentes: number;
    totalCatalogo?: number;
  };
}

export async function importarXmlFiscalApi(file: File): Promise<FiscalXmlImportResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/fiscal/importar-xml", {
    method: "POST",
    body: formData,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.mensagem || json.error || `Erro ao importar XML fiscal (HTTP ${res.status})`);
  }
  return json;
}
