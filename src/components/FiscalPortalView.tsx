"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  Fornecedor,
  FiscalNota,
  TipoDocumentoFiscal,
  TIPO_DOCUMENTO_LABELS,
  CRT_LABELS,
  MOD_FRETE_LABELS,
  ORIGEM_MERCADORIA_LABELS,
  TIPO_PAGAMENTO_LABELS,
} from "@/lib/fiscalTypes";
import { Produto, TipoProduto, TIPO_PRODUTO_LIST, TIPO_PRODUTO_MAP, normalizeTipoProduto } from "@/lib/productTypes";
import {
  fetchFornecedoresApi,
  createFornecedorApi,
  updateFornecedorApi,
  deleteFornecedorApi,
  fetchFiscalNotasApi,
  fetchFiscalNotaDetailApi,
  deleteFiscalNotaApi,
  importarXmlFiscalApi,
  FiscalXmlImportResponse,
} from "@/lib/fiscalService";
import { fetchProductsApi, updateProductApi } from "@/lib/productService";
import {
  FileSpreadsheet,
  FileText,
  Building2,
  Receipt,
  Upload,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Truck,
  CreditCard,
  ShieldCheck,
  Percent,
  Save,
  ArrowRight,
  Package,
} from "lucide-react";

export type FiscalSubTab = "notas" | "importar" | "fornecedores" | "tributacao";

interface FiscalPortalViewProps {
  activeSubTab?: FiscalSubTab;
  onSelectSubTab?: (tab: FiscalSubTab) => void;
  onCountsChange?: (counts: { notas?: number; fornecedores?: number; produtos?: number }) => void;
  onNavigateToProducts?: (searchSku?: string) => void;
}

