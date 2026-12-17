import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  CircleHelp,
  Menu,
  PanelLeft,
  Search,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/catalogSeed';
import { NavIcon, StrattumLogo } from './Icons';

interface HeaderAndNavProps {
  totalPending: number;
  totalDiscrepancies: number;
  treeCollapsed: boolean;
  onToggleTree: () => void;
  onOpenQuickSearch: () => void;
  onGoOverview: () => void;
  onJumpToCityDiscrepancy: () => void;
  onToast: (msg: string) => void;
}

export const HeaderBar: React.FC<HeaderAndNavProps> = ({
  totalPending,
  totalDiscrepancies,
  treeCollapsed,
  onToggleTree,
  onOpenQuickSearch,
  onGoOverview,
  onJumpToCityDiscrepancy,
  onToast,
}) => {
  const [openMenu, setOpenMenu] = useState<'bell' | 'help' | 'mobileNav' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const badgeCount = totalDiscrepancies > 0 ? 3 : totalPending > 0 ? 2 : 1;

  return (
    <header
      ref={containerRef}
      className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[var(--border-default)] px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8 text-[var(--text-secondary)]"
    >
      {/* Zone 1: Tree toggle & Brand Wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleTree}
          aria-label={treeCollapsed ? 'Mostrar barra lateral' : 'Recolher barra lateral'}
          aria-expanded={!treeCollapsed}
          title="Mostrar ou recolher árvore lateral"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
        >
          <PanelLeft size={18} />
        </button>

        <button
          type="button"
          onClick={onGoOverview}
          className="font-display flex items-center text-[19px] tracking-[-0.6px] text-[var(--text-primary)] font-bold hover:opacity-90 rounded-lg px-1.5 py-1 whitespace-nowrap shrink-0"
          title="Ir para Visão geral do catálogo"
        >
          <StrattumLogo className="mr-3" />
          strattum<span className="text-[var(--brand)]">.ai</span>
        </button>
      </div>

      {/* Zone 2: Global Search Trigger */}
      <button
        type="button"
        onClick={onOpenQuickSearch}
        className="hidden md:flex items-center gap-2.5 border border-[var(--border-default)] rounded-lg bg-[var(--bg-canvas)] px-3.5 h-10 w-full max-w-[480px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--hover-neutral)] transition-colors text-left text-[13.5px]"
      >
        <Search size={16} className="shrink-0" />
        <span className="truncate flex-1">Buscar conectores, memory, knowledge, docs…</span>
        <kbd className="ml-auto border border-[var(--border-default)] rounded px-1.5 py-0.5 text-[11px] bg-white font-sans text-[var(--text-secondary)] shrink-0">
          ⌘K
        </kbd>
      </button>

      {/* Zone 3: Workspace Utilities & Profile */}
      <div className="flex items-center gap-2 md:gap-3 relative shrink-0">
        <div className="relative sm:hidden">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'mobileNav' ? null : 'mobileNav'))}
            aria-label="Módulos da plataforma"
            aria-expanded={openMenu === 'mobileNav'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
          >
            <Menu size={18} />
          </button>

          {openMenu === 'mobileNav' && (
            <div
              role="dialog"
              aria-label="Navegação da plataforma"
              className="absolute right-0 mt-2 w-60 bg-white border border-[var(--border-default)] rounded-xl shadow-lg p-2 z-50 max-h-[75dvh] overflow-y-auto custom-scroll"
            >
              <div className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)] mb-1">
                Plataforma Strattum
              </div>
              {NAV_ITEMS.map((item) => {
                const isCatalog = item.id === 'catalog';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      if (isCatalog) {
                        onGoOverview();
                      } else {
                        onToast('Demonstração limitada ao Catálogo de Dados');
                      }
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-[13px] text-left transition-colors ${
                      isCatalog
                        ? 'bg-[var(--brand-subtle)] text-[var(--brand)] font-semibold'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <NavIcon name={item.icon} size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenQuickSearch}
          aria-label="Buscar no catálogo"
          className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
        >
          <Search size={18} />
        </button>

        <button
          type="button"
          onClick={() => onToast('Demonstração limitada ao Catálogo de Dados')}
          aria-label="Aplicativos Strattum"
          title="Aplicativos da plataforma"
          className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-lg hover:bg-[var(--hover-neutral)] tracking-[2px] leading-[5px] text-[9px] text-[var(--text-secondary)]"
        >
          <span>
            •••
            <br />
            •••
            <br />
            •••
          </span>
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'bell' ? null : 'bell'))}
            aria-label="Notificações do catálogo"
            aria-expanded={openMenu === 'bell'}
            className="relative h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Bell size={18} />
            <span className="absolute top-0.5 right-0.5 bg-[var(--ai)] text-white rounded-full text-[10px] font-bold leading-4 w-4 h-4 text-center tabular-nums">
              {badgeCount}
            </span>
          </button>

          {openMenu === 'bell' && (
            <div
              role="dialog"
              aria-label="Notificações"
              className="absolute right-0 mt-2 w-84 bg-white border border-[var(--border-default)] rounded-xl shadow-lg p-3.5 z-50 text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--border-default)]">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Alertas do catálogo
                </span>
                <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                  {badgeCount} itens
                </span>
              </div>
              <div className="space-y-2.5 text-[12.5px]">
                {totalDiscrepancies > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJumpToCityDiscrepancy();
                    }}
                    className="w-full text-left p-3 rounded-lg border border-[var(--warning-border)] bg-[var(--warning-subtle)] hover:brightness-95 transition"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--warning)]">
                      <AlertTriangle size={14} />
                      Divergência detectada em city
                    </div>
                    <p className="text-[12px] text-[var(--text-primary)] mt-1 leading-relaxed">
                      hubspot.contacts: a IA sugeriu campo obrigatório, mas 83,3% estão vazios.
                      Clique para revisar.
                    </p>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onGoOverview();
                  }}
                  className="w-full text-left p-3 rounded-lg border border-[var(--ai-border)] bg-[var(--ai-subtle)] hover:brightness-95 transition"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--ai)]">
                    <Sparkles size={14} />
                    {totalPending} sugestões da IA aguardando revisão
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-1">
                    Abrir fila prioritária na Visão geral do catálogo.
                  </p>
                </button>

                <div className="p-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)]">
                  <div className="font-medium text-[var(--text-primary)]">
                    Sincronização recente concluída
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    Stripe sincronizado há 2 min · HubSpot e Shopify há 3 min · ClickUp há 5 min.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Help Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'help' ? null : 'help'))}
            aria-label="Ajuda e legenda de estados"
            aria-expanded={openMenu === 'help'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <CircleHelp size={18} />
          </button>

          {openMenu === 'help' && (
            <div
              role="dialog"
              aria-label="Guia rápido e legenda"
              className="absolute right-0 mt-2 w-84 bg-white border border-[var(--border-default)] rounded-xl shadow-lg p-4 z-50 text-[var(--text-primary)]"
            >
              <div className="text-[13px] font-semibold text-[var(--text-primary)] pb-2.5 mb-3 border-b border-[var(--border-default)]">
                Guia do Catálogo de Dados
              </div>
              <ul className="space-y-2.5 text-[12.5px] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)] text-[10.5px] font-semibold shrink-0">
                    IA
                  </span>
                  <span>
                    Violeta indica sugestões geradas por IA ainda não confirmadas.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[var(--warning-subtle)] border border-[var(--warning-border)] text-[var(--warning)] text-[10.5px] font-semibold shrink-0">
                    Divergência
                  </span>
                  <span>
                    Âmbar alerta quando a descrição da IA contradiz os dados reais observados.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-primary)] text-[10.5px] font-semibold shrink-0">
                    Revisado
                  </span>
                  <span>
                    Badge textual neutro indica estado registrado após revisão ou edição manual.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[var(--success-subtle)] border border-[var(--success-border)] text-[var(--success)] text-[10.5px] font-semibold shrink-0">
                    Aprovado
                  </span>
                  <span>Verde confirma sugestões aceitas e aprovadas no catálogo.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[var(--danger-subtle)] border border-[var(--danger-border)] text-[var(--danger)] text-[10.5px] font-semibold shrink-0">
                    Rejeitado
                  </span>
                  <span>
                    Estado próprio para descartes explícitos, separado de revisão e aprovação.
                  </span>
                </li>
                <li className="pt-2 border-t border-[var(--border-default)] text-[12px] text-[var(--text-secondary)]">
                  Atalho: pressione{' '}
                  <kbd className="border border-[var(--border-default)] px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] text-[11px]">
                    ⌘K
                  </kbd>{' '}
                  para buscar tabelas e conectores rapidamente.
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* User Profile */}
        <button
          type="button"
          onClick={() => onToast('Sessão ativa: Marina Lima (Engenharia de Dados)')}
          className="hidden sm:flex items-center gap-2 border border-[var(--border-default)] rounded-full h-9 pl-1 pr-3 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--hover-neutral)] transition-colors whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-full bg-[#cccccc] text-white flex items-center justify-center shrink-0">
            <UserRound size={16} />
          </span>
          <span>Marina Lima</span>
          <ChevronDown size={14} className="text-[var(--text-secondary)]" />
        </button>
      </div>
    </header>
  );
};

