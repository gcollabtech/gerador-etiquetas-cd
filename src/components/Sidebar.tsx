"use client";

import { useState } from "react";
import { MainPortalModule, PortalUser } from "@/lib/authTypes";
import { hasPermission } from "@/lib/authService";
import {
  Boxes,
  Truck,
  Barcode,
  Users,
  Settings,
  Sliders,
  Calculator,
  Eye,
  Grid3X3,
  Printer,
  History,
  CheckCircle2,
  LayoutDashboard,
  Sun,
  Moon,
  ChevronRight,
  ChevronDown,
  X,
  LogOut,
  ShieldCheck,
  Clock,
  UserCheck,
  FileText,
  Calendar,
  Tag,
  Lock,
  PackageCheck,
  RefreshCw,
  Package,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  Database,
  PlusCircle,
  FileUp,
  Receipt,
  Building2,
  Percent,
  Upload,
} from "lucide-react";
import type { ProductSubTab } from "@/components/ProductBarcodeView";
import type { FiscalSubTab } from "@/components/FiscalPortalView";

export type { ProductSubTab, FiscalSubTab };

export type PortalTopic =
  | "config"
  | "summary"
  | "preview"
  | "labels"
  | "print"
  | "history"
  | "tests"
  | "all";

export type WmsSubTab =
  | "janelas"
  | "portaria"
  | "recebimento"
  | "armazenagem"
  | "reabastecimento"
  | "picking"
  | "conferencia"
  | "expedicao"
  | "inventario"
  | "qualidade"
  | "agendamentos"
  | "indicadores";

export interface WmsSubItem {
  id: WmsSubTab;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
}

export interface WmsModuleItem {
  id: "agendamento" | "recebimento" | "armazenagem" | "reabastecimento" | "picking" | "conferencia" | "expedicao" | "inventario" | "qualidade";
  subTabTarget: WmsSubTab;
  num: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge: string;
  subItems?: Array<{
    id: WmsSubTab;
    title: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    badge?: string;
  }>;
}

export interface MainMenuItem {
  id: MainPortalModule;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
  badgeColor?: string;
}