function fmtMoney(v?: number | null): string {
  const n = Number(v || 0);
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function fmtPct(v?: number | null): string {
  if (v === null || v === undefined) return "—";
  return `${Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
}

function fmtDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("pt-BR");
}

export function FiscalPortalView({
  activeSubTab,
  onSelectSubTab,
  onCountsChange,
  onNavigateToProducts,
}: FiscalPortalViewProps = {}) {
  const [internalTab, setInternalTab] = useState<FiscalSubTab>("notas");
  const activeTab: FiscalSubTab = activeSubTab ?? internalTab;
  const setActiveTab = (tab: FiscalSubTab) => {
    setInternalTab(tab);
    onSelectSubTab?.(tab);
  };

  // Dados principais
  const [notas, setNotas] = useState<FiscalNota[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filtros
  const [notaSearch, setNotaSearch] = useState("");
  const [notaTipoFilter, setNotaTipoFilter] = useState<"TODOS" | TipoDocumentoFiscal>("TODOS");
  const [notaFornecedorFilter, setNotaFornecedorFilter] = useState<string>("");
  const [fornSearch, setFornSearch] = useState("");
  const [tribSearch, setTribSearch] = useState("");

  // Modal Detalhes da NF-e
  const [selectedNotaDetail, setSelectedNotaDetail] = useState<FiscalNota | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Importação XML
  const [isImportingXml, setIsImportingXml] = useState(false);
  const [isDraggingXml, setIsDraggingXml] = useState(false);
  const [lastImportResult, setLastImportResult] = useState<FiscalXmlImportResponse | null>(null);
  const xmlInputRef = useRef<HTMLInputElement>(null);

  // Modal Fornecedor CRUD
  const [showFornModal, setShowFornModal] = useState(false);
  const [editingForn, setEditingForn] = useState<Fornecedor | null>(null);
  const [fornForm, setFornForm] = useState<Partial<Fornecedor>>({ status: "ativo" });
  const [isSavingForn, setIsSavingForn] = useState(false);
  const [fornFormError, setFornFormError] = useState<string | null>(null);

  // Modal Editar Tributação do Produto
  const [editingProdTax, setEditingProdTax] = useState<Produto | null>(null);
  const [taxForm, setTaxForm] = useState<Partial<Produto>>({});
  const [isSavingTax, setIsSavingTax] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [nList, fList, pList] = await Promise.all([
        fetchFiscalNotasApi(),
        fetchFornecedoresApi(),
        fetchProductsApi(),
      ]);
      setNotas(nList);
      setFornecedores(fList);
      setProdutos(pList);
      onCountsChange?.({ notas: nList.length, fornecedores: fList.length, produtos: pList.length });
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao carregar dados fiscais.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // KPIs Fiscais
  const fiscalKpis = useMemo(() => {
    return notas.reduce(
      (acc, n) => {
        acc.totalValor += n.v_nf || 0;
        acc.totalIcmsIss += (n.v_icms || 0) + (n.v_st || 0) + (n.v_fcp || 0) + (n.v_fcp_st || 0) + (n.v_iss || 0);
        acc.totalFederal +=
          (n.v_ipi || 0) + (n.v_pis || 0) + (n.v_cofins || 0) + (n.v_ii || 0) + (n.v_inss || 0) + (n.v_irrf || 0) + (n.v_csll || 0);
        acc.totalItens += n.qtd_itens || 0;
        if (n.tipo_documento === "NFSE") acc.qtdNfse++;
        else if (n.tipo_documento === "NFCE") acc.qtdNfce++;
        else acc.qtdNfe++;
        return acc;
      },
      { totalValor: 0, totalIcmsIss: 0, totalFederal: 0, totalItens: 0, qtdNfe: 0, qtdNfse: 0, qtdNfce: 0 }
    );
  }, [notas]);

  const notasCountByFornecedor = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of notas) {
      if (n.fornecedor_id) {
        map.set(n.fornecedor_id, (map.get(n.fornecedor_id) || 0) + 1);
      }
    }
    return map;
  }, [notas]);

  const filteredNotas = useMemo(() => {
    return notas.filter((n) => {
      if (notaTipoFilter !== "TODOS" && n.tipo_documento !== notaTipoFilter) return false;
      if (notaFornecedorFilter && n.fornecedor_id !== notaFornecedorFilter) return false;
      if (!notaSearch.trim()) return true;
      const t = notaSearch.trim().toLowerCase();
      return (
        n.numero_nfe.toLowerCase().includes(t) ||
        n.chave_nfe.includes(t.replace(/\D/g, "") || t) ||
        (n.emitente_razao_social || "").toLowerCase().includes(t) ||
        (n.emitente_cnpj_cpf || "").toLowerCase().includes(t) ||
        (n.natureza_operacao || "").toLowerCase().includes(t) ||
        (n.codigo_servico || "").toLowerCase().includes(t)
      );
    });
  }, [notas, notaSearch, notaTipoFilter, notaFornecedorFilter]);

  const filteredFornecedores = useMemo(() => {
    if (!fornSearch.trim()) return fornecedores;
    const t = fornSearch.trim().toLowerCase();
    const digits = t.replace(/\D/g, "");
    return fornecedores.filter(
      (f) =>
        f.razao_social.toLowerCase().includes(t) ||
        (f.nome_fantasia || "").toLowerCase().includes(t) ||
        f.cnpj_cpf.toLowerCase().includes(t) ||
        (digits.length >= 3 && f.cnpj_cpf_limpo.includes(digits)) ||
        (f.municipio || "").toLowerCase().includes(t) ||
        (f.uf || "").toLowerCase() === t
    );
  }, [fornecedores, fornSearch]);

  const filteredProdutos = useMemo(() => {
    if (!tribSearch.trim()) return produtos;
    const t = tribSearch.trim().toLowerCase();
    return produtos.filter(
      (p) =>
        p.cod_produto.toLowerCase().includes(t) ||
        p.descricao.toLowerCase().includes(t) ||
        (p.ncm || "").includes(t) ||
        (p.cfop_padrao || "").includes(t) ||
        (p.fornecedor_nome || "").toLowerCase().includes(t)
    );
  }, [produtos, tribSearch]);

  const handleOpenNotaDetail = async (id: string) => {
    setIsLoadingDetail(true);
    try {
      const detail = await fetchFiscalNotaDetailApi(id);
      setSelectedNotaDetail(detail);
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao carregar detalhes da NF-e.", type: "error" });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleDeleteNota = async (nota: FiscalNota) => {
    if (!window.confirm(`Deseja excluir a NF-e ${nota.numero_nfe} (${nota.emitente_razao_social}) do Módulo Fiscal?`)) {
      return;
    }
    try {
      await deleteFiscalNotaApi(nota.id);
      setNotas((prev) => prev.filter((n) => n.id !== nota.id));
      if (selectedNotaDetail?.id === nota.id) setSelectedNotaDetail(null);
      setToast({ text: `NF-e ${nota.numero_nfe} removida com sucesso.`, type: "success" });
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao excluir NF-e.", type: "error" });
    }
  };

  const handleDownloadXmlOriginal = (nota: FiscalNota) => {
    if (!nota.xml_original) return;
    const blob = new Blob([nota.xml_original], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nota.nome_arquivo_xml || `NFe_${nota.chave_nfe}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportXmlFile = async (file: File) => {
    setIsImportingXml(true);
    setLastImportResult(null);
    try {
      const res = await importarXmlFiscalApi(file);
      setLastImportResult(res);
      setToast({ text: res.mensagem, type: "success" });
      await loadAll();
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao importar XML fiscal.", type: "error" });
    } finally {
      setIsImportingXml(false);
      if (xmlInputRef.current) xmlInputRef.current.value = "";
    }
  };

  // Fornecedores CRUD
  const openCreateFornecedor = () => {
    setEditingForn(null);
    setFornForm({ status: "ativo", pais: "BRASIL" });
    setFornFormError(null);
    setShowFornModal(true);
  };

  const openEditFornecedor = (f: Fornecedor) => {
    setEditingForn(f);
    setFornForm({ ...f });
    setFornFormError(null);
    setShowFornModal(true);
  };

  const handleSaveFornecedor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFornFormError(null);
    setIsSavingForn(true);
    try {
      if (editingForn) {
        const updated = await updateFornecedorApi(editingForn.id, fornForm);
        setFornecedores((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
        setToast({ text: `Fornecedor "${updated.razao_social}" atualizado com sucesso!`, type: "success" });
      } else {
        const created = await createFornecedorApi(fornForm);
        setFornecedores((prev) => [created, ...prev]);
        setToast({ text: `Fornecedor "${created.razao_social}" cadastrado com sucesso!`, type: "success" });
      }
      setShowFornModal(false);
      setEditingForn(null);
    } catch (err: any) {
      setFornFormError(err.message || "Erro ao salvar fornecedor.");
    } finally {
      setIsSavingForn(false);
    }
  };

  const handleDeleteFornecedor = async (f: Fornecedor) => {
    if (!window.confirm(`Deseja excluir o fornecedor "${f.razao_social}" (${f.cnpj_cpf})?`)) return;
    try {
      await deleteFornecedorApi(f.id);
      setFornecedores((prev) => prev.filter((item) => item.id !== f.id));
      setToast({ text: `Fornecedor "${f.razao_social}" excluído com sucesso.`, type: "success" });
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao excluir fornecedor.", type: "error" });
    }
  };

  // Edição de Tributação do Produto
  const openEditProdTax = (p: Produto) => {
    setEditingProdTax(p);
    setTaxForm({
      tipo_produto: normalizeTipoProduto(p.tipo_produto, p.tipo_item === "servico" ? "SE" : "AC"),
      ncm: p.ncm || "",
      cest: p.cest || "",
      cfop_padrao: p.cfop_padrao || "",
      unidade_medida: p.unidade_medida || "",
      origem_mercadoria: p.origem_mercadoria || "0",
      cst_csosn_icms: p.cst_csosn_icms || "",
      aliq_icms: p.aliq_icms ?? 0,
      cst_ipi: p.cst_ipi || "",
      aliq_ipi: p.aliq_ipi ?? 0,
      cst_pis: p.cst_pis || "",
      aliq_pis: p.aliq_pis ?? 0,
      cst_cofins: p.cst_cofins || "",
      aliq_cofins: p.aliq_cofins ?? 0,
    });
  };

  const handleSaveProdTax = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProdTax) return;
    setIsSavingTax(true);
    try {
      const updated = await updateProductApi(editingProdTax.id, {
        cod_produto: editingProdTax.cod_produto,
        descricao: editingProdTax.descricao,
        ean: editingProdTax.ean || "",
        barra: editingProdTax.barra || "",
        ...taxForm,
      } as any);
      setProdutos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditingProdTax(null);
      setToast({ text: `Tributação do produto "${updated.cod_produto}" atualizada no banco!`, type: "success" });
    } catch (err: any) {
      setToast({ text: err.message || "Erro ao atualizar tributação.", type: "error" });
    } finally {
      setIsSavingTax(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
              : "bg-red-500/10 border-red-500/30 text-red-500"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Header do Módulo Fiscal */}
      <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--collab-mostarda)]/15 border border-[var(--collab-mostarda)]/30 text-[var(--collab-mostarda)] flex items-center justify-center shrink-0">
              <Receipt size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading font-bold text-lg text-[var(--foreground)]">
                  Módulo Fiscal & Cadastro de Fornecedores
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--collab-mostarda)]/20 text-[var(--collab-mostarda)] border border-[var(--collab-mostarda)]/30">
                  NF-e (55) • NFS-e • NFC-e (65)
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Escrituração completa de XMLs (NF-e, NFS-e de Serviços e NFC-e), impostos detalhados (ICMS, ST, FCP, ISS, IPI, PIS, COFINS, INSS, IRRF, CSLL) e cadastro de fornecedores.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={isLoading}
              className="p-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              title="Atualizar dados do banco"
            >
              <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
            </button>

            <button
              type="button"
              onClick={openCreateFornecedor}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[var(--foreground)] text-xs font-semibold cursor-pointer"
            >
              <Building2 size={14} className="text-[var(--collab-mostarda)]" />
              <span>Novo Fornecedor</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("importar")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--collab-mostarda)] hover:bg-[var(--mostarda-300)] text-[#080808] text-xs font-bold shadow-sm cursor-pointer"
            >
              <Upload size={14} />
              <span>Importar XML NF-e</span>
            </button>
          </div>
        </div>

        {/* Sub-abas */}
        <div className="flex items-center gap-2 border-t border-[var(--card-border)] pt-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("notas")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === "notas"
                ? "bg-[var(--collab-mostarda)] text-[#080808] shadow-sm"
                : "bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] hover:border-[var(--muted)]"
            }`}
          >
            <FileText size={15} />
            <span>1. Notas Fiscais (XML)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-extrabold bg-black/10 dark:bg-white/10">
              {notas.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("importar")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === "importar"
                ? "bg-[var(--collab-mostarda)] text-[#080808] shadow-sm"
                : "bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] hover:border-[var(--muted)]"
            }`}
          >
            <Upload size={15} />
            <span>2. Importar XML</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("fornecedores")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === "fornecedores"
                ? "bg-[var(--collab-mostarda)] text-[#080808] shadow-sm"
                : "bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] hover:border-[var(--muted)]"
            }`}
          >
            <Building2 size={15} />
            <span>3. Fornecedores</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-extrabold bg-black/10 dark:bg-white/10">
              {fornecedores.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("tributacao")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === "tributacao"
                ? "bg-[var(--collab-mostarda)] text-[#080808] shadow-sm"
                : "bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] hover:border-[var(--muted)]"
            }`}
          >
            <Percent size={15} />
            <span>4. Tributação por Produto</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-extrabold bg-black/10 dark:bg-white/10">
              {produtos.length}
            </span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* ABA 1: NOTAS FISCAIS IMPORTADAS                                   */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {activeTab === "notas" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Notas Fiscais (XML)</span>
                <FileText size={14} className="text-[var(--collab-mostarda)]" />
              </div>
              <div className="font-heading text-xl font-bold text-[var(--foreground)]">{notas.length}</div>
              <span className="text-[10px] text-[var(--muted)] block">{fiscalKpis.totalItens} item(ns) escriturado(s)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Valor Total NF-es</span>
                <Receipt size={14} className="text-emerald-500" />
              </div>
              <div className="font-heading text-lg font-bold text-emerald-500">{fmtMoney(fiscalKpis.totalValor)}</div>
              <span className="text-[10px] text-[var(--muted)] block">Soma de vNF importado</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>ICMS / ST / FCP / ISS</span>
                <Percent size={14} className="text-sky-500" />
              </div>
              <div className="font-heading text-lg font-bold text-sky-500">{fmtMoney(fiscalKpis.totalIcmsIss)}</div>
              <span className="text-[10px] text-[var(--muted)] block">Tributos estaduais e municipais</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Federais & Retenções</span>
                <ShieldCheck size={14} className="text-[var(--collab-mostarda)]" />
              </div>
              <div className="font-heading text-lg font-bold text-[var(--collab-mostarda)]">
                {fmtMoney(fiscalKpis.totalFederal)}
              </div>
              <span className="text-[10px] text-[var(--muted)] block">IPI, PIS, COFINS, INSS, IRRF, CSLL</span>
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={notaSearch}
                onChange={(e) => setNotaSearch(e.target.value)}
                placeholder="Buscar por Número, Chave, Fornecedor/Prestador, CNPJ, Serviço ou Natureza..."
                className="w-full pl-10 pr-4 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--collab-mostarda)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-0.5 text-[11px] font-semibold">
                {(
                  [
                    ["TODOS", `Todos (${notas.length})`],
                    ["NFE", `NF-e (${fiscalKpis.qtdNfe})`],
                    ["NFSE", `NFS-e (${fiscalKpis.qtdNfse})`],
                    ["NFCE", `NFC-e (${fiscalKpis.qtdNfce})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setNotaTipoFilter(key)}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                      notaTipoFilter === key
                        ? "bg-[var(--collab-mostarda)] text-[#080808] font-bold"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {notaFornecedorFilter && (
                <button
                  type="button"
                  onClick={() => setNotaFornecedorFilter("")}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--collab-mostarda)]/15 text-[var(--collab-mostarda)] text-xs font-bold cursor-pointer"
                >
                  <span>Filtrado por Fornecedor</span>
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--background)] border-b border-[var(--card-border)] text-[var(--muted)] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">NF-e / Série</th>
                    <th className="py-3 px-4">Emissão</th>
                    <th className="py-3 px-4">Fornecedor (Emitente)</th>
                    <th className="py-3 px-4">Natureza / Itens</th>
                    <th className="py-3 px-4 text-right">Valor NF-e</th>
                    <th className="py-3 px-4 text-right">Impostos (ICMS / IPI / PIS-COF)</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border)]">
                  {filteredNotas.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[var(--muted)]">
                        <div className="space-y-2">
                          <p>Nenhuma nota fiscal XML gravada ainda.</p>
                          <button
                            type="button"
                            onClick={() => setActiveTab("importar")}
                            className="inline-flex items-center gap-1.5 text-[var(--collab-mostarda)] font-bold hover:underline cursor-pointer"
                          >
                            <Upload size={14} />
                            <span>Importar primeiro arquivo XML NF-e</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredNotas.map((n) => (
                      <tr key={n.id} className="hover:bg-[var(--secondary)]/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-extrabold border ${
                                n.tipo_documento === "NFSE"
                                  ? "bg-violet-500/15 text-violet-500 border-violet-500/30"
                                  : n.tipo_documento === "NFCE"
                                  ? "bg-sky-500/15 text-sky-500 border-sky-500/30"
                                  : "bg-[var(--collab-mostarda)]/15 text-[var(--collab-mostarda)] border-[var(--collab-mostarda)]/30"
                              }`}
                            >
                              {n.tipo_documento === "NFSE"
                                ? "NFS-e"
                                : n.tipo_documento === "NFCE"
                                ? "NFC-e 65"
                                : "NF-e 55"}
                            </span>
                            <span className="font-mono font-bold text-[var(--foreground)]">
                              Nº {n.numero_nfe}
                            </span>
                            {n.serie && <span className="text-[10px] text-[var(--muted)]">S.{n.serie}</span>}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--muted)] truncate max-w-[180px] mt-0.5" title={n.chave_nfe}>
                            {n.chave_nfe}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[var(--muted)]">
                          {fmtDate(n.data_emissao)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[var(--foreground)] truncate max-w-[230px]">
                            {n.emitente_razao_social || "—"}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--muted)]">
                            {n.emitente_cnpj_cpf || "—"} {n.emitente_uf ? `• ${n.emitente_uf}` : ""}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[11px] text-[var(--foreground)] truncate max-w-[180px]">
                            {n.natureza_operacao || "—"}
                          </div>
                          <span className="inline-block mt-0.5 px-2 py-0.2 rounded bg-[var(--background)] border border-[var(--card-border)] text-[10px] font-mono font-bold">
                            {n.tipo_documento === "NFSE" && n.codigo_servico
                              ? `Serv. ${n.codigo_servico}`
                              : `${n.qtd_itens} item(ns)`}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-500">
                          {fmtMoney(n.v_nf)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[10px] text-[var(--muted)] space-y-0.5">
                          {n.tipo_documento === "NFSE" ? (
                            <>
                              <div>
                                ISS: <strong className="text-violet-500">{fmtMoney(n.v_iss)}</strong>
                                {n.iss_retido && <span className="ml-1 text-amber-500">(Retido)</span>}
                              </div>
                              <div>
                                Ret. Fed.:{" "}
                                <strong>
                                  {fmtMoney((n.v_pis || 0) + (n.v_cofins || 0) + (n.v_inss || 0) + (n.v_irrf || 0) + (n.v_csll || 0))}
                                </strong>
                              </div>
                            </>
                          ) : (
                            <>
                              <div>
                                ICMS: <strong className="text-[var(--foreground)]">{fmtMoney(n.v_icms)}</strong>
                                {n.v_st > 0 && <span className="ml-1 text-amber-500">ST: {fmtMoney(n.v_st)}</span>}
                              </div>
                              <div>
                                IPI: <strong>{fmtMoney(n.v_ipi)}</strong> • PIS/COF:{" "}
                                <strong>{fmtMoney((n.v_pis || 0) + (n.v_cofins || 0))}</strong>
                              </div>
                            </>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenNotaDetail(n.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--collab-mostarda)] hover:bg-[var(--mostarda-300)] text-[#080808] font-bold text-[11px] cursor-pointer"
                            >
                              <Eye size={12} />
                              <span>Detalhes</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNota(n)}
                              className="p-1.5 rounded-lg border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 text-red-500 cursor-pointer"
                              title="Excluir nota fiscal"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* ABA 2: IMPORTAR XML NF-E DIRETO NO MÓDULO FISCAL                  */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {activeTab === "importar" && (
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h2 className="font-heading font-bold text-base text-[var(--foreground)] flex items-center gap-2">
                <Upload size={19} className="text-[var(--collab-mostarda)]" />
                <span>Importação de XML Fiscal (NF-e • NFS-e • NFC-e)</span>
              </h2>
              <p className="text-xs text-[var(--muted)] mt-1">
                Detecção automática dos 3 modelos fiscais — <strong>1. NF-e (Mod. 55)</strong>,{" "}
                <strong>2. NFS-e (Serviços: Nacional ADN, ABRASF e SP)</strong> e <strong>3. NFC-e (Mod. 65)</strong> — gravando Fornecedor/Prestador, Produtos/Serviços no Cadastro Único e todos os Impostos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--collab-mostarda)]/30">
                <div className="font-bold text-[var(--collab-mostarda)]">1. NF-e (Modelo 55)</div>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Mercadorias SEFAZ 3.10/4.00 • ICMS, ST, FCP, IPI, PIS, COFINS, DIFAL, Transporte e Duplicatas.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--background)] border border-violet-500/30">
                <div className="font-bold text-violet-500">2. NFS-e (Serviços)</div>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Padrão Nacional ADN, ABRASF 1.0/2.x e SP • ISS, ISS Retido, INSS, IRRF, CSLL, PIS/COFINS e Discriminação.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--background)] border border-sky-500/30">
                <div className="font-bold text-sky-500">3. NFC-e (Modelo 65)</div>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Nota Fiscal ao Consumidor SEFAZ • Itens, Impostos, Formas de Pagamento, Troco e QR Code.
                </p>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingXml(true);
              }}
              onDragLeave={() => setIsDraggingXml(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingXml(false);
                const f = e.dataTransfer.files?.[0];
                if (f) handleImportXmlFile(f);
              }}
              onClick={() => !isImportingXml && xmlInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
                isDraggingXml
                  ? "border-[var(--collab-mostarda)] bg-[var(--collab-mostarda)]/10"
                  : "border-[var(--card-border)] hover:border-[var(--collab-mostarda)] bg-[var(--background)]"
              }`}
            >
              <input
                ref={xmlInputRef}
                type="file"
                accept=".xml,text/xml,application/xml"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImportXmlFile(f);
                }}
                className="hidden"
              />
              <div className="w-14 h-14 rounded-2xl bg-[var(--collab-mostarda)]/15 text-[var(--collab-mostarda)] mx-auto flex items-center justify-center mb-3">
                {isImportingXml ? <RefreshCw size={28} className="animate-spin" /> : <FileSpreadsheet size={28} />}
              </div>
              <p className="text-sm font-bold text-[var(--foreground)]">
                {isImportingXml
                  ? "Extraindo dados fiscais, impostos, fornecedor e produtos do XML..."
                  : "Arraste o arquivo XML da NF-e aqui ou clique para selecionar"}
              </p>
              <p className="text-xs text-[var(--muted)] mt-1">
                Compatível com XML NF-e 3.10 / 4.00 (ICMS, ICMS-ST, FCP, IPI, PIS, COFINS, II, DIFAL, Transporte, Duplicatas)
              </p>
            </div>

            {lastImportResult?.sucesso && lastImportResult.nota && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-emerald-500 flex items-center gap-2">
                    <Sparkles size={16} />
                    <span>{lastImportResult.mensagem}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenNotaDetail(lastImportResult.nota!.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--collab-mostarda)] text-[#080808] font-bold cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Ver Impostos da NF-e</span>
                    </button>
                    {onNavigateToProducts && (
                      <button
                        type="button"
                        onClick={() => onNavigateToProducts()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-[var(--foreground)] font-bold cursor-pointer"
                      >
                        <Package size={13} />
                        <span>Ver Produtos</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* ABA 3: CADASTRO DE FORNECEDORES (CRUD COMPLETO)                   */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {activeTab === "fornecedores" && (
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={fornSearch}
                onChange={(e) => setFornSearch(e.target.value)}
                placeholder="Buscar fornecedor por Razão Social, Nome Fantasia, CNPJ/CPF, Cidade ou UF..."
                className="w-full pl-10 pr-4 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--collab-mostarda)]"
              />
            </div>

            <button
              type="button"
              onClick={openCreateFornecedor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--collab-mostarda)] hover:bg-[var(--mostarda-300)] text-[#080808] text-xs font-bold shadow-sm cursor-pointer"
            >
              <Plus size={14} />
              <span>Incluir Fornecedor</span>
            </button>
          </div>

          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--background)] border-b border-[var(--card-border)] text-[var(--muted)] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">CNPJ / CPF</th>
                    <th className="py-3 px-4">Razão Social / Fantasia</th>
                    <th className="py-3 px-4">IE / Regime (CRT)</th>
                    <th className="py-3 px-4">Localização</th>
                    <th className="py-3 px-4">Contato</th>
                    <th className="py-3 px-4 text-center">NF-es</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border)]">
                  {filteredFornecedores.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[var(--muted)]">
                        Nenhum fornecedor cadastrado. Importe um XML NF-e ou cadastre manualmente.
                      </td>
                    </tr>
                  ) : (
                    filteredFornecedores.map((f) => {
                      const qtdNotas = notasCountByFornecedor.get(f.id) || 0;
                      return (
                        <tr key={f.id} className="hover:bg-[var(--secondary)]/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-[var(--foreground)] whitespace-nowrap">
                            {f.cnpj_cpf}
                            <span
                              className={`block w-fit mt-1 px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                f.origem === "xml"
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-sky-500/15 text-sky-500"
                              }`}
                            >
                              {f.origem === "xml" ? "Via XML" : "Manual"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[var(--foreground)]">{f.razao_social}</div>
                            {f.nome_fantasia && (
                              <div className="text-[10px] text-[var(--muted)]">{f.nome_fantasia}</div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-[11px] font-mono text-[var(--muted)]">
                            <div>IE: {f.inscricao_estadual || "—"}</div>
                            <div className="text-[10px] truncate max-w-[160px]">
                              {f.crt ? CRT_LABELS[f.crt] || `CRT ${f.crt}` : "—"}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-[var(--muted)]">
                            <div>
                              {f.municipio || "—"} {f.uf ? `/ ${f.uf}` : ""}
                            </div>
                            {f.logradouro && (
                              <div className="text-[10px] truncate max-w-[180px]">
                                {f.logradouro}
                                {f.numero ? `, ${f.numero}` : ""}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-[11px] text-[var(--muted)]">
                            <div>{f.telefone || "—"}</div>
                            {f.email && <div className="text-[10px] truncate max-w-[150px]">{f.email}</div>}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setNotaFornecedorFilter(f.id);
                                setActiveTab("notas");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--card-border)] hover:border-[var(--collab-mostarda)] font-mono font-bold text-xs cursor-pointer"
                              title="Ver notas fiscais deste fornecedor"
                            >
                              {qtdNotas}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditFornecedor(f)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 font-bold text-[11px] cursor-pointer"
                              >
                                <Pencil size={12} />
                                <span>Alterar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteFornecedor(f)}
                                className="p-1.5 rounded-lg border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 text-red-500 cursor-pointer"
                                title="Excluir fornecedor"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* ABA 4: TRIBUTAÇÃO ASSOCIADA POR PRODUTO                           */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {activeTab === "tributacao" && (
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={tribSearch}
                onChange={(e) => setTribSearch(e.target.value)}
                placeholder="Buscar produto por SKU, Descrição, NCM, CFOP ou Fornecedor..."
                className="w-full pl-10 pr-4 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--collab-mostarda)]"
              />
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--background)] border-b border-[var(--card-border)] text-[var(--muted)] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Produto (SKU / Descrição)</th>
                    <th className="py-3 px-4">NCM / CEST</th>
                    <th className="py-3 px-4">CFOP / Un.</th>
                    <th className="py-3 px-4">ICMS (Orig / CST / %)</th>
                    <th className="py-3 px-4">IPI / PIS / COFINS</th>
                    <th className="py-3 px-4">Fornecedor / Últ. Valor</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border)]">
                  {filteredProdutos.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--secondary)]/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[var(--collab-mostarda)]">{p.cod_produto}</span>
                          {(() => {
                            const tp = TIPO_PRODUTO_MAP[normalizeTipoProduto(p.tipo_produto, p.tipo_item === "servico" ? "SE" : "AC")];
                            return (
                              <span
                                className={`px-1.5 py-0.2 rounded border text-[9px] font-mono font-bold ${tp.badgeClass}`}
                                title={tp.label}
                              >
                                {tp.code}
                              </span>
                            );
                          })()}
                        </div>
                        <div className="font-semibold text-[var(--foreground)] max-w-[230px] truncate">{p.descricao}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div className="font-bold text-[var(--foreground)]">{p.ncm || "—"}</div>
                        {p.cest && <div className="text-[10px] text-[var(--muted)]">CEST: {p.cest}</div>}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div>{p.cfop_padrao || "—"}</div>
                        <div className="text-[10px] text-[var(--muted)]">{p.unidade_medida || "UN"}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div>
                          Orig: <strong>{p.origem_mercadoria ?? "—"}</strong> • CST:{" "}
                          <strong>{p.cst_csosn_icms || "—"}</strong>
                        </div>
                        <div className="text-[10px] text-sky-500 font-bold">Alíq: {fmtPct(p.aliq_icms)}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-[var(--muted)] space-y-0.5">
                        <div>
                          IPI: {p.cst_ipi || "—"} ({fmtPct(p.aliq_ipi)})
                        </div>
                        <div>
                          PIS: {p.cst_pis || "—"} ({fmtPct(p.aliq_pis)}) • COF: {p.cst_cofins || "—"} (
                          {fmtPct(p.aliq_cofins)})
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[11px]">
                        <div className="truncate max-w-[170px] text-[var(--foreground)] font-medium">
                          {p.fornecedor_nome || "—"}
                        </div>
                        <div className="font-mono text-[10px] text-emerald-500 font-bold">
                          {p.valor_unitario_ultima_compra !== undefined
                            ? fmtMoney(p.valor_unitario_ultima_compra)
                            : "—"}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openEditProdTax(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 font-bold text-[11px] cursor-pointer"
                        >
                          <Pencil size={12} />
                          <span>Tributação</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MODAL: DETALHES FISCAIS COMPLETOS DA NF-E                         */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {(selectedNotaDetail || isLoadingDetail) && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[var(--card-border)] flex items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="font-heading font-bold text-base text-[var(--foreground)] flex items-center gap-2">
                  <Receipt size={18} className="text-[var(--collab-mostarda)]" />
                  <span>
                    {selectedNotaDetail
                      ? `${TIPO_DOCUMENTO_LABELS[selectedNotaDetail.tipo_documento] || "NF-e"} — Nº ${selectedNotaDetail.numero_nfe}${
                          selectedNotaDetail.serie ? ` (Série ${selectedNotaDetail.serie})` : ""
                        }`
                      : "Carregando dados fiscais..."}
                  </span>
                </h3>
                {selectedNotaDetail && (
                  <p className="text-[11px] font-mono text-[var(--muted)] mt-0.5">
                    Chave: {selectedNotaDetail.chave_nfe}
                    {selectedNotaDetail.protocolo_sefaz ? ` • Prot. SEFAZ: ${selectedNotaDetail.protocolo_sefaz}` : ""}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {selectedNotaDetail?.xml_original && (
                  <button
                    type="button"
                    onClick={() => handleDownloadXmlOriginal(selectedNotaDetail)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Baixar XML</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedNotaDetail(null)}
                  className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {isLoadingDetail || !selectedNotaDetail ? (
              <div className="p-12 text-center text-xs text-[var(--muted)] flex items-center justify-center gap-2">
                <RefreshCw size={16} className="animate-spin text-[var(--collab-mostarda)]" />
                <span>Carregando itens e impostos da NF-e...</span>
              </div>
            ) : (
              <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-xs">
                {/* Emitente / Destinatário / Cabeçalho */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
                    <div className="text-[10px] font-bold uppercase text-[var(--collab-mostarda)]">Emitente (Fornecedor)</div>
                    <div className="font-bold text-[var(--foreground)]">{selectedNotaDetail.emitente_razao_social || "—"}</div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      CNPJ/CPF: {selectedNotaDetail.emitente_cnpj_cpf || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      IE: {selectedNotaDetail.emitente_ie || "—"} • UF: {selectedNotaDetail.emitente_uf || "—"}
                    </div>
                    {selectedNotaDetail.emitente_crt && (
                      <div className="text-[10px] text-[var(--muted)]">
                        {CRT_LABELS[selectedNotaDetail.emitente_crt] || `CRT ${selectedNotaDetail.emitente_crt}`}
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
                    <div className="text-[10px] font-bold uppercase text-sky-500">Destinatário</div>
                    <div className="font-bold text-[var(--foreground)]">{selectedNotaDetail.destinatario_razao_social || "—"}</div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      CNPJ/CPF: {selectedNotaDetail.destinatario_cnpj_cpf || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      IE: {selectedNotaDetail.destinatario_ie || "—"} • {selectedNotaDetail.destinatario_municipio || "—"}/
                      {selectedNotaDetail.destinatario_uf || "—"}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
                    <div className="text-[10px] font-bold uppercase text-emerald-500">Operação & Emissão</div>
                    <div className="font-bold text-[var(--foreground)]">{selectedNotaDetail.natureza_operacao || "—"}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Emissão: <strong>{fmtDate(selectedNotaDetail.data_emissao)}</strong>
                      {selectedNotaDetail.data_saida_entrada && (
                        <> • Saída/Ent.: <strong>{fmtDate(selectedNotaDetail.data_saida_entrada)}</strong></>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Pedido: <strong>{selectedNotaDetail.pedido_compra || "—"}</strong> • Status:{" "}
                      <strong className="uppercase">{selectedNotaDetail.status_sefaz}</strong>
                    </div>
                  </div>
                </div>

                {/* Grade Completa de Totais (ISS/Retenções para NFS-e ou ICMSTot para NF-e/NFC-e) */}
                {selectedNotaDetail.tipo_documento === "NFSE" ? (
                  <div className="space-y-3">
                    <h4 className="font-bold text-violet-500 uppercase tracking-wider text-[11px]">
                      Totais de Serviços, ISS & Retenções Federais (NFS-e)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 font-mono text-[11px]">
                      {[
                        ["Valor Serviços", selectedNotaDetail.v_servicos || selectedNotaDetail.v_nf],
                        ["Deduções / Desc.", (selectedNotaDetail.v_deducoes || 0) + (selectedNotaDetail.v_desc || 0)],
                        ["Base Cálc. ISS", selectedNotaDetail.v_bc_iss || 0],
                        ["Alíquota ISS", `${selectedNotaDetail.aliq_iss || 0}%`],
                        [`Valor ISS ${selectedNotaDetail.iss_retido ? "(Retido)" : ""}`, selectedNotaDetail.v_iss || 0],
                        ["INSS Retido", selectedNotaDetail.v_inss || 0],
                        ["IRRF Retido", selectedNotaDetail.v_irrf || 0],
                        ["CSLL Retida", selectedNotaDetail.v_csll || 0],
                        ["PIS Retido", selectedNotaDetail.v_pis || 0],
                        ["COFINS Retida", selectedNotaDetail.v_cofins || 0],
                        ["Outras Retenções", selectedNotaDetail.v_outras_retencoes || 0],
                        ["Valor Líquido", selectedNotaDetail.v_liquido_nfse || selectedNotaDetail.v_nf],
                      ].map(([label, val], idx) => (
                        <div
                          key={String(label)}
                          className={`p-2.5 rounded-xl border ${
                            idx === 11
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-500"
                              : "bg-[var(--background)] border-[var(--card-border)]"
                          }`}
                        >
                          <span className="block text-[9px] text-[var(--muted)] uppercase">{label}</span>
                          <strong className="text-xs">
                            {typeof val === "string" ? val : fmtMoney(Number(val))}
                          </strong>
                        </div>
                      ))}
                    </div>
                    {selectedNotaDetail.discriminacao_servico && (
                      <div className="p-3.5 rounded-xl bg-violet-500/5 border border-violet-500/25 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-violet-500">
                          Discriminação do Serviço {selectedNotaDetail.codigo_servico ? `• Cód. ${selectedNotaDetail.codigo_servico}` : ""}
                          {selectedNotaDetail.competencia ? ` • Competência ${selectedNotaDetail.competencia}` : ""}
                        </div>
                        <p className="text-[11px] text-[var(--foreground)] whitespace-pre-wrap">
                          {selectedNotaDetail.discriminacao_servico}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h4 className="font-bold text-[var(--foreground)] uppercase tracking-wider text-[11px]">
                      Totais Fiscais & Impostos (ICMSTot)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 font-mono text-[11px]">
                      {[
                        ["Total Produtos", selectedNotaDetail.v_prod],
                        ["Base Cálc. ICMS", selectedNotaDetail.v_bc],
                        ["Valor ICMS", selectedNotaDetail.v_icms],
                        ["Base ICMS-ST", selectedNotaDetail.v_bc_st],
                        ["Valor ICMS-ST", selectedNotaDetail.v_st],
                        ["FCP / FCP-ST", (selectedNotaDetail.v_fcp || 0) + (selectedNotaDetail.v_fcp_st || 0)],
                        ["Valor IPI", selectedNotaDetail.v_ipi],
                        ["Valor PIS", selectedNotaDetail.v_pis],
                        ["Valor COFINS", selectedNotaDetail.v_cofins],
                        ["Frete / Seg.", (selectedNotaDetail.v_frete || 0) + (selectedNotaDetail.v_seg || 0)],
                        selectedNotaDetail.tipo_documento === "NFCE"
                          ? ["Troco (NFC-e)", selectedNotaDetail.v_troco || 0]
                          : ["Desconto / Outros", (selectedNotaDetail.v_outro || 0) - (selectedNotaDetail.v_desc || 0)],
                        ["Total Documento (vNF)", selectedNotaDetail.v_nf],
                      ].map(([label, val], idx) => (
                        <div
                          key={String(label)}
                          className={`p-2.5 rounded-xl border ${
                            idx === 11
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-500"
                              : "bg-[var(--background)] border-[var(--card-border)]"
                          }`}
                        >
                          <span className="block text-[9px] text-[var(--muted)] uppercase">{label}</span>
                          <strong className="text-xs">{fmtMoney(Number(val))}</strong>
                        </div>
                      ))}
                    </div>
                    {selectedNotaDetail.qrcode_url && (
                      <div className="p-2.5 rounded-xl bg-sky-500/5 border border-sky-500/25 text-[10px] font-mono text-sky-500 break-all">
                        <strong>QR Code NFC-e:</strong> {selectedNotaDetail.qrcode_url}
                      </div>
                    )}
                  </div>
                )}

                {/* Transporte e Pagamentos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
                    <div className="font-bold text-[var(--foreground)] flex items-center gap-1.5">
                      <Truck size={14} className="text-[var(--collab-mostarda)]" />
                      <span>Transporte & Volumes</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Modalidade:{" "}
                      <strong>
                        {selectedNotaDetail.mod_frete
                          ? MOD_FRETE_LABELS[selectedNotaDetail.mod_frete] || selectedNotaDetail.mod_frete
                          : "—"}
                      </strong>
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Transportadora: <strong>{selectedNotaDetail.transportadora_nome || "—"}</strong>{" "}
                      {selectedNotaDetail.veiculo_placa ? `• Placa: ${selectedNotaDetail.veiculo_placa}/${selectedNotaDetail.veiculo_uf || ""}` : ""}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] font-mono">
                      Volumes: {selectedNotaDetail.volumes_qtd ?? "—"} ({selectedNotaDetail.volumes_especie || "—"}) • Peso Líq:{" "}
                      {selectedNotaDetail.peso_liquido ?? "—"}kg • Peso Bruto: {selectedNotaDetail.peso_bruto ?? "—"}kg
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
                    <div className="font-bold text-[var(--foreground)] flex items-center gap-1.5">
                      <CreditCard size={14} className="text-[var(--collab-mostarda)]" />
                      <span>Cobrança, Duplicatas & Pagamento</span>
                    </div>
                    {selectedNotaDetail.fatura_numero && (
                      <div className="text-[11px] text-[var(--muted)]">
                        Fatura: <strong>{selectedNotaDetail.fatura_numero}</strong> (Líq:{" "}
                        {fmtMoney(selectedNotaDetail.fatura_valor_liquido)})
                      </div>
                    )}
                    {selectedNotaDetail.pagamentos_json && selectedNotaDetail.pagamentos_json.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedNotaDetail.pagamentos_json.map((pg, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-[var(--card)] border border-[var(--card-border)] font-mono text-[10px]"
                          >
                            {TIPO_PAGAMENTO_LABELS[pg.tPag] || `Pag ${pg.tPag}`}: {fmtMoney(pg.vPag)}
                          </span>
                        ))}
                      </div>
                    )}
                    {selectedNotaDetail.duplicatas_json && selectedNotaDetail.duplicatas_json.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedNotaDetail.duplicatas_json.map((dup, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-500 font-mono text-[10px]"
                          >
                            Dup {dup.nDup} • Venc {dup.dVenc}: {fmtMoney(dup.vDup)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tabela de Itens e Impostos */}
                <div className="space-y-2">
                  <h4 className="font-bold text-[var(--foreground)] uppercase tracking-wider text-[11px]">
                    Itens da NF-e & Tributação Individual ({selectedNotaDetail.itens?.length || 0} item(ns))
                  </h4>
                  <div className="border border-[var(--card-border)] rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-[var(--background)] border-b border-[var(--card-border)] text-[var(--muted)] font-bold uppercase">
                        <tr>
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">Produto / SKU / EAN</th>
                          <th className="py-2.5 px-3">NCM / CEST / CFOP</th>
                          <th className="py-2.5 px-3 text-right">Qtd / Vl.Unit / Total</th>
                          <th className="py-2.5 px-3">ICMS / ST / FCP</th>
                          <th className="py-2.5 px-3">IPI</th>
                          <th className="py-2.5 px-3">PIS / COFINS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--card-border)]">
                        {(selectedNotaDetail.itens || []).map((it) => (
                          <tr key={it.id} className="hover:bg-[var(--secondary)]/40">
                            <td className="py-2.5 px-3 font-mono text-[var(--muted)]">{it.n_item}</td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-[var(--foreground)]">{it.descricao}</div>
                              <div className="font-mono text-[10px] text-[var(--muted)]">
                                SKU: {it.cod_produto} {it.ean ? `• EAN: ${it.ean}` : "• SEM GTIN"}
                                {it.lote ? ` • Lote: ${it.lote}` : ""}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[10px]">
                              <div>NCM: <strong>{it.ncm || "—"}</strong></div>
                              <div>CFOP: <strong>{it.cfop || "—"}</strong> {it.cest ? `• CEST: ${it.cest}` : ""}</div>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[10px]">
                              <div>
                                {it.q_com} {it.u_com || "UN"} × {fmtMoney(it.v_un_com)}
                              </div>
                              <div className="font-bold text-emerald-500 text-[11px]">{fmtMoney(it.v_prod)}</div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[10px]">
                              <div>
                                Orig {it.icms_orig ?? "—"} / CST <strong>{it.icms_cst_csosn || "—"}</strong> ({fmtPct(it.icms_p_icms)})
                              </div>
                              <div>
                                BC: {fmtMoney(it.icms_v_bc)} • Vl: <strong>{fmtMoney(it.icms_v_icms)}</strong>
                              </div>
                              {it.icms_v_icms_st > 0 && (
                                <div className="text-amber-500">ST: {fmtMoney(it.icms_v_icms_st)}</div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[10px]">
                              <div>CST {it.ipi_cst || "—"} ({fmtPct(it.ipi_p_ipi)})</div>
                              <div>{fmtMoney(it.ipi_v_ipi)}</div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[10px]">
                              <div>
                                PIS {it.pis_cst || "—"} ({fmtPct(it.pis_p_pis)}): {fmtMoney(it.pis_v_pis)}
                              </div>
                              <div>
                                COF {it.cofins_cst || "—"} ({fmtPct(it.cofins_p_cofins)}): {fmtMoney(it.cofins_v_cofins)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {(selectedNotaDetail.info_complementar || selectedNotaDetail.info_fisco) && (
                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1 text-[11px]">
                    <div className="font-bold text-[var(--foreground)]">Informações Adicionais / Fisco</div>
                    {selectedNotaDetail.info_complementar && (
                      <p className="text-[var(--muted)] whitespace-pre-wrap">{selectedNotaDetail.info_complementar}</p>
                    )}
                    {selectedNotaDetail.info_fisco && (
                      <p className="text-amber-500 whitespace-pre-wrap">{selectedNotaDetail.info_fisco}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MODAL: CADASTRAR / ALTERAR FORNECEDOR                             */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {showFornModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-[var(--collab-mostarda)]" />
                <h3 className="font-heading font-bold text-sm text-[var(--foreground)]">
                  {editingForn ? "Alterar Fornecedor" : "Cadastrar Novo Fornecedor"}
                </h3>
              </div>
              <button type="button" onClick={() => setShowFornModal(false)} className="cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {fornFormError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 font-medium">
                {fornFormError}
              </div>
            )}

            <form onSubmit={handleSaveFornecedor} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">CNPJ / CPF *</label>
                  <input
                    type="text"
                    required
                    value={fornForm.cnpj_cpf || ""}
                    onChange={(e) => setFornForm({ ...fornForm, cnpj_cpf: e.target.value })}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold block">Razão Social *</label>
                  <input
                    type="text"
                    required
                    value={fornForm.razao_social || ""}
                    onChange={(e) => setFornForm({ ...fornForm, razao_social: e.target.value.toUpperCase() })}
                    placeholder="RAZÃO SOCIAL DO FORNECEDOR LTDA"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Nome Fantasia</label>
                  <input
                    type="text"
                    value={fornForm.nome_fantasia || ""}
                    onChange={(e) => setFornForm({ ...fornForm, nome_fantasia: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Inscrição Estadual (IE)</label>
                  <input
                    type="text"
                    value={fornForm.inscricao_estadual || ""}
                    onChange={(e) => setFornForm({ ...fornForm, inscricao_estadual: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Regime Tributário (CRT)</label>
                  <select
                    value={fornForm.crt || ""}
                    onChange={(e) => setFornForm({ ...fornForm, crt: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  >
                    <option value="">Não informado</option>
                    <option value="1">1 — Simples Nacional</option>
                    <option value="2">2 — Simples Excesso Sublimite</option>
                    <option value="3">3 — Regime Normal</option>
                    <option value="4">4 — MEI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold block">Logradouro</label>
                  <input
                    type="text"
                    value={fornForm.logradouro || ""}
                    onChange={(e) => setFornForm({ ...fornForm, logradouro: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Número</label>
                  <input
                    type="text"
                    value={fornForm.numero || ""}
                    onChange={(e) => setFornForm({ ...fornForm, numero: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">CEP</label>
                  <input
                    type="text"
                    value={fornForm.cep || ""}
                    onChange={(e) => setFornForm({ ...fornForm, cep: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Bairro</label>
                  <input
                    type="text"
                    value={fornForm.bairro || ""}
                    onChange={(e) => setFornForm({ ...fornForm, bairro: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold block">Município</label>
                  <input
                    type="text"
                    value={fornForm.municipio || ""}
                    onChange={(e) => setFornForm({ ...fornForm, municipio: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">UF</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={fornForm.uf || ""}
                    onChange={(e) => setFornForm({ ...fornForm, uf: e.target.value.toUpperCase() })}
                    placeholder="SP"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Telefone</label>
                  <input
                    type="text"
                    value={fornForm.telefone || ""}
                    onChange={(e) => setFornForm({ ...fornForm, telefone: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">E-mail</label>
                  <input
                    type="email"
                    value={fornForm.email || ""}
                    onChange={(e) => setFornForm({ ...fornForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Pessoa de Contato</label>
                  <input
                    type="text"
                    value={fornForm.contato || ""}
                    onChange={(e) => setFornForm({ ...fornForm, contato: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setShowFornModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingForn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--collab-mostarda)] hover:bg-[var(--mostarda-300)] text-[#080808] font-bold cursor-pointer disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{isSavingForn ? "Salvando..." : editingForn ? "Salvar Alterações" : "Cadastrar Fornecedor"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MODAL: EDITAR TRIBUTAÇÃO DO PRODUTO                               */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {editingProdTax && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--foreground)]">
                  Tributação do Produto — {editingProdTax.cod_produto}
                </h3>
                <p className="text-[11px] text-[var(--muted)] truncate max-w-[380px]">{editingProdTax.descricao}</p>
              </div>
              <button type="button" onClick={() => setEditingProdTax(null)} className="cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProdTax} className="space-y-3">
              <div className="space-y-1">
                <label className="font-bold block">Tipo de Produto</label>
                <select
                  value={taxForm.tipo_produto || "AC"}
                  onChange={(e) => setTaxForm({ ...taxForm, tipo_produto: e.target.value as TipoProduto })}
                  className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-bold cursor-pointer"
                >
                  {TIPO_PRODUTO_LIST.map((tp) => (
                    <option key={tp.code} value={tp.code}>
                      {tp.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">NCM</label>
                  <input
                    type="text"
                    value={taxForm.ncm || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, ncm: e.target.value })}
                    placeholder="34022000"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">CEST</label>
                  <input
                    type="text"
                    value={taxForm.cest || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cest: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">CFOP Padrão</label>
                  <input
                    type="text"
                    value={taxForm.cfop_padrao || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cfop_padrao: e.target.value })}
                    placeholder="5102"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold block">Origem da Mercadoria</label>
                  <select
                    value={taxForm.origem_mercadoria || "0"}
                    onChange={(e) => setTaxForm({ ...taxForm, origem_mercadoria: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl"
                  >
                    {Object.entries(ORIGEM_MERCADORIA_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">Unidade Comercial</label>
                  <input
                    type="text"
                    value={taxForm.unidade_medida || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, unidade_medida: e.target.value.toUpperCase() })}
                    placeholder="UN"
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="space-y-1">
                  <label className="font-bold block">ICMS CST</label>
                  <input
                    type="text"
                    value={taxForm.cst_csosn_icms || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cst_csosn_icms: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">ICMS %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxForm.aliq_icms ?? 0}
                    onChange={(e) => setTaxForm({ ...taxForm, aliq_icms: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">IPI CST</label>
                  <input
                    type="text"
                    value={taxForm.cst_ipi || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cst_ipi: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">IPI %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxForm.aliq_ipi ?? 0}
                    onChange={(e) => setTaxForm({ ...taxForm, aliq_ipi: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="space-y-1">
                  <label className="font-bold block">PIS CST</label>
                  <input
                    type="text"
                    value={taxForm.cst_pis || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cst_pis: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">PIS %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxForm.aliq_pis ?? 0}
                    onChange={(e) => setTaxForm({ ...taxForm, aliq_pis: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">COFINS CST</label>
                  <input
                    type="text"
                    value={taxForm.cst_cofins || ""}
                    onChange={(e) => setTaxForm({ ...taxForm, cst_cofins: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold block">COFINS %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxForm.aliq_cofins ?? 0}
                    onChange={(e) => setTaxForm({ ...taxForm, aliq_cofins: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setEditingProdTax(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingTax}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--collab-mostarda)] hover:bg-[var(--mostarda-300)] text-[#080808] font-bold cursor-pointer disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{isSavingTax ? "Salvando..." : "Salvar Tributação"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
