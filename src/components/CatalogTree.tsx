import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  PanelLeftClose,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  CONNECTOR_GROUPS,
  displayTableName,
  getPendingCount,
  getTableDiscrepancies,
  shortNumber,
} from '../data/catalogSeed';
import { ConnectorGroup, LayerType, TableItem, WorkspaceMode } from '../types/catalog';
import { BrandIcon } from './Icons';

interface CatalogTreeProps {
  tables: TableItem[];
  mode: WorkspaceMode;
  currentTable: TableItem | null;
  activeLayer: LayerType;
  activeGroup: ConnectorGroup;
  openNodes: Set<string>;
  searchQuery: string;
  collapsed: boolean;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (q: string) => void;
  onToggleNode: (key: string) => void;
  onSelectOverview: () => void;
  onSelectGroup: (layer: LayerType, group: ConnectorGroup) => void;
  onSelectTable: (tableId: number) => void;
  onCollapse: () => void;
  onToast: (msg: string) => void;
}

type LayerFilter = 'all' | LayerType;

export const CatalogTree: React.FC<CatalogTreeProps> = ({
  tables,
  mode,
  currentTable,
  activeLayer,
  activeGroup,
  openNodes,
  searchQuery,
  collapsed,
  searchInputRef,
  onSearchChange,
  onToggleNode,
  onSelectOverview,
  onSelectGroup,
  onSelectTable,
  onCollapse,
  onToast,
}) => {
  const asideRef = useRef<HTMLElement>(null);
  const [layerFilter, setLayerFilter] = useState<LayerFilter>('all');
  const [onlyPending, setOnlyPending] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const discrepancyTableIds = useMemo(() => {
    const ids = new Set<number>();
    tables.forEach((t) => {
      if (getTableDiscrepancies(t).length > 0) ids.add(t.id);
    });
    return ids;
  }, [tables]);

  const handleDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const divider = e.currentTarget;
    divider.setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => {
      if (!asideRef.current) return;
      const rect = asideRef.current.getBoundingClientRect();
      const nextWidth = Math.max(256, Math.min(window.innerWidth * 0.38, ev.clientX - rect.left));
      document.documentElement.style.setProperty('--sidebar-width', `${nextWidth}px`);
    };
    const onUp = () => {
      divider.removeEventListener('pointermove', onMove);
      divider.removeEventListener('lostpointercapture', onUp);
    };
    divider.addEventListener('pointermove', onMove);
    divider.addEventListener('lostpointercapture', onUp);
  };

  if (collapsed) return null;

  const layersToRender: LayerType[] = layerFilter === 'all' ? ['Raw', 'Clean'] : [layerFilter];
  const groups = CONNECTOR_GROUPS;

  const totalPendingAll = tables.reduce((acc, t) => acc + getPendingCount(t), 0);
  const rawCount = tables.filter((t) => t.l === 'Raw').length;
  const cleanCount = tables.filter((t) => t.l === 'Clean').length;
  const pendingTablesCount = tables.filter(
    (t) => getPendingCount(t) > 0 || discrepancyTableIds.has(t.id)
  ).length;

  let renderedAny = false;

  return (
    <>
      <aside
        ref={asideRef}
        style={{ width: 'var(--sidebar-width)' }}
        className="flex flex-col shrink-0 bg-white border-b md:border-b-0 border-[var(--border-default)] md:sticky md:top-16 md:h-[calc(100dvh-4rem)] max-md:!w-full max-md:max-h-[380px]"
      >
        {/* Top Utility Bar: Search + Collapse */}
        <div className="px-3.5 pt-3.5 pb-3 border-b border-[var(--border-default)] space-y-2.5 shrink-0 bg-white">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 border border-[var(--border-default)] rounded-lg bg-[var(--bg-canvas)] px-3 h-9 flex-1 min-w-0 text-[var(--text-secondary)] focus-within:border-[var(--brand)] focus-within:bg-white transition-colors">
              <Search size={14} className="shrink-0" />
              <input
                ref={searchInputRef}
                id="tree-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar tabelas..."
                aria-label="Buscar tabelas"
                className="w-full bg-transparent border-0 outline-none text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
              />
            </label>
            <button
              type="button"
              id="collapse"
              onClick={onCollapse}
              title="Recolher a árvore"
              aria-label="Recolher a árvore"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-transparent hover:border-[var(--border-default)] hover:bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            >
              <PanelLeftClose size={16} />
            </button>
          </div>

          {/* Visão geral do catálogo */}
          <button
            type="button"
            onClick={onSelectOverview}
            className={`w-full h-9 px-3 rounded-lg flex items-center gap-2.5 text-[13px] transition-all whitespace-nowrap border ${
              mode === 'overview'
                ? 'bg-[var(--brand-subtle)] border-[var(--brand-border)] text-[var(--brand)] font-semibold shadow-2xs'
                : 'bg-[var(--bg-canvas)]/70 border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] hover:border-[var(--border-default)] font-medium'
            }`}
          >
            <LayoutDashboard size={15} className="shrink-0" />
            <span className="truncate flex-1 text-left">Visão geral do catálogo</span>
            {totalPendingAll > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded text-[11px] leading-none tabular-nums font-semibold ${
                  mode === 'overview'
                    ? 'bg-white/90 text-[var(--brand)]'
                    : 'bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)]'
                }`}
              >
                {totalPendingAll}
              </span>
            )}
          </button>

          {/* Layer Quick-Filter & Pendencies Toggle */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="flex items-center flex-1 bg-[#f2efe9] p-0.5 rounded-lg text-[11.5px]">
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'Raw', label: `Raw (${rawCount})` },
                  { id: 'Clean', label: `Clean (${cleanCount})` },
                ] as const
              ).map((tab) => {
                const active = layerFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLayerFilter(tab.id)}
                    className={`flex-1 py-1 px-1.5 rounded-md transition-all whitespace-nowrap text-center ${
                      active
                        ? 'bg-white text-[var(--text-primary)] font-semibold shadow-2xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlyPending((v) => !v)}
              aria-pressed={onlyPending}
              title={`Filtrar tabelas com sugestões da IA ou divergências (${pendingTablesCount})`}
              className={`h-7 px-2 rounded-lg border text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors shrink-0 ${
                onlyPending
                  ? 'bg-[var(--ai-subtle)] border-[var(--ai-border)] text-[var(--ai)] font-semibold'
                  : 'bg-white border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles size={11} />
              <span className="tabular-nums">{pendingTablesCount}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Explorer Cards */}
        <div
          id="tree"
          className="custom-scroll overflow-y-auto flex-1 min-h-0 p-3 space-y-4 bg-[var(--bg-canvas)]/35"
        >
          {layersToRender.map((layer) => {
            const matchLayer = tables.filter((t) => {
              if (t.l !== layer) return false;
              const matchesSearch = `${t.g}.${displayTableName(t)}`.toLowerCase().includes(q);
              if (!matchesSearch) return false;
              if (onlyPending) {
                return getPendingCount(t) > 0 || discrepancyTableIds.has(t.id);
              }
              return true;
            });

            if (!matchLayer.length) return null;
            renderedAny = true;
            const isLayerOpen = layerFilter !== 'all' || Boolean(q) || onlyPending || openNodes.has(layer);

            return (
              <section key={layer} aria-label={`Camada ${layer}`} className="space-y-2">
                {/* Layer Section Header */}
                <button
                  type="button"
                  onClick={() => onToggleNode(layer)}
                  className="w-full px-1.5 flex items-center justify-between text-[11px] font-bold tracking-[0.06em] uppercase text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {isLayerOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    <span>Camada {layer}</span>
                  </span>
                  <span className="tabular-nums font-semibold">{matchLayer.length} tabelas</span>
                </button>

                {/* Connector Cards inside Layer */}
                {isLayerOpen && (
                  <div className="space-y-2.5">
                    {groups.map((grp) => {
                      const key = `${layer}${grp}`;
                      const items = matchLayer.filter((t) => t.g === grp);
                      if (!items.length) return null;

                      const isGroupOpen = Boolean(q) || onlyPending || openNodes.has(key);
                      const isGroupSelected =
                        mode === 'group' && activeLayer === layer && activeGroup === grp;
                      const groupPending = items.reduce((acc, t) => acc + getPendingCount(t), 0);
                      const groupDiscrepancy = items.some((t) => discrepancyTableIds.has(t.id));

                      return (
                        <div
                          key={key}
                          className={`rounded-xl border transition-colors overflow-hidden ${
                            isGroupSelected
                              ? 'border-[var(--brand-border)] bg-white shadow-2xs'
                              : 'border-[var(--border-default)] bg-white'
                          }`}
                        >
                          {/* Connector Card Header */}
                          <div
                            className={`flex items-center gap-2 px-2.5 py-2 border-b transition-colors ${
                              isGroupOpen
                                ? 'border-[var(--border-default)]/70'
                                : 'border-transparent'
                            } ${
                              isGroupSelected
                                ? 'bg-[var(--brand-subtle)]/75'
                                : 'bg-[var(--bg-canvas)]/55 hover:bg-[var(--bg-canvas)]'
                            }`}
                          >
                            <button
                              type="button"
                              aria-label={`Expandir ou recolher ${grp} em ${layer}`}
                              onClick={() => onToggleNode(key)}
                              className="h-6 w-6 rounded-md inline-flex items-center justify-center text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] shrink-0"
                            >
                              {isGroupOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectGroup(layer, grp)}
                              title={`Abrir conector ${grp} (${layer})`}
                              className="flex-1 min-w-0 flex items-center gap-2 text-left"
                            >
                              <span className="w-6 h-6 rounded-md border border-[var(--border-default)] bg-white inline-flex items-center justify-center shrink-0">
                                <BrandIcon group={grp} size={14} />
                              </span>
                              <span
                                className={`truncate text-[13px] font-semibold ${
                                  isGroupSelected
                                    ? 'text-[var(--brand)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {grp}
                              </span>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {groupDiscrepancy && (
                                <span
                                  title="Contém divergência entre IA e dados"
                                  className="text-[var(--warning)]"
                                >
                                  <AlertTriangle size={12} />
                                </span>
                              )}
                              {groupPending > 0 && (
                                <span
                                  title={`${groupPending} sugestões da IA neste conector`}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)] text-[10.5px] font-semibold tabular-nums leading-none"
                                >
                                  <Sparkles size={9} />
                                  {groupPending}
                                </span>
                              )}
                              <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums min-w-[1.25rem] text-right">
                                {items.length}
                              </span>
                            </div>
                          </div>

                          {/* Table List inside Connector */}
                          {isGroupOpen && (
                            <div className="p-1.5 space-y-0.5">
                              {items.map((t) => {
                                const pendingCount = getPendingCount(t);
                                const hasDiscrepancy = discrepancyTableIds.has(t.id);
                                const isSelected = mode === 'table' && currentTable?.id === t.id;
                                const tName = displayTableName(t);

                                return (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => onSelectTable(t.id)}
                                    title={`${tName} (${t.n} linhas)`}
                                    className={`w-full min-h-[34px] px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-left transition-all relative ${
                                      isSelected
                                        ? 'bg-[var(--brand-subtle)] text-[var(--brand)] font-semibold ring-1 ring-[var(--brand-border)]'
                                        : 'hover:bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                                    }`}
                                  >
                                    {/* Context Status Indicator Dot */}
                                    <span
                                      title={t.on ? 'No contexto para IA' : 'Fora do contexto'}
                                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                        isSelected
                                          ? 'bg-[var(--brand)]'
                                          : t.on
                                          ? 'bg-[#2a9d63]'
                                          : 'bg-[#d4cfc6]'
                                      }`}
                                    />

                                    <span className="truncate flex-1 font-mono-code text-[12px]">
                                      {tName}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5 shrink-0">
                                      {hasDiscrepancy && (
                                        <span
                                          title="Divergência entre sugestão da IA e dados observados"
                                          className="text-[var(--warning)]"
                                        >
                                          <AlertTriangle size={12} />
                                        </span>
                                      )}

                                      {pendingCount > 0 && (
                                        <span
                                          title={`${pendingCount} sugestões da IA pendentes`}
                                          className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[var(--ai)] tabular-nums"
                                        >
                                          <Sparkles size={10} />
                                          {pendingCount}
                                        </span>
                                      )}

                                      <span
                                        className={`text-[11px] tabular-nums min-w-[2.1rem] text-right ${
                                          isSelected
                                            ? 'text-[var(--brand)] font-semibold'
                                            : t.n === 0
                                            ? 'text-[var(--text-secondary)] italic'
                                            : 'text-[var(--text-secondary)]'
                                        }`}
                                      >
                                        {shortNumber(t.n)}
                                      </span>
                                    </span>
                                  </button>
                                );
                              })}

                              {/* Non-tabular ClickUp knowledge resources preserved 1-to-1 */}
                              {!q && !onlyPending && key === 'RawClickUp' && (
                                <div className="pt-1.5 mt-1.5 border-t border-[var(--border-default)]/70 space-y-0.5">
                                  <div className="px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                                    Knowledge
                                  </div>
                                  {['docs', 'attachments'].map((res) => (
                                    <button
                                      key={res}
                                      type="button"
                                      onClick={() => onToast('Este recurso vai para o Knowledge.')}
                                      title={res}
                                      className="w-full min-h-[32px] px-2.5 py-1 rounded-lg flex items-center gap-2 text-left hover:bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                                    >
                                      <BookOpen size={13} className="shrink-0" />
                                      <span className="truncate flex-1 font-mono-code text-[12px]">
                                        {res}
                                      </span>
                                      <span className="text-[10.5px] text-[var(--text-secondary)]">
                                        doc
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}

          {!renderedAny && (
            <div className="p-6 text-center text-[var(--text-secondary)] text-[13px] space-y-2">
              <p>Nenhuma tabela encontrada.</p>
              {onlyPending && (
                <button
                  type="button"
                  onClick={() => setOnlyPending(false)}
                  className="text-[12px] font-medium text-[var(--brand)] hover:underline"
                >
                  Mostrar todas as tabelas
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer preserving exact summary stats */}
        <footer className="border-t border-[var(--border-default)] px-4 py-3 text-[12px] text-[var(--text-secondary)] space-y-1 bg-white shrink-0">
          <div className="flex items-center justify-between">
            <span>Total de conectores:</span>
            <b className="font-semibold text-[var(--text-primary)] tabular-nums">
              {CONNECTOR_GROUPS.length}
            </b>
          </div>
          <div className="flex items-center justify-between">
            <span>Total de tabelas:</span>
            <b className="font-semibold text-[var(--text-primary)] tabular-nums">
              {tables.length}
            </b>
          </div>
        </footer>
      </aside>

      {/* Resizable Sticky Divider */}
      <div
        id="divider"
        onPointerDown={handleDividerPointerDown}
        role="separator"
        aria-orientation="vertical"
        aria-label="Redimensionar barra lateral"
        className="w-[1px] bg-[var(--border-default)] cursor-col-resize relative z-10 hover:bg-[var(--brand)] transition-colors hidden md:block shrink-0"
      >
        <div className="sticky top-16 h-[calc(100dvh-4rem)] w-3 -ml-1.5 touch-none" />
      </div>
    </>
  );
};
