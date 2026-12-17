import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  BookOpenText,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Database,
  GitBranch,
  Info,
  Layers,
  Link2,
  Lock,
  PanelLeft,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Table2,
  Trash2,
  TrendingUp,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import {
  computeFieldEvidence,
  displayTableName,
  fmtNumber,
  getDisplayDataset,
  getFieldAiReason,
  getFieldRoleInfo,
  getMetaAiReason,
  getPendingCount,
  getTableDiscrepancies,
  isEmailFieldName,
  isPiiLevel,
  META_LABELS,
  PEOPLE,
  PII_OPTIONS,
  tableReference,
} from '../data/catalogSeed';
import {
  AccessState,
  ConnectorGroup,
  GovernanceSubTab,
  LayerType,
  PiiLevel,
  TableItem,
  TableMainTab,
} from '../types/catalog';
import { ColumnDetailPanel } from './ColumnDetailPanel';
import { BrandIcon } from './Icons';
import {
  DiscrepancyBadge,
  PiiBadge,
  PrimaryKeyBadge,
  ReviewStatusBadge,
} from './StatusBadges';

interface TableWorkspaceProps {
  table: TableItem;
  allTables: TableItem[];
  collapsed: boolean;
  activeTab: TableMainTab;
  governanceSubTab: GovernanceSubTab;
  selectedColIndex: number | null;
  rolesByKey: Record<string, AccessState>;
  onShowTree: () => void;
  onSelectOverview: () => void;
  onSelectGroup: (
    layer: LayerType,
    group: ConnectorGroup,
    tab?: 'schema' | 'access' | 'consistency'
  ) => void;
  onSelectTable: (id: number) => void;
  onTabChange: (tab: TableMainTab) => void;
  onGovernanceSubTabChange: (sub: GovernanceSubTab) => void;
  onSelectColIndex: (idx: number | null) => void;
  onToggleTableContext: () => void;
  onSync: (load: boolean) => void;
  onAcceptMeta: (metaIndex: number) => void;
  onEditMeta: (metaIndex: number) => void;
  onRejectMeta: (metaIndex: number) => void;
  onBatchAcceptTable: () => void;
  onBatchRejectTable: () => void;
  onAcceptCol: (colIndex: number) => void;
  onEditCol: (colIndex: number) => void;
  onRejectCol: (colIndex: number) => void;
  onChangeColPii: (colIndex: number, pii: PiiLevel) => void;
  onToggleColContext: (colIndex: number) => void;
  onBulkColContext: (turnOn: boolean) => void;
  onRemovePiiFromContext: (emailOnly: boolean) => void;
  onOpenAiPrepModal: () => void;
  onOpenGrantModal: () => void;
  onRevokeRule: (ruleIndex: number) => void;
  onUpdateLoadDraft: (incremental: boolean, cursor?: string) => void;
  onSaveLoadConfig: () => void;
  onToast: (msg: string) => void;
}

type ColFilter =
  | 'all'
  | 'pending'
  | 'discrepancy'
  | 'approved'
  | 'reviewed'
  | 'rejected'
  | 'context';

type ContextFilter = 'all' | 'active' | 'inactive' | 'pii_excluded' | 'pii_exposed';