export const LeftNavRail: React.FC<{
  onSelectOverview: () => void;
  onToast: (msg: string) => void;
}> = ({ onSelectOverview, onToast }) => {
  return (
    <nav
      aria-label="Navegação principal"
      className="sticky top-16 h-[calc(100dvh-4rem)] w-16 bg-white border-r border-[var(--border-default)] p-2 overflow-y-auto custom-scroll text-[#565550] shrink-0 hidden sm:flex flex-col"
    >
      {NAV_ITEMS.map((item) => {
        const isCatalog = item.id === 'catalog';
        return (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-current={isCatalog ? 'page' : undefined}
            onClick={() => {
              if (isCatalog) {
                onSelectOverview();
              } else {
                onToast('Demonstração limitada ao Catálogo de Dados');
              }
            }}
            className={`h-9 w-full flex items-center justify-center rounded-lg mb-0.5 transition-colors shrink-0 ${
              item.gapTop ? 'mt-4' : ''
            } ${
              isCatalog
                ? 'text-[var(--brand)] bg-[var(--brand-subtle)]'
                : 'hover:bg-[var(--hover-neutral)] hover:text-[var(--text-primary)]'
            }`}
          >
            <NavIcon name={item.icon} size={19} />
          </button>
        );
      })}
    </nav>
  );
};