export interface SubTopicItem {
  id: PortalTopic;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

export interface ProductSubItem {
  id: ProductSubTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

export interface FiscalSubItem {
  id: FiscalSubTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

interface SidebarProps {
  activeModule: MainPortalModule;
  onSelectModule: (mod: MainPortalModule) => void;
  activeTopic: PortalTopic;
  onSelectTopic: (topic: PortalTopic) => void;
  activeWmsTab?: WmsSubTab;
  onSelectWmsTab?: (tab: WmsSubTab) => void;
  activeProductTab?: ProductSubTab;
  onSelectProductTab?: (tab: ProductSubTab) => void;
  totalProducts?: number;
  activeFiscalTab?: FiscalSubTab;
  onSelectFiscalTab?: (tab: FiscalSubTab) => void;
  totalFiscalNotas?: number;
  totalFornecedores?: number;
  currentUser: PortalUser;
  onLogout: () => void;
  totalGenerated: number;
  selectedCount: number;
  isMobileOpen: boolean;
  onToggleMobile: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  larguraCm?: number | "";
  alturaCm?: number | "";
}

export function Sidebar({
  activeModule,
  onSelectModule,
  activeTopic,
  onSelectTopic,
  activeWmsTab = "janelas",
  onSelectWmsTab,
  activeProductTab = "catalogo",
  onSelectProductTab,
  totalProducts,
  activeFiscalTab = "notas",
  onSelectFiscalTab,
  totalFiscalNotas,
  totalFornecedores,
  currentUser,
  onLogout,
  totalGenerated,
  selectedCount,
  isMobileOpen,
  onToggleMobile,
  theme,
  onToggleTheme,
  larguraCm = 10,
  alturaCm = 5,
}: SidebarProps) {
  const [etiquetasMenuExpanded, setEtiquetasMenuExpanded] = useState(true);
  const [wmsMenuExpanded, setWmsMenuExpanded] = useState(true);
  const [produtosMenuExpanded, setProdutosMenuExpanded] = useState(true);
  const [fiscalMenuExpanded, setFiscalMenuExpanded] = useState(true);

  const wCm = Number(larguraCm) > 0 ? Number(larguraCm) : 10;
  const hCm = Number(alturaCm) > 0 ? Number(alturaCm) : 5;

  const mainMenuItems: MainMenuItem[] = [
    {
      id: "dashboard",
      title: "1. Indicadores & Relatórios",
      subtitle: "Dashboard gerencial, KPIs e relatórios",
      icon: LayoutDashboard,
      badge: "Tempo Real",
    },
    {
      id: "wms",
      title: "WMS — Gestão de CD",
      subtitle: "Recebimento, Estoque e Reposição",
      icon: Boxes,
      badge: "9 Módulos",
    },
    {
      id: "rastreamento",
      title: "2. Rastreamento",
      subtitle: "Torre de controle & frotas",
      icon: Truck,
      badge: "Em Breve",
    },
    {
      id: "etiquetas",
      title: "3. Gerador de etiquetas CD",
      subtitle: "Endereçamento Code 128",
      icon: Barcode,
      badge: totalGenerated > 0 ? `${totalGenerated} un` : undefined,
    },
    {
      id: "etiquetas_produto",
      title: "4. Produtos (Cadastro Único)",
      subtitle: "Catálogo, inclusão, Excel & etiquetas",
      icon: Package,
      badge: totalProducts !== undefined ? `${totalProducts} SKUs` : "Central",
    },
    {
      id: "fiscal",
      title: "5. Fiscal & Fornecedores",
      subtitle: "XML NF-e, impostos & fornecedores",
      icon: Receipt,
      badge: totalFiscalNotas !== undefined ? `${totalFiscalNotas} NF-es` : "XML",
    },
    {
      id: "usuarios",
      title: "6. Usuários",
      subtitle: "Cadastros & permissões",
      icon: Users,
    },
    {
      id: "configuracoes",
      title: "7. Configurações Gerais",
      subtitle: "Parâmetros do portal",
      icon: Settings,
    },
  ];

  const productSubItems: ProductSubItem[] = [
    {
      id: "catalogo",
      title: "1. Catálogo de Produtos",
      subtitle: "Consultar, alterar e excluir",
      icon: Database,
      badge: totalProducts !== undefined ? totalProducts : "Único",
    },
    {
      id: "novo",
      title: "2. Cadastrar Novo Produto",
      subtitle: "Inclusão rápida com EAN/Barra",
      icon: PlusCircle,
      badge: "Novo",
    },
    {
      id: "importar",
      title: "3. Importar Planilha Excel",
      subtitle: "Carga em massa (.xlsx / .csv)",
      icon: FileUp,
      badge: "Excel",
    },
    {
      id: "impressao",
      title: "4. Etiquetas de Produto",
      subtitle: "Impressão EAN-13 / Code 128",
      icon: Printer,
      badge: "EAN-13",
    },
  ];

  const fiscalSubItems: FiscalSubItem[] = [
    {
      id: "notas",
      title: "1. Notas Fiscais (XML)",
      subtitle: "Escrituração e impostos completos",
      icon: FileText,
      badge: totalFiscalNotas !== undefined ? totalFiscalNotas : "NF-e",
    },
    {
      id: "importar",
      title: "2. Importar XML NF-e",
      subtitle: "Gravar NF-e, fornecedor e itens",
      icon: Upload,
      badge: "XML",
    },
    {
      id: "fornecedores",
      title: "3. Fornecedores",
      subtitle: "Cadastro dos emitentes dos XMLs",
      icon: Building2,
      badge: totalFornecedores !== undefined ? totalFornecedores : "CNPJ",
    },
    {
      id: "tributacao",
      title: "4. Tributação por Produto",
      subtitle: "NCM, CEST, CFOP, ICMS/IPI/PIS",
      icon: Percent,
      badge: "Impostos",
    },
  ];

  const subTopicItems: SubTopicItem[] = [
    { id: "config", title: "1. Parâmetros & Configuração", icon: Sliders },
    { id: "summary", title: "2. Resumo & Cálculo", icon: Calculator, badge: totalGenerated > 0 ? totalGenerated : undefined },
    { id: "preview", title: `3. Prévia (${wCm}×${hCm}cm)`, icon: Eye },
    { id: "labels", title: "4. Grade de Etiquetas", icon: Grid3X3, badge: selectedCount > 0 ? `${selectedCount}/${totalGenerated}` : undefined },
    { id: "print", title: "5. Central de Impressão & PDF", icon: Printer },
    { id: "history", title: "6. Histórico de Gerações", icon: History },
    { id: "tests", title: "7. Critérios de Aceite", icon: CheckCircle2 },
    { id: "all", title: "Visão Completa", icon: LayoutDashboard },
  ];

  const wmsModules: WmsModuleItem[] = [
    {
      id: "agendamento",
      subTabTarget: "janelas",
      num: "01",
      title: "1. Agendamento de Entregas",
      subtitle: "Janelas 2h, portaria e recepção",
      icon: Clock,
      badge: "Módulo 01",
      subItems: [
        { id: "janelas", title: "Janelas (2h em 2h)", icon: Clock, badge: "Capacidade" },
        { id: "portaria", title: "Portaria & Check-in", icon: UserCheck, badge: "Chegadas" },
        { id: "agendamentos", title: "Lista Geral de Entregas", icon: FileText },
        { id: "indicadores", title: "Indicadores & Ocupação", icon: LayoutDashboard },
      ],
    },
    {
      id: "recebimento",
      subTabTarget: "recebimento",
      num: "02",
      title: "2. Recebimento de Mercadorias",
      subtitle: "DANFE, física e quarentena",
      icon: PackageCheck,
      badge: "Módulo 02",
    },
    {
      id: "armazenagem",
      subTabTarget: "armazenagem",
      num: "03",
      title: "3. Armazenagem e Endereçamento",
      subtitle: "Mapa visual, sugestão IA e FIFO/FEFO",
      icon: Boxes,
      badge: "Módulo 03",
    },
    {
      id: "reabastecimento",
      subTabTarget: "reabastecimento",
      num: "04",
      title: "4. Reabastecimento",
      subtitle: "Picking, flow rack e coletor RF",
      icon: RefreshCw,
      badge: "Módulo 04",
    },
    {
      id: "picking",
      subTabTarget: "picking",
      num: "05",
      title: "5. Picking / Separação",
      subtitle: "Pedidos, ondas, cubagem e coletor",
      icon: Package,
      badge: "Módulo 05",
    },
    {
      id: "conferencia",
      subTabTarget: "conferencia",
      num: "06",
      title: "6. Conferência",
      subtitle: "Cega/dirigida, volumes e romaneio",
      icon: ClipboardCheck,
      badge: "Módulo 06",
    },
    {
      id: "expedicao",
      subTabTarget: "expedicao",
      num: "07",
      title: "7. Expedição",
      subtitle: "Cargas, docas, coletor e romaneio digital",
      icon: Truck,
      badge: "Módulo 07",
    },
    {
      id: "inventario",
      subTabTarget: "inventario",
      num: "08",
      title: "8. Inventário",
      subtitle: "Geral, rotativo, cego e ajustes ERP",
      icon: ClipboardList,
      badge: "Módulo 08",
    },
    {
      id: "qualidade",
      subTabTarget: "qualidade",
      num: "09",
      title: "9. Controle de Qualidade",
      subtitle: "Inspeções, RNC, laudos e bloqueios",
      icon: ShieldCheck,
      badge: "Módulo 09",
    },
  ];

  const initials = currentUser.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={onToggleMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 sm:w-80 bg-[var(--card)] border-r border-[var(--card-border)] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Header: Collab Log Logo on top-left */}
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--card)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-lg p-1.5 shadow-sm border border-gray-200 inline-block shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-cl-icone.png"
                alt="Collab Log"
                className="h-9 w-auto object-contain block"
              />
            </div>
            <div className="min-w-0">
              <span className="font-heading font-black text-sm tracking-tight text-[var(--foreground)] block truncate">
                Collab Log
              </span>
              <span className="text-[10px] text-[var(--muted)] font-medium block truncate">
                Portal Logístico
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMobile}
            className="lg:hidden p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-3 py-1 flex items-center justify-between">
            <span>Menu Principal</span>
            <span className="text-[9px] font-mono font-normal">CD-01</span>
          </div>