export const TableWorkspace: React.FC<TableWorkspaceProps> = ({
  table,
  allTables,
  collapsed,
  activeTab,
  governanceSubTab,
  selectedColIndex,
  rolesByKey,
  onShowTree,
  onSelectOverview,
  onSelectGroup,
  onSelectTable,
  onTabChange,
  onGovernanceSubTabChange,
  onSelectColIndex,
  onToggleTableContext,
  onSync,
  onAcceptMeta,
  onEditMeta,
  onRejectMeta,
  onBatchAcceptTable,
  onBatchRejectTable,
  onAcceptCol,
  onEditCol,
  onRejectCol,
  onChangeColPii,
  onToggleColContext,
  onBulkColContext,
  onRemovePiiFromContext,
  onOpenAiPrepModal,
  onOpenGrantModal,
  onRevokeRule,
  onUpdateLoadDraft,
  onSaveLoadConfig,
  onToast,
}) => {
  const [colSearch, setColSearch] = useState('');
  const [colFilter, setColFilter] = useState<ColFilter>('all');
  const [contextFilter, setContextFilter] = useState<ContextFilter>('all');
  const [rowSearch, setRowSearch] = useState('');
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState<number>(-1);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [openGovSections, setOpenGovSections] = useState<Record<GovernanceSubTab, boolean>>({
    pii: true,
    context: true,
  });

  const govSectionRefs = useRef<Record<GovernanceSubTab, HTMLElement | null>>({
    pii: null,
    context: null,
  });

  useEffect(() => {
    setRowSearch('');
    setPage(0);
    setSortCol(-1);
    setSortDir(1);
    setColSearch('');
    setColFilter('all');
    setContextFilter('all');
  }, [table.id]);

  useEffect(() => {
    if (activeTab === 'governance') {
      setOpenGovSections((prev) => ({ ...prev, [governanceSubTab]: true }));
    }
  }, [activeTab, governanceSubTab]);

  const jumpToGovSection = (section: GovernanceSubTab) => {
    onGovernanceSubTabChange(section);
    setOpenGovSections((prev) => ({ ...prev, [section]: true }));
    if (activeTab !== 'governance') {
      onTabChange('governance');
    }
    window.setTimeout(() => {
      govSectionRefs.current[section]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleGovSection = (section: GovernanceSubTab) => {
    onGovernanceSubTabChange(section);
    setOpenGovSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const pendingCount = getPendingCount(table);
  const tableDiscrepancies = useMemo(() => getTableDiscrepancies(table), [table]);
  const discrepancyColSet = useMemo(
    () => new Set(tableDiscrepancies.map((d) => d.index)),
    [tableDiscrepancies]
  );

  const pendingColsCount = table.fields.filter((f) => f.pending).length;
  const inContextCount = table.fields.filter((f) => table.on && f.on).length;
  const outOfContextCount = table.fields.length - inContextCount;
  const piiActiveCount = table.fields.filter((f) => isPiiLevel(f.pii)).length;

  const exposedPiiCols = useMemo(
    () =>
      table.fields
        .map((field, index) => ({ field, index }))
        .filter(({ field, index }) => index !== 0 && table.on && field.on && isPiiLevel(field.pii)),
    [table.fields, table.on]
  );
  const exposedEmailCols = useMemo(
    () => exposedPiiCols.filter(({ field }) => isEmailFieldName(field.name)),
    [exposedPiiCols]
  );
  const excludedPiiCols = useMemo(
    () =>
      table.fields
        .map((field, index) => ({ field, index }))
        .filter(
          ({ field, index }) => index !== 0 && isPiiLevel(field.pii) && (!table.on || !field.on)
        ),
    [table.fields, table.on]
  );
  const confirmedColsCount = useMemo(
    () =>
      table.fields.filter((f) => !f.pending && (f.status === 'accepted' || f.status === 'edited'))
        .length,
    [table.fields]
  );

  const filteredContextColumns = useMemo(() => {
    return table.fields
      .map((field, index) => ({ field, index }))
      .filter(({ field, index }) => {
        const isActive = table.on && field.on;
        const isPii = index !== 0 && isPiiLevel(field.pii);
        if (contextFilter === 'active') return isActive;
        if (contextFilter === 'inactive') return !isActive;
        if (contextFilter === 'pii_excluded') return isPii && !isActive;
        if (contextFilter === 'pii_exposed') return isPii && isActive;
        return true;
      });
  }, [table.fields, table.on, contextFilter]);

  const filteredColumns = useMemo(() => {
    const q = colSearch.trim().toLowerCase();
    return table.fields
      .map((field, index) => ({ field, index }))
      .filter(({ field, index }) => {
        if (q && !field.name.toLowerCase().includes(q) && !field.desc.toLowerCase().includes(q)) {
          return false;
        }
        if (colFilter === 'pending') return field.pending;
        if (colFilter === 'discrepancy') return discrepancyColSet.has(index);
        if (colFilter === 'approved') return !field.pending && field.status === 'accepted';
        if (colFilter === 'reviewed') return !field.pending && field.status === 'edited';
        if (colFilter === 'rejected') return !field.pending && field.status === 'rejected';
        if (colFilter === 'context') return table.on && field.on;
        return true;
      });
  }, [table.fields, table.on, colSearch, colFilter, discrepancyColSet]);

  const dataset = useMemo(() => getDisplayDataset(table), [table]);

  const filteredAndSortedRows = useMemo(() => {
    const q = rowSearch.trim().toLowerCase();
    let rows = q
      ? dataset.filter((row) => row.join(' ').toLowerCase().includes(q))
      : dataset.slice();

    if (sortCol >= 0) {
      rows = rows.slice().sort((a, b) => {
        const av = String(a[sortCol] ?? '');
        const bv = String(b[sortCol] ?? '');
        return av.localeCompare(bv, 'pt-BR', { numeric: true }) * sortDir;
      });
    }
    return rows;
  }, [dataset, rowSearch, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedRows.length / 50));
  const safePage = Math.min(page, totalPages - 1);
  const pageStart = safePage * 50;
  const pageRows = filteredAndSortedRows.slice(pageStart, pageStart + 50);

  const profileRows = useMemo(() => {
    if (table.n === 0) return [];
    return table.fields.map((field, idx) => ({
      field,
      idx,
      evidence: computeFieldEvidence(table, idx),
    }));
  }, [table]);

  const fullTitle = `${table.source ? '' : `${table.g.toLowerCase()}.`}${displayTableName(table)}`;
  const refName = tableReference(table);

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refName);
      onToast('Nome copiado');
    } catch {
      onToast(refName);
    }
  };

  const tableRoleKey = `t${table.id}`;
  const tableAccess = rolesByKey[tableRoleKey] || { rules: [], history: [] };
  const connectorAccess = rolesByKey[table.g] || { rules: [], history: [] };
  const inherited = tableAccess.rules.length === 0;
  const effectiveRules = tableAccess.rules.length > 0 ? tableAccess.rules : connectorAccess.rules;
  const readers = PEOPLE.filter(
    (p, i) =>
      effectiveRules.length === 0 ||
      effectiveRules.some(
        (r) =>
          r.person === 'Todos' ||
          r.person === p ||
          r.person === (i % 2 ? 'Equipe de Operações' : 'Equipe Comercial')
      )
  );

  const feedsTables = allTables.filter((a) => a.source?.id === table.id);

  const isIncremental = table.draft ?? table.incremental ?? false;
  const selectedCursor = table.cursorDraft || table.cursor || 'updatedAt';
  const hasLoadChanges =
    isIncremental !== Boolean(table.incremental) ||
    (table.cursorDraft !== undefined && table.cursorDraft !== table.cursor);

  const mainTabs: Array<{
    id: TableMainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: 'Visão geral',
      icon: <Table2 size={15} />,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      id: 'data',
      label: 'Dados',
      icon: <TableIcon size={15} />,
    },
    {
      id: 'profile',
      label: 'Perfil',
      icon: <BarChart3 size={15} />,
    },
    {
      id: 'semantics',
      label: 'Semântica',
      icon: <BookOpenText size={15} />,
    },
    {
      id: 'lineage',
      label: 'Linhagem',
      icon: <GitBranch size={15} />,
    },
    {
      id: 'load',
      label: 'Carga',
      icon: <SlidersHorizontal size={15} />,
    },
    {
      id: 'access',
      label: 'Acesso',
      icon: <Lock size={15} />,
    },
    {
      id: 'governance',
      label: 'PII & Contexto',
      icon: <ShieldCheck size={15} />,
    },
  ];

  const pctFormat = (x: number) =>
    `${x.toLocaleString('pt-BR', { maximumFractionDigits: x < 1 && x > 0 ? 1 : 0 })}%`;

  return (
    <article className="space-y-6">
      {/* Unified Table Identity & Complete Horizontal Tab Bar */}
      <div className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
        <div className="px-6 pt-5 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            {/* Persistent Clickable Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[var(--text-secondary)]">
              {collapsed && (
                <button
                  type="button"
                  onClick={onShowTree}
                  title="Mostrar árvore"
                  className="mr-1 p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
                >
                  <PanelLeft size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={onSelectOverview}
                className="hover:text-[var(--brand)] hover:underline font-medium"
              >
                Catálogo de Dados
              </button>
              <span aria-hidden="true">›</span>
              <span>{table.l}</span>
              <span aria-hidden="true">›</span>
              <button
                type="button"
                onClick={() => onSelectGroup(table.l, table.g, 'schema')}
                className="hover:text-[var(--brand)] hover:underline font-medium"
              >
                {table.g}
              </button>
              <span aria-hidden="true">›</span>
              <span className="font-mono-code text-[var(--text-primary)] font-semibold">
                {displayTableName(table)}
              </span>
            </div>

            {/* Table Title & Inline Metadata */}
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-mono-code text-[20px] leading-7 font-bold text-[var(--text-primary)] break-all">
                {fullTitle}
              </h2>
              <span className="text-[13px] font-medium text-[var(--brand)]">
                · {table.l.toLowerCase()}
              </span>
              {tableDiscrepancies.length > 0 && <DiscrepancyBadge />}
            </div>

            <p className="text-[13.5px] text-[var(--text-secondary)] tabular-nums">
              {fmtNumber(table.n)} linhas · {table.fields.length} colunas · sincronizado{' '}
              {table.sync ? `há ${table.sync} min` : 'agora'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => jumpToGovSection('context')}
              className={`h-9 px-3.5 rounded-lg border text-[12.5px] font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                exposedPiiCols.length > 0
                  ? 'border-[var(--danger-border)] bg-[var(--danger-subtle)] text-[var(--danger)] hover:brightness-95'
                  : table.aiPrepared
                  ? 'border-[var(--success-border)] bg-[var(--success-subtle)] text-[var(--success)] hover:brightness-95'
                  : 'border-[var(--border-default)] bg-white text-[var(--text-primary)] hover:bg-[var(--hover-neutral)]'
              }`}
            >
              {exposedPiiCols.length > 0 ? (
                <>
                  <ShieldAlert size={14} />
                  {exposedEmailCols.length > 0
                    ? 'Conferência IA · email no contexto'
                    : `Conferência IA · ${exposedPiiCols.length} PII ativa`}
                </>
              ) : table.aiPrepared ? (
                <>
                  <CheckCircle2 size={14} />
                  Preparada para IA
                </>
              ) : (
                <>
                  <ShieldCheck size={14} className="text-[var(--brand)]" />
                  Conferência para IA
                </>
              )}
            </button>

            <button
              type="button"
              aria-pressed={table.on}
              onClick={onToggleTableContext}
              className="h-9 px-3.5 rounded-full border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)] inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <span
                className={`w-8 h-[18px] rounded-full p-0.5 inline-flex items-center transition-colors ${
                  table.on ? 'bg-[var(--brand)] justify-end' : 'bg-[#bbb] justify-start'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white" />
              </span>
              {table.on ? 'No contexto' : 'Fora do contexto'}
            </button>

            <button
              type="button"
              onClick={() => onSync(false)}
              className="h-9 px-3.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RefreshCw size={14} />
              Atualizar schema
            </button>

            <button
              type="button"
              onClick={() => onSync(true)}
              className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white hover:brightness-95 text-[13px] font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Play size={14} />
              Carregar dados
            </button>
          </div>
        </div>

        {/* Full Explicit Horizontal Menu (Visão geral | Dados | Perfil | Semântica | Linhagem | Carga | Acesso | PII & Contexto) */}
        <div
          role="tablist"
          aria-label="Menu horizontal da tabela"
          className="px-6 border-t border-[var(--border-default)] flex items-center gap-1 overflow-x-auto bg-[var(--bg-canvas)]/50"
        >
          {mainTabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(t.id)}
                className={`h-11 px-3 text-[13.5px] font-semibold border-b-2 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'border-[var(--brand)] text-[var(--brand)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)] text-[11px] leading-none tabular-nums">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: VISÃO GERAL (Metadados + Colunas + Inspetor Lateral) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Table Metadata Review Block */}
          <section
            aria-label="Metadados da tabela"
            className="bg-white border border-[var(--border-default)] rounded-xl p-6 space-y-5"
          >
            {pendingCount > 0 && (
              <div className="rounded-lg border border-[var(--ai-border)] bg-[var(--ai-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Sparkles size={16} className="text-[var(--ai)] shrink-0" />
                  <strong className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    {pendingCount}{' '}
                    {pendingCount === 1
                      ? 'sugestão da IA para revisar'
                      : 'sugestões da IA para revisar'}
                  </strong>
                  {tableDiscrepancies.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectColIndex(tableDiscrepancies[0].index)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--warning-subtle)] border border-[var(--warning-border)] text-[var(--warning)] text-[12px] font-semibold hover:brightness-95"
                    >
                      <AlertTriangle size={13} />
                      Divergência em {tableDiscrepancies[0].field.name} · Inspecionar
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onBatchAcceptTable}
                    className="h-8 px-3.5 rounded-lg bg-[var(--ai)] text-white text-[12.5px] font-medium hover:brightness-95 whitespace-nowrap"
                  >
                    Aceitar todas
                  </button>
                  <button
                    type="button"
                    onClick={onBatchRejectTable}
                    className="h-8 px-3.5 rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-secondary)] text-[12.5px] font-medium hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                  >
                    Rejeitar todas
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {table.meta.map((m, idx) => {
                const spanClass = idx === 0 ? 'xl:col-span-6' : 'xl:col-span-3';
                return (
                  <div key={META_LABELS[idx]} className={`${spanClass} min-w-0 flex flex-col`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                        {META_LABELS[idx]}
                      </span>
                      <ReviewStatusBadge status={m.status} pending={m.pending} compact />
                    </div>

                    <div
                      className={`rounded-lg p-4 border flex-1 flex flex-col justify-between gap-3 ${
                        m.pending
                          ? 'bg-[var(--ai-subtle)] border-[var(--ai-border)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-default)]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-2 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                          {m.pending && (
                            <Sparkles size={15} className="text-[var(--ai)] shrink-0 mt-1" />
                          )}
                          <span className="break-words">
                            {m.v ? (
                              m.v
                            ) : (
                              <span className="italic text-[var(--text-secondary)]">
                                Não informado
                              </span>
                            )}
                          </span>
                        </div>

                        {m.pending && (
                          <div className="rounded-md border border-[var(--ai-border)]/70 bg-white/80 px-3 py-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                            <span className="font-semibold text-[var(--ai)]">
                              Por que alterar:{' '}
                            </span>
                            {getMetaAiReason(table, m, idx)}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {m.pending && (
                          <button
                            type="button"
                            onClick={() => onAcceptMeta(idx)}
                            className="h-8 px-3 rounded-md bg-[var(--ai)] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap"
                          >
                            <Check size={13} />
                            Aceitar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditMeta(idx)}
                          className="h-8 px-3 rounded-md border border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                        >
                          <Pencil size={12} />
                          Editar
                        </button>
                        {m.pending && (
                          <button
                            type="button"
                            onClick={() => onRejectMeta(idx)}
                            className="h-8 px-3 rounded-md border border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                          >
                            <X size={13} />
                            Rejeitar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Columns Table + Sticky Evidence Side Inspector */}
          <div className="flex flex-col xl:flex-row gap-6 items-start">
            <section
              aria-label="Colunas da tabela"
              className="flex-1 min-w-0 w-full bg-white border border-[var(--border-default)] rounded-xl overflow-hidden"
            >
              {/* Column Filter Bar */}
              <div className="px-6 py-4 border-b border-[var(--border-default)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 border border-[var(--border-default)] rounded-lg bg-white px-3 h-9 w-60 text-[var(--text-secondary)] focus-within:border-[var(--brand)]">
                    <Search size={14} className="shrink-0" />
                    <input
                      type="search"
                      value={colSearch}
                      onChange={(e) => setColSearch(e.target.value)}
                      placeholder="Filtrar colunas..."
                      aria-label="Filtrar colunas"
                      className="w-full bg-transparent outline-none text-[13px] text-[var(--text-primary)]"
                    />
                  </label>

                  <div className="flex flex-wrap items-center bg-[#ede9e1] p-1 rounded-lg text-[12.5px]">
                    {(
                      [
                        { id: 'all', label: `Todas (${table.fields.length})` },
                        { id: 'pending', label: `Pendentes (${pendingColsCount})` },
                        {
                          id: 'discrepancy',
                          label: `Com divergência (${tableDiscrepancies.length})`,
                        },
                        { id: 'approved', label: 'Aprovadas' },
                        { id: 'reviewed', label: 'Revisadas' },
                        { id: 'rejected', label: 'Rejeitadas' },
                        { id: 'context', label: `No contexto (${inContextCount})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setColFilter(f.id)}
                        className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          colFilter === f.id
                            ? 'bg-white text-[var(--text-primary)] font-semibold shadow-xs'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToGovSection('context')}
                  className="text-[12.5px] font-medium text-[var(--brand)] hover:underline whitespace-nowrap"
                >
                  Gerenciar contexto e PII →
                </button>
              </div>

              {/* Column Review Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-canvas)] text-[12px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                      <th className="py-2.5 pl-6 pr-3">Coluna</th>
                      <th className="py-2.5 px-3">Tipo</th>
                      <th className="py-2.5 px-3">Descrição & Revisão</th>
                      <th className="py-2.5 px-3">Estado</th>
                      <th className="py-2.5 pl-3 pr-6 text-right">Detalhe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)] text-[13.5px]">
                    {filteredColumns.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-[var(--text-secondary)] text-[13.5px]"
                        >
                          Nenhuma coluna corresponde aos filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      filteredColumns.map(({ field, index }) => {
                        const isSelected = selectedColIndex === index;
                        const hasDiscrepancy = discrepancyColSet.has(index);
                        const isPk = index === 0;
                        const roleInfo = getFieldRoleInfo(table, field, index);
                        const isExposedPii = !isPk && table.on && field.on && isPiiLevel(field.pii);

                        return (
                          <tr
                            key={field.name}
                            onClick={() => onSelectColIndex(index)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[var(--info-subtle)]'
                                : hasDiscrepancy
                                ? 'bg-[#fffdf2] hover:bg-[var(--warning-subtle)]/40'
                                : 'hover:bg-[var(--bg-canvas)]/70'
                            }`}
                          >
                            <td className="py-3.5 pl-6 pr-3 align-top">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <code className="font-mono-code font-medium text-[var(--text-primary)]">
                                  {field.name}
                                </code>
                                {isPk && <PrimaryKeyBadge compact />}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                                {roleInfo.role === 'fk' ? (
                                  <span className="inline-flex items-center gap-1 font-medium text-[var(--brand)]">
                                    <Link2 size={11} className="shrink-0" />
                                    {roleInfo.shortLabel}
                                  </span>
                                ) : roleInfo.role === 'status' ? (
                                  <span className="font-medium text-[var(--warning)]">
                                    {roleInfo.shortLabel}
                                  </span>
                                ) : roleInfo.role === 'pii' ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <span className="font-medium text-[var(--warning)]">
                                      {roleInfo.shortLabel}
                                    </span>
                                    {isExposedPii ? (
                                      <span className="px-1.5 py-0.2 rounded bg-[var(--danger-subtle)] border border-[var(--danger-border)] text-[var(--danger)] text-[10.5px] font-semibold">
                                        no contexto IA
                                      </span>
                                    ) : (
                                      <span className="text-[var(--text-secondary)]">
                                        · fora do contexto
                                      </span>
                                    )}
                                  </span>
                                ) : roleInfo.role === 'pk' ? (
                                  <span className="text-[var(--text-secondary)]">
                                    Chave primária estrutural
                                  </span>
                                ) : (
                                  <span className="text-[var(--text-secondary)]">
                                    {roleInfo.shortLabel}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-3 align-top whitespace-nowrap">
                              <code className="font-mono-code text-[12.5px] text-[var(--text-secondary)]">
                                {field.type}
                              </code>
                              {field.type === 'timestamptz' && (
                                <div className="text-[11.5px] font-mono-code text-[var(--text-secondary)] mt-0.5">
                                  lake: text
                                </div>
                              )}
                            </td>

                            <td
                              className="py-3.5 px-3 align-top max-w-[420px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {field.pending ? (
                                <div
                                  className={`rounded-lg p-3 border space-y-2.5 ${
                                    hasDiscrepancy
                                      ? 'border-[var(--warning-border)] bg-[var(--warning-subtle)]/75'
                                      : 'border-[var(--ai-border)] bg-[var(--ai-subtle)]'
                                  }`}
                                >
                                  <div className="flex items-start gap-2 text-[13px] text-[var(--text-primary)] leading-relaxed">
                                    <Sparkles
                                      size={14}
                                      className="text-[var(--ai)] shrink-0 mt-0.5"
                                    />
                                    <span>{field.desc}</span>
                                  </div>
                                  <div
                                    className={`rounded-md px-2.5 py-1.5 text-[11.5px] leading-relaxed border ${
                                      hasDiscrepancy
                                        ? 'bg-white/90 border-[var(--warning-border)]/80 text-[var(--text-secondary)]'
                                        : 'bg-white/80 border-[var(--ai-border)]/70 text-[var(--text-secondary)]'
                                    }`}
                                  >
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      Por que alterar:{' '}
                                    </span>
                                    {getFieldAiReason(table, field)}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => onAcceptCol(index)}
                                      className="h-7 px-2.5 rounded-md bg-white border border-[var(--border-default)] text-[var(--brand)] text-[12px] font-semibold hover:bg-[var(--brand-subtle)]"
                                    >
                                      Aceitar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onEditCol(index)}
                                      className="h-7 px-2.5 rounded-md bg-white border border-[var(--border-default)] text-[var(--text-primary)] text-[12px] font-medium hover:bg-[var(--hover-neutral)]"
                                    >
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onRejectCol(index)}
                                      className="h-7 px-2.5 rounded-md bg-white border border-[var(--border-default)] text-[var(--text-secondary)] text-[12px] font-medium hover:bg-[var(--hover-neutral)]"
                                    >
                                      Rejeitar
                                    </button>
                                    {hasDiscrepancy && (
                                      <button
                                        type="button"
                                        onClick={() => onSelectColIndex(index)}
                                        className="ml-auto h-7 px-2.5 rounded-md bg-[var(--warning)] text-white text-[11.5px] font-semibold"
                                      >
                                        Ver evidência
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  title="Editar descrição"
                                  onClick={() => onEditCol(index)}
                                  className="text-left text-[13px] text-[var(--text-primary)] hover:underline line-clamp-2 leading-relaxed"
                                >
                                  {field.desc ? (
                                    field.desc
                                  ) : (
                                    <span className="italic text-[var(--text-secondary)]">
                                      Não informado
                                    </span>
                                  )}
                                </button>
                              )}
                            </td>

                            <td className="py-3.5 px-3 align-top">
                              <div className="flex flex-col items-start gap-1.5">
                                <ReviewStatusBadge
                                  status={field.status}
                                  pending={field.pending}
                                  compact
                                />
                                {hasDiscrepancy && <DiscrepancyBadge compact />}
                              </div>
                            </td>

                            <td className="py-3.5 pl-3 pr-6 align-top text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectColIndex(index);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12.5px] font-medium text-[var(--brand)] hover:bg-[var(--brand-subtle)] whitespace-nowrap"
                              >
                                {isSelected ? 'Aberto' : 'Evidências'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {selectedColIndex !== null && table.fields[selectedColIndex] && (
              <ColumnDetailPanel
                table={table}
                colIndex={selectedColIndex}
                onClose={() => onSelectColIndex(null)}
                onSelectCol={(idx) => onSelectColIndex(idx)}
                onAcceptCol={onAcceptCol}
                onEditCol={onEditCol}
                onRejectCol={onRejectCol}
                onChangeColPii={onChangeColPii}
                onToggleColContext={onToggleColContext}
                onLoadData={() => onSync(true)}
                onGoGovernance={() => jumpToGovSection('context')}
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DADOS */}
      {activeTab === 'data' && (
        <section className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
          {table.n === 0 ? (
            <div className="flex flex-col items-center justify-center p-14 text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)] mb-3.5">
                <Database size={22} />
              </div>
              <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                Sem dados disponíveis
              </h3>
              <p className="text-[13.5px] text-[var(--text-secondary)] max-w-md mt-1.5 leading-relaxed">
                Esta tabela possui 0 registros carregados no lake. Carregue os dados da origem para
                visualizar linhas e estatísticas.
              </p>
              <button
                type="button"
                onClick={() => onSync(true)}
                className="mt-5 h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:brightness-95"
              >
                <Play size={14} />
                Carregar dados
              </button>
            </div>
          ) : (
            <>
              <div className="px-6 py-4 border-b border-[var(--border-default)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2 border border-[var(--border-default)] rounded-lg bg-white px-3 h-9 w-64 text-[var(--text-secondary)] focus-within:border-[var(--brand)]">
                  <Search size={14} />
                  <input
                    id="filterRows"
                    type="search"
                    value={rowSearch}
                    onChange={(e) => {
                      setRowSearch(e.target.value);
                      setPage(0);
                    }}
                    placeholder="Filtrar linhas..."
                    className="w-full bg-transparent outline-none text-[13px] text-[var(--text-primary)]"
                  />
                </label>

                <p className="text-[12.5px] text-[var(--text-secondary)] tabular-nums">
                  {fmtNumber(filteredAndSortedRows.length)} linhas · mostrando{' '}
                  {filteredAndSortedRows.length ? pageStart + 1 : 0}–
                  {Math.min(pageStart + 50, filteredAndSortedRows.length)}
                </p>
              </div>

              <div className="custom-scroll overflow-x-auto">
                <table className="min-w-full w-max border-collapse text-left">
                  <thead>
                    <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-default)]">
                      {table.fields.map((f, idx) => (
                        <th key={f.name} className="py-2.5 px-3.5 first:pl-6 last:pr-6">
                          <button
                            type="button"
                            onClick={() => {
                              if (sortCol === idx) {
                                setSortDir((d) => (d === 1 ? -1 : 1));
                              } else {
                                setSortCol(idx);
                                setSortDir(1);
                              }
                              setPage(0);
                            }}
                            className="font-mono-code text-[12px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <span>{f.name}</span>
                            {sortCol === idx ? (
                              sortDir === 1 ? (
                                <ArrowUp size={12} />
                              ) : (
                                <ArrowDown size={12} />
                              )
                            ) : (
                              <ArrowUpDown size={12} className="opacity-50" />
                            )}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)] text-[12.5px]">
                    {pageRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={table.fields.length}
                          className="p-8 text-[var(--text-secondary)]"
                        >
                          Nenhuma linha encontrada.
                        </td>
                      </tr>
                    ) : (
                      pageRows.map((row, rIdx) => (
                        <tr
                          key={pageStart + rIdx}
                          className="hover:bg-[var(--bg-canvas)]/70 transition-colors"
                        >
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className="py-2.5 px-3.5 first:pl-6 last:pr-6 text-[var(--text-primary)] whitespace-nowrap"
                            >
                              {val == null ? (
                                <i className="text-[var(--text-secondary)]">— (nulo)</i>
                              ) : (
                                String(val)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-3 border-t border-[var(--border-default)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--text-secondary)]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-nums">
                    Página {safePage + 1} de {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[var(--text-primary)]"
                  >
                    <code className="font-mono-code text-[12px]">{refName}</code>
                    <Copy size={12} className="text-[var(--text-secondary)]" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="h-8 px-3 rounded-lg border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[var(--text-primary)] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
                  >
                    <ChevronLeft size={13} />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={safePage + 1 >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="h-8 px-3 rounded-lg border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[var(--text-primary)] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
                  >
                    Próximo
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 3: PERFIL */}
      {activeTab === 'profile' && (
        <section className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
          {table.n === 0 ? (
            <div className="flex flex-col items-center justify-center p-14 text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)] mb-3.5">
                <Database size={22} />
              </div>
              <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                Sem dados disponíveis
              </h3>
              <p className="text-[13.5px] text-[var(--text-secondary)] max-w-md mt-1.5 leading-relaxed">
                Nenhuma linha disponível para análise.
              </p>
              <button
                type="button"
                onClick={() => onSync(true)}
                className="mt-5 h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:brightness-95"
              >
                <Play size={14} />
                Carregar dados
              </button>
            </div>
          ) : (
            <div>
              <p className="px-6 py-4 border-b border-[var(--border-default)] text-[13.5px] text-[var(--text-secondary)] tabular-nums">
                Perfil lido ontem, em {fmtNumber(table.n)} linhas. A plataforma lê de novo quando a
                tabela muda.
              </p>
              <div className="custom-scroll overflow-x-auto">
                <table className="w-full min-w-[960px] table-fixed border-collapse text-left">
                  <thead>
                    <tr className="bg-[var(--bg-canvas)] text-[12px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                      <th className="py-2.5 pl-6 pr-2 w-[24%]">Coluna</th>
                      <th className="py-2.5 px-2 w-[8.5%]">Tipo</th>
                      <th className="py-2.5 px-2 w-[13%]">Preenchida</th>
                      <th className="py-2.5 px-2 w-[10%]">Distintos</th>
                      <th className="py-2.5 px-2 w-[21.5%]">Estatísticas</th>
                      <th className="py-2.5 pl-2 pr-6 w-[23%]">Valores</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)] text-[13px] align-top">
                    {profileRows.map(({ field, idx, evidence }) => {
                      const hasDiscrepancy = evidence.discrepancy?.hasDiscrepancy;
                      return (
                        <tr
                          key={field.name}
                          className={
                            hasDiscrepancy
                              ? 'bg-[#fffdf2]'
                              : 'hover:bg-[var(--bg-canvas)]/70 transition-colors'
                          }
                        >
                          <td className="py-3.5 pl-6 pr-2 truncate">
                            <div className="flex items-center gap-1.5">
                              <code className="font-mono-code text-[13px] text-[var(--text-primary)] truncate">
                                {field.name}
                              </code>
                              {hasDiscrepancy && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onTabChange('overview');
                                    onSelectColIndex(idx);
                                  }}
                                  title="Ver divergência na revisão"
                                  className="text-[var(--warning)] shrink-0"
                                >
                                  <AlertTriangle size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-2 text-[var(--text-secondary)]">
                            {evidence.semanticType}
                          </td>
                          <td className="py-3.5 px-2">
                            <div className="flex items-center gap-2 tabular-nums">
                              <span className="w-14 h-2 rounded-full bg-[#ede8df] overflow-hidden shrink-0">
                                <span
                                  className={`block h-full rounded-full ${
                                    hasDiscrepancy ? 'bg-[var(--warning)]' : 'bg-[#7c80e6]'
                                  }`}
                                  style={{ width: `${evidence.fillRate}%` }}
                                />
                              </span>
                              <span>{pctFormat(evidence.fillRate)}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-2 tabular-nums">
                            <span>{fmtNumber(evidence.distinctCount)}</span>
                            {evidence.isUnique && (
                              <small className="ml-1.5 px-1.5 py-0.5 border border-[var(--border-default)] rounded text-[11px] text-[var(--text-secondary)]">
                                única
                              </small>
                            )}
                          </td>
                          <td className="py-3.5 px-2 text-[12.5px] text-[var(--text-secondary)]">
                            {evidence.numericStats ? (
                              <div className="space-y-1 tabular-nums">
                                <div>
                                  mín{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.numericStats.min.toLocaleString('pt-BR', {
                                      maximumFractionDigits: 2,
                                    })}
                                  </code>
                                </div>
                                <div>
                                  máx{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.numericStats.max.toLocaleString('pt-BR', {
                                      maximumFractionDigits: 2,
                                    })}
                                  </code>
                                </div>
                                <div>
                                  média{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.numericStats.mean.toLocaleString('pt-BR', {
                                      maximumFractionDigits: 2,
                                    })}
                                  </code>
                                </div>
                                <div>
                                  mediana{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.numericStats.median.toLocaleString('pt-BR', {
                                      maximumFractionDigits: 2,
                                    })}
                                  </code>
                                </div>
                              </div>
                            ) : evidence.dateStats ? (
                              <div className="space-y-1">
                                <div>
                                  mín{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.dateStats.min}
                                  </code>
                                </div>
                                <div>
                                  máx{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.dateStats.max}
                                  </code>
                                </div>
                                <div>
                                  mais recente{' '}
                                  <code className="font-mono-code text-[var(--text-primary)]">
                                    {evidence.dateStats.recentLabel}
                                  </code>
                                </div>
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="py-3.5 pl-2 pr-6">
                            {evidence.filledCount > 0 &&
                            !evidence.isUnique &&
                            !evidence.numericStats &&
                            !evidence.dateStats ? (
                              <div className="flex flex-wrap gap-1.5 items-center">
                                {evidence.topValues.map((tv) => (
                                  <span
                                    key={tv.value}
                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[12px] text-[var(--text-secondary)]"
                                  >
                                    <code className="font-mono-code text-[var(--text-primary)]">
                                      {tv.value}
                                    </code>
                                    <span className="tabular-nums">{pctFormat(tv.pct)}</span>
                                  </span>
                                ))}
                                {evidence.distinctCount > 5 && (
                                  <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                                    +{evidence.distinctCount - 5}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[var(--text-secondary)]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: SEMÂNTICA */}
      {activeTab === 'semantics' && (
        <section className="border border-[var(--border-default)] rounded-xl p-6 bg-white">
          <div className="flex items-center gap-2.5 mb-2.5">
            <BookOpenText size={18} className="text-[var(--text-secondary)]" />
            <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">Semântica</h3>
          </div>
          <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed">
            Nenhum termo, métrica ou consulta verificada aponta para esta tabela.{' '}
            <button
              type="button"
              onClick={() => onToast('A Camada Semântica fica fora do catálogo.')}
              className="text-[var(--brand)] font-medium hover:underline inline"
            >
              Abrir a Camada Semântica
            </button>
          </p>
        </section>
      )}

      {/* TAB 5: LINHAGEM */}
      {activeTab === 'lineage' && (
        <div className="space-y-5">
          <section className="border border-[var(--border-default)] rounded-xl p-6 bg-white">
            <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mb-5">
              Linhagem de dados
            </h3>
            <div className="overflow-x-auto pb-2">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_1.07fr_1fr] gap-4 md:gap-x-[44px] items-center min-w-[640px]">
                <div className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Fontes
                </div>
                <div className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Esta tabela
                </div>
                <div className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Alimenta
                </div>

                <div>
                  {table.source ? (
                    <button
                      type="button"
                      onClick={() => onSelectTable(table.source!.id)}
                      className="w-full border border-[var(--border-default)] rounded-lg p-3.5 flex items-center gap-3 text-left hover:bg-[var(--bg-canvas)] hover:border-[var(--brand)] transition-colors"
                    >
                      <BrandIcon group={table.source.g} size={18} />
                      <div className="flex-1 min-w-0">
                        <code className="font-mono-code text-[13px] text-[var(--text-primary)] block truncate">
                          {displayTableName(table.source)}
                        </code>
                        <p className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                          {fmtNumber(table.source.n)} linhas
                        </p>
                      </div>
                      <span className="text-[12px] text-[var(--text-secondary)]">
                        {table.source.l.toLowerCase()}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectGroup('Raw', table.g, 'schema')}
                      className="w-full border border-[var(--border-default)] rounded-lg p-3.5 flex items-center gap-3 text-left hover:bg-[var(--bg-canvas)] hover:border-[var(--brand)] transition-colors"
                    >
                      <BrandIcon group={table.g} size={18} />
                      <div className="flex-1 min-w-0">
                        <code className="font-mono-code text-[13px] text-[var(--text-primary)] block truncate">
                          {table.g}
                        </code>
                      </div>
                      <span className="text-[12px] text-[var(--text-secondary)]">conector</span>
                    </button>
                  )}
                </div>

                <div
                  className={`lineage-link-in ${
                    feedsTables.length > 0 ? 'lineage-link-out' : ''
                  }`}
                >
                  <div className="w-full border border-[#969aff] bg-[#f5f5ff] rounded-lg p-3.5 flex items-center gap-3 text-left">
                    {table.source ? (
                      <Workflow size={18} className="text-[var(--brand)] shrink-0" />
                    ) : (
                      <BrandIcon group={table.g} size={18} />
                    )}
                    <div className="flex-1 min-w-0">
                      <code className="font-mono-code text-[13px] font-semibold text-[var(--text-primary)] block truncate">
                        {displayTableName(table)}
                      </code>
                      <p className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                        {fmtNumber(table.n)} linhas · {table.fields.length} colunas
                      </p>
                    </div>
                    <span className="text-[12px] font-semibold text-[var(--brand)]">
                      {table.l.toLowerCase()}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {feedsTables.length > 0 ? (
                    feedsTables.map((downstream) => (
                      <button
                        key={downstream.id}
                        type="button"
                        onClick={() => onSelectTable(downstream.id)}
                        className="w-full border border-[var(--border-default)] rounded-lg p-3.5 flex items-center gap-3 text-left hover:bg-[var(--bg-canvas)] hover:border-[var(--brand)] transition-colors"
                      >
                        <Workflow size={18} className="text-[var(--text-secondary)] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <code className="font-mono-code text-[13px] text-[var(--text-primary)] block truncate">
                            {displayTableName(downstream)}
                          </code>
                          <p className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                            {fmtNumber(downstream.n)} linhas
                          </p>
                        </div>
                        <span className="text-[12px] text-[var(--text-secondary)]">
                          {downstream.l.toLowerCase()}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="text-[var(--text-secondary)] text-[14px] px-2">—</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {(table.name === 'contacts' || table.name === 'orders' || table.name === 'payments') && (
            <section className="border border-[var(--border-default)] rounded-xl p-6 bg-white space-y-4">
              <div>
                <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  Relacionamentos no fluxo Contatos → Pedidos → Pagamentos
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                  Chaves recomendadas para responder quais contatos realmente compraram e pagaram,
                  evitando cruzamentos ambíguos por e-mail.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(
                  [
                    {
                      name: 'contacts',
                      group: 'HubSpot' as ConnectorGroup,
                      title: 'Contatos (CRM)',
                      icon: <Users size={15} className="text-[var(--brand)]" />,
                      joinInfo: 'PK: id · Referenciada por orders.contact_id',
                    },
                    {
                      name: 'orders',
                      group: 'Shopify' as ConnectorGroup,
                      title: 'Pedidos (Loja Virtual)',
                      icon: <ShoppingBag size={15} className="text-[var(--brand)]" />,
                      joinInfo: 'FK: contact_id → contacts.id · Status: order_status',
                    },
                    {
                      name: 'payments',
                      group: 'Stripe' as ConnectorGroup,
                      title: 'Pagamentos (Financeiro)',
                      icon: <CreditCard size={15} className="text-[var(--brand)]" />,
                      joinInfo: 'FK: order_id → orders.id · Filtro: payment_status = "paid"',
                    },
                  ] as const
                ).map((rel) => {
                  const targetTable = allTables.find(
                    (t) => t.l === table.l && t.g === rel.group && t.name === rel.name
                  );
                  const isCurrent = table.name === rel.name;
                  return (
                    <button
                      key={rel.name}
                      type="button"
                      disabled={!targetTable || isCurrent}
                      onClick={() => targetTable && onSelectTable(targetTable.id)}
                      className={`rounded-lg border p-4 text-left space-y-2 transition-colors ${
                        isCurrent
                          ? 'border-[var(--brand)] bg-[var(--brand-subtle)]/70'
                          : 'border-[var(--border-default)] bg-[var(--bg-canvas)]/55 hover:border-[var(--brand)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-primary)]">
                          {rel.icon}
                          <span>{rel.title}</span>
                        </span>
                        {isCurrent ? (
                          <span className="text-[11px] font-semibold text-[var(--brand)]">
                            Atual
                          </span>
                        ) : (
                          <ArrowRight size={13} className="text-[var(--brand)]" />
                        )}
                      </div>
                      <code className="block font-mono-code text-[12.5px] font-semibold text-[var(--text-primary)]">
                        {rel.group.toLowerCase()}.{rel.name}
                      </code>
                      <p className="text-[12px] font-mono-code text-[var(--text-secondary)]">
                        {rel.joinInfo}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 6: CARGA */}
      {activeTab === 'load' && (
        <section className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="p-6 border-b border-[var(--border-default)]">
            <div className="flex items-center gap-2 mb-1">
              <SlidersHorizontal size={17} className="text-[var(--text-secondary)]" />
              <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                Configuração da carga
              </h3>
            </div>
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              {table.l === 'Clean'
                ? 'Define como esta tabela clean é atualizada a partir da origem raw: tudo de novo a cada execução ou só o que mudou desde a última.'
                : 'Define como esta tabela raw é carregada da origem: tudo de novo a cada carga ou só o que mudou desde a última.'}
            </p>
          </div>

          <div className="p-6 border-b border-[var(--border-default)] space-y-4">
            <strong className="text-[13px] font-semibold text-[var(--text-primary)] block">
              Modo
            </strong>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  {
                    inc: false,
                    title: 'Carga completa',
                    desc:
                      table.l === 'Clean'
                        ? 'Na próxima atualização, substitui todos os dados da tabela clean pelos dados atuais da tabela raw de origem.'
                        : 'Na próxima carga, substitui todos os dados da tabela raw pelos dados atuais da origem.',
                    icon: <RefreshCw size={20} />,
                  },
                  {
                    inc: true,
                    title: 'Incremental',
                    desc: 'Carrega alterações após o cursor e atualiza as linhas pela chave primária. Registros apagados na origem saem na limpeza agendada.',
                    icon: <TrendingUp size={20} />,
                  },
                ] as const
              ).map((opt) => {
                const chosen = isIncremental === opt.inc;
                return (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={() => onUpdateLoadDraft(opt.inc)}
                    className={`p-4 rounded-lg border text-left flex items-start gap-3 transition-colors ${
                      chosen
                        ? 'border-[var(--brand)] bg-[#f5f5fe]'
                        : 'border-[var(--border-default)] bg-white hover:bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <span
                      className={chosen ? 'text-[var(--brand)]' : 'text-[var(--text-secondary)]'}
                    >
                      {opt.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <b className="text-[14px] text-[var(--text-primary)] block">{opt.title}</b>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {opt.desc}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        chosen
                          ? 'bg-[var(--brand)] border-[var(--brand)] text-white'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-default)]'
                      }`}
                    >
                      {chosen && <Check size={13} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {isIncremental && (
              <div className="pt-2 flex flex-wrap items-center gap-3 text-[13px]">
                <span className="text-[var(--text-primary)] font-medium">Coluna de cursor</span>
                <select
                  value={selectedCursor}
                  onChange={(e) => onUpdateLoadDraft(isIncremental, e.target.value)}
                  className="h-9 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  {table.fields.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <span className="text-[var(--text-secondary)]">
                  Chave primária{' '}
                  <code className="font-mono-code text-[var(--text-primary)]">id</code>
                </span>
              </div>
            )}
          </div>

          <div className="px-6 py-4 flex justify-end bg-[var(--bg-canvas)]">
            <button
              type="button"
              disabled={!hasLoadChanges}
              onClick={onSaveLoadConfig}
              className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium hover:brightness-95 disabled:opacity-50"
            >
              Salvar configuração da carga
            </button>
          </div>
        </section>
      )}

      {/* TAB 7: ACESSO */}
      {activeTab === 'access' && (
        <div className="space-y-5">
          <div className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 bg-white border-b border-[var(--border-default)]">
              <div className="flex items-center gap-2.5">
                <b className="text-[15px] text-[var(--text-primary)]">Permissões</b>
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--text-secondary)]">
                  <Link2 size={13} />
                  {inherited ? 'Herdada do conector' : 'Própria da tabela'}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenGrantModal}
                className="h-9 px-3.5 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:brightness-95 whitespace-nowrap"
              >
                <Plus size={15} />
                Conceder acesso
              </button>
            </div>

            <div className="px-6 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <p className="text-[var(--text-secondary)]">
                Conector:{' '}
                {connectorAccess.rules.length
                  ? connectorAccess.rules.map((a) => a.person).join(', ')
                  : 'todos'}{' '}
                › Linhas: {connectorAccess.rules[0]?.scope || 'Todos os registros'}
              </p>
              <button
                type="button"
                onClick={() => onSelectGroup(table.l, table.g, 'access')}
                className="text-[var(--brand)] font-medium inline-flex items-center gap-1 hover:underline whitespace-nowrap"
              >
                Editar acesso do conector
                <ArrowUpRight size={14} />
              </button>
            </div>

            {tableAccess.rules.length > 0 ? (
              <div className="divide-y divide-[var(--border-default)]">
                {tableAccess.rules.map((rule, rIdx) => (
                  <div
                    key={`${rule.person}-${rIdx}`}
                    className="px-6 py-3 flex items-center justify-between gap-4 text-[13px]"
                  >
                    <span className="font-medium text-[var(--text-primary)]">{rule.person}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-[var(--text-secondary)]">{rule.scope}</span>
                      <button
                        type="button"
                        title="Remover permissão"
                        aria-label={`Remover permissão de ${rule.person}`}
                        onClick={() => onRevokeRule(rIdx)}
                        className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--danger)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-6 py-4 text-[13px] text-[var(--text-secondary)]">
                Sem permissão própria: a tabela segue o conector.
              </p>
            )}
          </div>

          <details className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <summary className="px-6 py-4 text-[14px] cursor-pointer hover:bg-[var(--bg-canvas)] font-medium">
              <b>Quem pode ler</b>{' '}
              <span className="ml-2 text-[13px] text-[var(--text-secondary)] font-normal tabular-nums">
                {readers.length} pessoas{' '}
                {inherited ? `· ${readers.length} pelo conector` : ''}
              </span>
            </summary>
            <div className="divide-y divide-[var(--border-default)] border-t border-[var(--border-default)]">
              {readers.map((person) => (
                <div
                  key={person}
                  className="px-6 py-3 flex items-center justify-between text-[13px]"
                >
                  <span className="text-[var(--text-primary)]">{person}</span>
                  <span className="text-[var(--text-secondary)]">
                    {inherited ? 'Pelo conector' : 'Acesso direto'}
                  </span>
                </div>
              ))}
            </div>
          </details>

          <details className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <summary className="px-6 py-4 text-[14px] cursor-pointer hover:bg-[var(--bg-canvas)] font-medium">
              <b>Histórico de alterações</b>{' '}
              <span className="ml-2 text-[13px] text-[var(--text-secondary)] font-normal tabular-nums">
                ({tableAccess.history.length})
              </span>
            </summary>
            <div className="divide-y divide-[var(--border-default)] border-t border-[var(--border-default)]">
              {tableAccess.history.length > 0 ? (
                tableAccess.history.map((entry, idx) => (
                  <p key={idx} className="px-6 py-3 text-[13px] text-[var(--text-secondary)]">
                    {entry} · agora
                  </p>
                ))
              ) : (
                <p className="px-6 py-4 text-[13px] text-[var(--text-secondary)]">
                  Nenhuma alteração registrada.
                </p>
              )}
            </div>
          </details>
        </div>
      )}

      {/* TAB 8: PII & CONTEXTO (Collapsible Governance + Final AI Preparation Verification) */}
      {activeTab === 'governance' && (
        <div className="space-y-4">
          {/* Governance Pillars Separation Notice */}
          <div className="rounded-xl border border-[var(--border-default)] bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <div className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Separação de governança:</strong>{' '}
              <span className="font-medium text-[var(--text-primary)]">Classificação PII</span>{' '}
              define sensibilidade e mascaramento ·{' '}
              <span className="font-medium text-[var(--text-primary)]">Contexto para IA</span>{' '}
              define o que o agente enxerga ·{' '}
              <span className="font-medium text-[var(--text-primary)]">Acesso</span> define quem lê
              na plataforma.
            </div>
            <button
              type="button"
              onClick={() => onTabChange('access')}
              className="text-[var(--brand)] font-medium hover:underline whitespace-nowrap"
            >
              Ver permissões na aba Acesso →
            </button>
          </div>

          {/* 8A. Collapsible: Classificação de Dados (PII) */}
          <section
            ref={(el) => {
              govSectionRefs.current.pii = el;
            }}
            className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={openGovSections.pii}
              onClick={() => toggleGovSection('pii')}
              className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[var(--bg-canvas)]/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ShieldAlert size={18} className="text-[var(--brand)] shrink-0" />
                <div>
                  <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                    Classificação de Dados (PII)
                  </h3>
                  <p className="text-[12.5px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                    {piiActiveCount} de {table.fields.length} colunas marcadas com PII ou
                    mascaramento
                  </p>
                </div>
              </div>
              <ChevronDown
                size={18}
                className={`text-[var(--text-secondary)] transition-transform ${
                  openGovSections.pii ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openGovSections.pii && (
              <div className="border-t border-[var(--border-default)] p-6 space-y-4">
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Define o nível de sensibilidade e mascaramento de cada coluna. Colunas marcadas
                  como <strong>Mascarar</strong> exibem{' '}
                  <code className="font-mono-code">••••••••</code> em Dados e Perfil.
                </p>

                <div className="border border-[var(--border-default)] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-canvas)] text-[12px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <th className="py-2.5 pl-4 pr-3">Coluna</th>
                        <th className="py-2.5 px-3">Tipo</th>
                        <th className="py-2.5 px-3">Classificação atual</th>
                        <th className="py-2.5 pl-3 pr-4 text-right">Alterar PII</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-default)] text-[13px]">
                      {table.fields.map((field, idx) => {
                        const isPk = idx === 0;
                        return (
                          <tr key={field.name} className="hover:bg-[var(--bg-canvas)]/70">
                            <td className="py-3 pl-4 pr-3">
                              <div className="flex items-center gap-2">
                                <code className="font-mono-code font-medium text-[var(--text-primary)]">
                                  {field.name}
                                </code>
                                {isPk && <PrimaryKeyBadge compact />}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono-code text-[12.5px] text-[var(--text-secondary)]">
                              {field.type}
                            </td>
                            <td className="py-3 px-3">
                              {isPk ? (
                                <span className="text-[12.5px] text-[var(--text-secondary)]">
                                  — (Chave primária estrutural)
                                </span>
                              ) : (
                                <PiiBadge level={field.pii} />
                              )}
                            </td>
                            <td className="py-3 pl-3 pr-4 text-right">
                              {isPk ? (
                                <span className="text-[var(--text-secondary)]">—</span>
                              ) : (
                                <select
                                  aria-label={`PII de ${field.name}`}
                                  value={field.pii}
                                  onChange={(e) =>
                                    onChangeColPii(idx, e.target.value as PiiLevel)
                                  }
                                  className="h-8 w-[156px] px-2.5 text-[12.5px] rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                                >
                                  {PII_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* 8B. Collapsible: Contexto para IA & Conferência Final */}
          <section
            ref={(el) => {
              govSectionRefs.current.context = el;
            }}
            className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={openGovSections.context}
              onClick={() => toggleGovSection('context')}
              className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[var(--bg-canvas)]/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Layers size={18} className="text-[var(--brand)] shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                      Contexto para IA e Conferência Final
                    </h3>
                    {exposedPiiCols.length > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--danger-subtle)] border border-[var(--danger-border)] text-[var(--danger)] text-[11px] font-semibold">
                        <AlertTriangle size={11} />
                        {exposedEmailCols.length > 0
                          ? 'email ativo no contexto'
                          : `${exposedPiiCols.length} PII ativa`}
                      </span>
                    ) : table.aiPrepared ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--success-subtle)] border border-[var(--success-border)] text-[var(--success)] text-[11px] font-semibold">
                        <CheckCircle2 size={11} />
                        Preparada
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[12.5px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                    {inContextCount} de {table.fields.length} colunas ativas no contexto da IA ·{' '}
                    {excludedPiiCols.length} PII protegidas fora do contexto
                  </p>
                </div>
              </div>
              <ChevronDown
                size={18}
                className={`text-[var(--text-secondary)] transition-transform ${
                  openGovSections.context ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openGovSections.context && (
              <div className="border-t border-[var(--border-default)] p-6 space-y-5">
                {/* Live Counters Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
                    <div className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Ativas no contexto da IA
                    </div>
                    <div className="mt-1 text-[20px] font-semibold text-[var(--text-primary)] tabular-nums">
                      {inContextCount}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5">
                      visíveis para prompts e agentes
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
                    <div className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Fora do contexto
                    </div>
                    <div className="mt-1 text-[20px] font-semibold text-[var(--text-primary)] tabular-nums">
                      {outOfContextCount}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5">
                      excluídas do pacote da IA
                    </div>
                  </div>

                  <div className="rounded-lg border border-[var(--success-border)] bg-[var(--success-subtle)]/55 p-3.5">
                    <div className="text-[12px] font-medium text-[var(--success)]">
                      PII fora do contexto
                    </div>
                    <div className="mt-1 text-[20px] font-semibold text-[var(--success)] tabular-nums">
                      {excludedPiiCols.length}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {excludedPiiCols.length > 0
                        ? excludedPiiCols.map(({ field }) => field.name).join(', ')
                        : 'Nenhuma PII excluída'}
                    </div>
                  </div>

                  <div
                    className={`rounded-lg border p-3.5 ${
                      exposedPiiCols.length > 0
                        ? 'border-[var(--danger-border)] bg-[var(--danger-subtle)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div
                      className={`text-[12px] font-medium ${
                        exposedPiiCols.length > 0
                          ? 'text-[var(--danger)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      PII ativas no contexto
                    </div>
                    <div
                      className={`mt-1 text-[20px] font-semibold tabular-nums ${
                        exposedPiiCols.length > 0
                          ? 'text-[var(--danger)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {exposedPiiCols.length}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {exposedPiiCols.length > 0
                        ? exposedPiiCols.map(({ field }) => field.name).join(', ')
                        : 'Nenhuma PII exposta'}
                    </div>
                  </div>
                </div>

                {/* Blocking Alert if PII (especially email) is still active in AI context */}
                {exposedPiiCols.length > 0 && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-subtle)] p-4 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <AlertTriangle size={19} className="text-[var(--danger)] shrink-0 mt-0.5" />
                      <div className="space-y-1 text-[13px]">
                        <div className="font-semibold text-[var(--danger)]">
                          {exposedEmailCols.length > 0
                            ? `Alerta de bloqueio: ${exposedEmailCols
                                .map(({ field }) => field.name)
                                .join(', ')} está classificada como PII, mas ativa no contexto da IA`
                            : `Alerta de bloqueio: ${exposedPiiCols.length} coluna(s) PII ativa(s) no contexto da IA`}
                        </div>
                        <p className="text-[var(--text-primary)] leading-relaxed">
                          Colunas sensíveis atualmente incluídas:{' '}
                          <code className="font-mono-code font-semibold bg-white/80 px-1.5 py-0.5 rounded border border-[var(--danger-border)]">
                            {exposedPiiCols.map(({ field }) => field.name).join(', ')}
                          </code>
                          . Remova-as do contexto para liberar a conclusão da preparação para a IA.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {exposedEmailCols.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onRemovePiiFromContext(true)}
                          className="h-8 px-3 rounded-lg bg-[var(--danger)] text-white text-[12px] font-semibold hover:brightness-95 whitespace-nowrap"
                        >
                          Remover e-mail do contexto
                        </button>
                      )}
                      {exposedPiiCols.length > exposedEmailCols.length && (
                        <button
                          type="button"
                          onClick={() => onRemovePiiFromContext(false)}
                          className="h-8 px-3 rounded-lg border border-[var(--danger-border)] bg-white text-[var(--danger)] text-[12px] font-semibold hover:bg-red-50 whitespace-nowrap"
                        >
                          Remover todas as PII
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Filters & Bulk Controls */}
                <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center bg-[#ede9e1] p-1 rounded-lg text-[12px]">
                    {(
                      [
                        { id: 'all', label: `Todas (${table.fields.length})` },
                        { id: 'active', label: `Ativas no contexto (${inContextCount})` },
                        { id: 'inactive', label: `Fora do contexto (${outOfContextCount})` },
                        {
                          id: 'pii_excluded',
                          label: `PII fora do contexto (${excludedPiiCols.length})`,
                        },
                        ...(exposedPiiCols.length > 0
                          ? [
                              {
                                id: 'pii_exposed' as const,
                                label: `PII ativas (${exposedPiiCols.length})`,
                              },
                            ]
                          : []),
                      ] as const
                    ).map((flt) => (
                      <button
                        key={flt.id}
                        type="button"
                        onClick={() => setContextFilter(flt.id)}
                        className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          contextFilter === flt.id
                            ? 'bg-white text-[var(--text-primary)] font-semibold shadow-xs'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {flt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onBulkColContext(inContextCount <= 1)}
                    className="h-8 px-3.5 rounded-lg border border-[var(--border-default)] bg-white text-[var(--brand)] text-[12.5px] font-semibold hover:bg-[var(--brand-subtle)] whitespace-nowrap"
                  >
                    {inContextCount > 1
                      ? 'Remover todas do contexto'
                      : 'Adicionar todas ao contexto'}
                  </button>
                </div>

                <div className="rounded-lg border border-[#d6d9fb] bg-[var(--brand-subtle)] p-4 flex items-start gap-2.5 text-[13px] text-[var(--text-primary)]">
                  <Info size={16} className="text-[var(--brand)] shrink-0 mt-0.5" />
                  <div>
                    <strong>Regra estrutural da chave primária (PK):</strong> a coluna{' '}
                    <code className="font-mono-code font-semibold">{table.fields[0]?.name}</code>{' '}
                    permanece sempre no contexto para garantir que agentes e consultas consigam
                    identificar cada linha unicamente.
                    {!table.on && (
                      <span className="block mt-1 text-[var(--warning)] font-medium">
                        Esta tabela está marcada como &ldquo;Fora do contexto&rdquo; no cabeçalho.
                        Ative a tabela para expor suas colunas.
                      </span>
                    )}
                  </div>
                </div>

                <div className="border border-[var(--border-default)] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-canvas)] text-[12px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <th className="py-2.5 pl-4 pr-3">Coluna & Papel</th>
                        <th className="py-2.5 px-3">PII</th>
                        <th className="py-2.5 px-3">Descrição</th>
                        <th className="py-2.5 pl-3 pr-4 text-right">No contexto da IA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-default)] text-[13px]">
                      {filteredContextColumns.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-8 text-center text-[var(--text-secondary)] text-[13px]"
                          >
                            Nenhuma coluna corresponde ao filtro selecionado.
                          </td>
                        </tr>
                      ) : (
                        filteredContextColumns.map(({ field, index }) => {
                          const isPk = index === 0;
                          const active = table.on && field.on;
                          const roleInfo = getFieldRoleInfo(table, field, index);
                          const isExposedPii = !isPk && active && isPiiLevel(field.pii);
                          return (
                            <tr
                              key={field.name}
                              className={
                                isExposedPii
                                  ? 'bg-[var(--danger-subtle)]/55'
                                  : 'hover:bg-[var(--bg-canvas)]/70'
                              }
                            >
                              <td className="py-3 pl-4 pr-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <code className="font-mono-code font-medium text-[var(--text-primary)]">
                                    {field.name}
                                  </code>
                                  {isPk && <PrimaryKeyBadge compact />}
                                </div>
                                <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5">
                                  {roleInfo.shortLabel}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                {isPk ? (
                                  <span className="text-[12px] text-[var(--text-secondary)]">
                                    —
                                  </span>
                                ) : (
                                  <PiiBadge level={field.pii} />
                                )}
                              </td>
                              <td className="py-3 px-3 text-[13px] text-[var(--text-secondary)] max-w-md truncate">
                                {field.desc || 'Não informado'}
                              </td>
                              <td className="py-3 pl-3 pr-4 text-right">
                                <div className="inline-flex items-center gap-2.5">
                                  {isPk ? (
                                    <span className="text-[11.5px] text-[var(--brand)] font-medium">
                                      Obrigatória
                                    </span>
                                  ) : isExposedPii ? (
                                    <span className="text-[11.5px] text-[var(--danger)] font-semibold">
                                      PII exposta
                                    </span>
                                  ) : isPiiLevel(field.pii) ? (
                                    <span className="text-[11.5px] text-[var(--success)] font-medium">
                                      Protegida
                                    </span>
                                  ) : null}
                                  <button
                                    type="button"
                                    aria-label={`Contexto de ${field.name}`}
                                    aria-pressed={active}
                                    disabled={isPk || !table.on}
                                    onClick={() => onToggleColContext(index)}
                                    className={`w-9 h-5 rounded-full p-0.5 inline-flex items-center transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${
                                      active
                                        ? isExposedPii
                                          ? 'bg-[var(--danger)] justify-end'
                                          : 'bg-[var(--brand)] justify-end'
                                        : 'bg-[#bbb] justify-start'
                                    }`}
                                  >
                                    <span className="w-4 h-4 rounded-full bg-white" />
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

                {/* Pre-completion Checklist & Final Confirmation Trigger */}
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                        Checklist de pré-conclusão para a IA
                      </h4>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                        Confira os critérios de governança antes de gerar o pacote final da tabela.
                      </p>
                    </div>
                    {table.aiPrepared && exposedPiiCols.length === 0 && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--success-subtle)] border border-[var(--success-border)] text-[var(--success)] text-[12px] font-semibold">
                        <CheckCircle2 size={13} />
                        Preparação salva ({table.aiPreparedAt || 'agora'})
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
                    <div className="rounded-lg border border-[var(--border-default)] bg-white p-3 flex items-start gap-2.5">
                      {table.on ? (
                        <CheckCircle2 size={16} className="text-[var(--success)] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle size={16} className="text-[var(--warning)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          Tabela ativa no contexto da IA
                        </div>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          {table.on
                            ? `${inContextCount} colunas habilitadas para consulta pela IA.`
                            : 'Ative "No contexto" no cabeçalho para concluir.'}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`rounded-lg border p-3 flex items-start gap-2.5 ${
                        exposedPiiCols.length > 0
                          ? 'border-[var(--danger-border)] bg-[var(--danger-subtle)]'
                          : 'border-[var(--success-border)] bg-[var(--success-subtle)]/55'
                      }`}
                    >
                      {exposedPiiCols.length > 0 ? (
                        <AlertTriangle size={16} className="text-[var(--danger)] shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck size={16} className="text-[var(--success)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div
                          className={`font-semibold ${
                            exposedPiiCols.length > 0
                              ? 'text-[var(--danger)]'
                              : 'text-[var(--success)]'
                          }`}
                        >
                          Exclusão de e-mail e PII
                        </div>
                        <p className="text-[var(--text-primary)] mt-0.5">
                          {exposedPiiCols.length > 0
                            ? `Bloqueado: ${exposedPiiCols
                                .map(({ field }) => field.name)
                                .join(', ')} ainda está no contexto.`
                            : `Garantido: ${excludedPiiCols.length} colunas PII fora do contexto.`}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[var(--border-default)] bg-white p-3 flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="text-[var(--success)] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          Papéis e chaves mapeados
                        </div>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          Chaves primárias, ligações e status identificados na tabela.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[var(--border-default)] bg-white p-3 flex items-start gap-2.5">
                      {pendingColsCount === 0 ? (
                        <CheckCircle2 size={16} className="text-[var(--success)] shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles size={16} className="text-[var(--ai)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          Descrições revisadas
                        </div>
                        <p className="text-[var(--text-secondary)] mt-0.5 tabular-nums">
                          {confirmedColsCount} de {table.fields.length} confirmadas
                          {pendingColsCount > 0
                            ? ` · ${pendingColsCount} pendente(s) de revisão humana`
                            : ' · revisão completa'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-default)]">
                    <span className="text-[12px] text-[var(--text-secondary)]">
                      {exposedPiiCols.length > 0
                        ? 'Remova as colunas PII do contexto acima para habilitar a conclusão.'
                        : !table.on
                        ? 'Ative a tabela no contexto para visualizar e salvar o pacote final.'
                        : 'Tudo pronto para revisar o resumo exato que a IA receberá.'}
                    </span>

                    <button
                      type="button"
                      disabled={!table.on || exposedPiiCols.length > 0}
                      onClick={onOpenAiPrepModal}
                      className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:brightness-95 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <CheckCircle2 size={15} />
                      Concluir preparação para a IA
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </article>
  );
};