          {mainMenuItems.map((item) => {
            const Icon = item.icon;
            const isMainActive = activeModule === item.id;
            const isEtiquetas = item.id === "etiquetas";
            const isWms = item.id === "wms";
            const isProdutos = item.id === "etiquetas_produto";
            const isFiscal = item.id === "fiscal";
            const hasAccess = hasPermission(currentUser, item.id);

            return (
              <div key={item.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectModule(item.id);
                    if (isEtiquetas) {
                      setEtiquetasMenuExpanded(true);
                    }
                    if (isWms) {
                      setWmsMenuExpanded(true);
                    }
                    if (isProdutos) {
                      setProdutosMenuExpanded(true);
                    }
                    if (isFiscal) {
                      setFiscalMenuExpanded(true);
                    }
                    if (isMobileOpen && !isEtiquetas && !isWms && !isProdutos && !isFiscal) {
                      onToggleMobile();
                    }
                  }}
                  className={`w-full text-left rounded-xl p-2.5 transition-all flex items-center justify-between group cursor-pointer ${
                    isMainActive
                      ? "bg-[#FF6400] text-white font-bold shadow-sm shadow-orange-500/20"
                      : "text-[var(--foreground)] hover:bg-[var(--secondary)]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isMainActive
                          ? "bg-white/20 text-white"
                          : "bg-[var(--card)] border border-[var(--card-border)] text-[#FF6400] group-hover:border-[#FF6400]"
                      }`}
                    >
                      <Icon size={16} />
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`text-xs truncate ${
                          isMainActive ? "text-white font-bold" : "text-[var(--foreground)] font-semibold"
                        }`}
                      >
                        {item.title}
                      </div>
                      <div
                        className={`text-[10px] truncate ${
                          isMainActive ? "text-white/85" : "text-[var(--muted)]"
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pl-1">
                    {!hasAccess && (
                      <span
                        className={`p-1 rounded ${
                          isMainActive ? "text-white/80" : "text-[var(--muted)]"
                        }`}
                        title="Acesso não concedido nas permissões de usuário"
                      >
                        <Lock size={12} />
                      </span>
                    )}

                    {item.badge && (
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isMainActive
                            ? "bg-black/30 text-white"
                            : "bg-[var(--secondary)] text-[var(--collab-mostarda)] border border-[var(--card-border)]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {isEtiquetas ? (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEtiquetasMenuExpanded(!etiquetasMenuExpanded);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setEtiquetasMenuExpanded(!etiquetasMenuExpanded);
                          }
                        }}
                        className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        title="Expandir/recolher subtópicos de etiquetas"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            isMainActive ? "text-white" : "text-[var(--muted)]"
                          } ${etiquetasMenuExpanded ? "" : "-rotate-90"}`}
                        />
                      </span>
                    ) : isWms ? (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setWmsMenuExpanded(!wmsMenuExpanded);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setWmsMenuExpanded(!wmsMenuExpanded);
                          }
                        }}
                        className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        title="Expandir/recolher submenus do WMS"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            isMainActive ? "text-white" : "text-[var(--muted)]"
                          } ${wmsMenuExpanded ? "" : "-rotate-90"}`}
                        />
                      </span>
                    ) : isProdutos ? (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setProdutosMenuExpanded(!produtosMenuExpanded);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setProdutosMenuExpanded(!produtosMenuExpanded);
                          }
                        }}
                        className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        title="Expandir/recolher submenus de Produtos"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            isMainActive ? "text-white" : "text-[var(--muted)]"
                          } ${produtosMenuExpanded ? "" : "-rotate-90"}`}
                        />
                      </span>
                    ) : isFiscal ? (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setFiscalMenuExpanded(!fiscalMenuExpanded);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setFiscalMenuExpanded(!fiscalMenuExpanded);
                          }
                        }}
                        className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        title="Expandir/recolher submenus do Módulo Fiscal"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            isMainActive ? "text-white" : "text-[var(--muted)]"
                          } ${fiscalMenuExpanded ? "" : "-rotate-90"}`}
                        />
                      </span>
                    ) : (
                      <ChevronRight
                        size={14}
                        className={`transition-transform ${
                          isMainActive
                            ? "text-white translate-x-0.5"
                            : "text-[var(--muted)] opacity-40 group-hover:opacity-100"
                        }`}
                      />
                    )}
                  </div>
                </button>

                {/* Submenu for "WMS" — 9 Módulos Operacionais */}
                {isWms && isMainActive && wmsMenuExpanded && (
                  <div className="pl-2 pr-1 py-1 space-y-1.5 border-l-2 border-[var(--collab-mostarda)]/50 ml-5 my-1.5 animate-fadeIn">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 py-0.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Boxes size={11} className="text-[var(--collab-mostarda)]" />
                        <span>Módulos do WMS</span>
                      </span>
                      <span className="text-[9px] font-mono text-[var(--collab-mostarda)] font-semibold">9 Módulos</span>
                    </div>

                    {wmsModules.map((wm) => {
                      const WmIcon = wm.icon;
                      const isModuleActive =
                        wm.id === "agendamento"
                          ? activeWmsTab === "janelas" ||
                            activeWmsTab === "portaria" ||
                            activeWmsTab === "agendamentos" ||
                            activeWmsTab === "indicadores"
                          : activeWmsTab === wm.id;

                      return (
                        <div key={wm.id} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectWmsTab?.(wm.subTabTarget);
                              if (isMobileOpen && !wm.subItems) onToggleMobile();
                            }}
                            className={`w-full text-left rounded-lg p-2 text-xs transition-all flex items-center justify-between group cursor-pointer ${
                              isModuleActive
                                ? "bg-[var(--collab-mostarda)]/15 text-[var(--foreground)] border border-[var(--collab-mostarda)]/40 font-semibold"
                                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                                  isModuleActive
                                    ? "bg-[var(--collab-mostarda)] text-black"
                                    : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--collab-mostarda)]"
                                }`}
                              >
                                <WmIcon size={12} />
                              </div>
                              <div className="min-w-0">
                                <div className={`text-xs truncate ${isModuleActive ? "font-bold text-[var(--foreground)]" : "font-medium"}`}>
                                  {wm.title}
                                </div>
                                <div className="text-[10px] text-[var(--muted)] truncate">
                                  {wm.subtitle}
                                </div>
                              </div>
                            </div>

                            <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold shrink-0 ml-1 ${
                              isModuleActive
                                ? "bg-[var(--collab-mostarda)] text-black"
                                : "bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)]"
                            }`}>
                              {wm.badge}
                            </span>
                          </button>

                          {/* Sub-itens específicos do Módulo 01 (Agendamento) quando ativo */}
                          {wm.subItems && isModuleActive && (
                            <div className="pl-3 pr-1 py-0.5 space-y-0.5 border-l border-[var(--card-border)] ml-3 my-0.5 animate-fadeIn">
                              {wm.subItems.map((sub) => {
                                const SubIcon = sub.icon;
                                const isSubActive = activeWmsTab === sub.id;

                                return (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() => {
                                      onSelectWmsTab?.(sub.id);
                                      if (isMobileOpen) onToggleMobile();
                                    }}
                                    className={`w-full text-left rounded-md px-2 py-1 text-[11px] transition-all flex items-center justify-between cursor-pointer ${
                                      isSubActive
                                        ? "bg-[var(--collab-mostarda)]/20 text-[var(--collab-mostarda)] font-bold"
                                        : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 truncate">
                                      <SubIcon size={11} className={isSubActive ? "text-[var(--collab-mostarda)]" : "opacity-60"} />
                                      <span className="truncate">{sub.title}</span>
                                    </div>

                                    {sub.badge && (
                                      <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)]">
                                        {sub.badge}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Submenu for "4. Produtos (Cadastro Único)" */}
                {isProdutos && produtosMenuExpanded && (
                  <div className="pl-2 pr-1 py-1 space-y-1 border-l-2 border-[var(--collab-mostarda)]/50 ml-5 my-1.5 animate-fadeIn">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 py-0.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Package size={11} className="text-[var(--collab-mostarda)]" />
                        <span>Gestão de Produtos</span>
                      </span>
                      <span className="text-[9px] font-mono text-[var(--collab-mostarda)] font-semibold">
                        Cadastro Único
                      </span>
                    </div>

                    {productSubItems.map((psub) => {
                      const PSubIcon = psub.icon;
                      const isPSubActive = isMainActive && activeProductTab === psub.id;

                      return (
                        <button
                          key={psub.id}
                          type="button"
                          onClick={() => {
                            onSelectModule("etiquetas_produto");
                            onSelectProductTab?.(psub.id);
                            if (isMobileOpen) onToggleMobile();
                          }}
                          className={`w-full text-left rounded-lg p-2 text-xs transition-all flex items-center justify-between group cursor-pointer ${
                            isPSubActive
                              ? "bg-[var(--collab-mostarda)]/15 text-[var(--foreground)] border border-[var(--collab-mostarda)]/40 font-semibold"
                              : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                                isPSubActive
                                  ? "bg-[var(--collab-mostarda)] text-black"
                                  : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--collab-mostarda)]"
                              }`}
                            >
                              <PSubIcon size={12} />
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`text-xs truncate ${
                                  isPSubActive ? "font-bold text-[var(--foreground)]" : "font-medium"
                                }`}
                              >
                                {psub.title}
                              </div>
                              <div className="text-[10px] text-[var(--muted)] truncate">
                                {psub.subtitle}
                              </div>
                            </div>
                          </div>

                          {psub.badge !== undefined && (
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold shrink-0 ml-1 ${
                                isPSubActive
                                  ? "bg-[var(--collab-mostarda)] text-black"
                                  : "bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)]"
                              }`}
                            >
                              {psub.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Submenu for "5. Fiscal & Fornecedores" */}
                {isFiscal && fiscalMenuExpanded && (
                  <div className="pl-2 pr-1 py-1 space-y-1 border-l-2 border-[var(--collab-mostarda)]/50 ml-5 my-1.5 animate-fadeIn">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 py-0.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Receipt size={11} className="text-[var(--collab-mostarda)]" />
                        <span>Módulo Fiscal</span>
                      </span>
                      <span className="text-[9px] font-mono text-[var(--collab-mostarda)] font-semibold">
                        NF-e & Impostos
                      </span>
                    </div>

                    {fiscalSubItems.map((fsub) => {
                      const FSubIcon = fsub.icon;
                      const isFSubActive = isMainActive && activeFiscalTab === fsub.id;

                      return (
                        <button
                          key={fsub.id}
                          type="button"
                          onClick={() => {
                            onSelectModule("fiscal");
                            onSelectFiscalTab?.(fsub.id);
                            if (isMobileOpen) onToggleMobile();
                          }}
                          className={`w-full text-left rounded-lg p-2 text-xs transition-all flex items-center justify-between group cursor-pointer ${
                            isFSubActive
                              ? "bg-[var(--collab-mostarda)]/15 text-[var(--foreground)] border border-[var(--collab-mostarda)]/40 font-semibold"
                              : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                                isFSubActive
                                  ? "bg-[var(--collab-mostarda)] text-black"
                                  : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--collab-mostarda)]"
                              }`}
                            >
                              <FSubIcon size={12} />
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`text-xs truncate ${
                                  isFSubActive ? "font-bold text-[var(--foreground)]" : "font-medium"
                                }`}
                              >
                                {fsub.title}
                              </div>
                              <div className="text-[10px] text-[var(--muted)] truncate">
                                {fsub.subtitle}
                              </div>
                            </div>
                          </div>

                          {fsub.badge !== undefined && (
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold shrink-0 ml-1 ${
                                isFSubActive
                                  ? "bg-[var(--collab-mostarda)] text-black"
                                  : "bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)]"
                              }`}
                            >
                              {fsub.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Subtopics for "Gerador de etiquetas CD" */}
                {isEtiquetas && isMainActive && etiquetasMenuExpanded && (
                  <div className="pl-3 pr-1 py-1 space-y-0.5 border-l-2 border-[var(--collab-mostarda)]/50 ml-5 my-1 animate-fadeIn">
                    {subTopicItems.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSubActive = activeTopic === sub.id;

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectTopic(sub.id);
                            if (isMobileOpen) onToggleMobile();
                          }}
                          className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs transition-all flex items-center justify-between cursor-pointer ${
                            isSubActive
                              ? "bg-[var(--collab-mostarda)]/15 text-[var(--collab-mostarda)] font-bold border border-[var(--collab-mostarda)]/30"
                              : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <SubIcon size={13} className={isSubActive ? "text-[var(--collab-mostarda)]" : "opacity-60"} />
                            <span className="truncate">{sub.title}</span>
                          </div>

                          {sub.badge !== undefined && (
                            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-[var(--card)] text-[var(--foreground)] border border-[var(--card-border)]">
                              {sub.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Card & Logout Footer */}
        <div className="p-3 border-t border-[var(--card-border)] bg-[var(--secondary)]/60 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[var(--collab-mostarda)] text-black font-bold flex items-center justify-center text-xs shrink-0 shadow-sm">
                {initials}
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs text-[var(--foreground)] block truncate">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-[var(--muted)] block truncate -mt-0.5">
                  {currentUser.cargo}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
              title="Encerrar sessão (Logout)"
            >
              <LogOut size={16} />
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--card-border)] flex items-center justify-between text-[11px] text-[var(--muted)]">
            <a
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--collab-mostarda)] hover:underline font-bold transition-all"
              title="Abrir Documentação Swagger UI / OpenAPI 3.0"
            >
              <span>Swagger APIs (47)</span>
              <ExternalLink size={10} />
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--card)] border border-[var(--card-border)] hover:border-[var(--collab-mostarda)] text-[var(--foreground)] transition-all cursor-pointer text-[10px] font-medium"
            >
              {theme === "dark" ? <Sun size={12} className="text-amber-400" /> : <Moon size={12} className="text-slate-600" />}
              <span>{theme === "dark" ? "Claro" : "Escuro"}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
