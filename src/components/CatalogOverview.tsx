import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Database,
  Layers,
  Link2,
  PanelLeft,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Table2,
  Users,
} from 'lucide-react';
import {
  CONNECTOR_GROUPS,
  displayTableName,
  fmtNumber,
  getPendingCount,
  getTableDiscrepancies,
  isEmailFieldName,
  isPiiLevel,
} from '../data/catalogSeed';
import { ConnectorGroup, LayerType, TableItem, TableMainTab } from '../types/catalog';
import { BrandIcon } from './Icons';

interface CatalogOverviewProps {
  tables: TableItem[];
  collapsed: boolean;
  onShowTree: () => void;
  onSelectTable: (tableId: number, focusColIndex?: number, tab?: TableMainTab) => void;
  onSelectGroup: (
    layer: LayerType,
    group: ConnectorGroup,
    tab?: 'schema' | 'access' | 'consistency'
  ) => void;
  onToggleTableContextById: (tableId: number) => void;
  onLoadTableDataById: (tableId: number) => void;
  onSyncGroup: (layer: LayerType, group: ConnectorGroup, load: boolean) => void;
  onAcceptAllAi: () => void;
}

type QueueFilter = 'all' | 'discrepancies' | 'pending' | 'empty';

export const CatalogOverview: React.FC<CatalogOverviewProps> = ({
  tables,
  collapsed,
  onShowTree,
  onSelectTable,
  onSelectGroup,
  onToggleTableContextById,
  onLoadTableDataById,
  onSyncGroup,
  onAcceptAllAi,
}) => {
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');
  const [showAllQueue, setShowAllQueue] = useState(false);

  const stats = useMemo(() => {
    const raw = tables.filter((t) => t.l === 'Raw');
    const clean = tables.filter((t) => t.l === 'Clean');
    const totalPending = tables.reduce((acc, t) => acc + getPendingCount(t), 0);
    const tablesWithPending = tables.filter((t) => getPendingCount(t) > 0);
    const emptyTables = tables.filter((t) => t.n === 0);

    const discrepancies = tables.flatMap((t) =>
      getTableDiscrepancies(t).map((d) => ({ table: t, ...d }))
    );

    return {
      raw,
      clean,
      totalPending,
      tablesWithPending,
      emptyTables,
      discrepancies,
    };
  }, [tables]);

  const priorityRows = useMemo(() => {
    return tables
      .map((t) => {
        const pendingCount = getPendingCount(t);
        const discrepancies = getTableDiscrepancies(t);
        return { table: t, pendingCount, discrepancies };
      })
      .filter(({ table, pendingCount, discrepancies }) => {
        if (queueFilter === 'discrepancies') return discrepancies.length > 0;
        if (queueFilter === 'pending') return pendingCount > 0;
        if (queueFilter === 'empty') return table.n === 0;
        return discrepancies.length > 0 || pendingCount > 0 || table.n === 0;
      })
      .sort((a, b) => {
        if (b.discrepancies.length !== a.discrepancies.length) {
          return b.discrepancies.length - a.discrepancies.length;
        }
        if (b.pendingCount !== a.pendingCount) {
          return b.pendingCount - a.pendingCount;
        }
        return b.table.n - a.table.n;
      });
  }, [tables, queueFilter]);

  const visibleRows = showAllQueue ? priorityRows : priorityRows.slice(0, 12);

  const connectors = useMemo(
    () =>
      (['Raw', 'Clean'] as LayerType[]).flatMap((layer) =>
        CONNECTOR_GROUPS.map((group) => ({ layer, group }))
      ),
    []
  );

  const businessFlowTables = useMemo(() => {
    const contacts = tables.find(
      (t) => t.l === 'Raw' && t.g === 'HubSpot' && t.name === 'contacts'
    );
    const orders = tables.find(
      (t) => t.l === 'Raw' && t.g === 'Shopify' && t.name === 'orders'
    );
    const payments = tables.find(
      (t) => t.l === 'Raw' && t.g === 'Stripe' && t.name === 'payments'
    );
    return { contacts, orders, payments };
  }, [tables]);

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="bg-white border border-[var(--border-default)] rounded-xl p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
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
            <span>Catálogo de Dados</span>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-[var(--text-primary)]">Visão geral</span>
          </div>

          <h2 className="text-[20px] font-semibold text-[var(--text-primary)] tracking-[-0.35px]">
            Saúde do Catálogo e Fila de Revisão
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] max-w-2xl">
            Priorize divergências entre sugestões da IA e dados reais, controle quais tabelas
            entram no contexto e carregue dados antes de confirmar em lote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {stats.totalPending > 0 && (
            <button
              type="button"
              onClick={onAcceptAllAi}
              className="h-9 px-4 rounded-lg border border-[var(--ai-border)] bg-[var(--ai-subtle)] text-[var(--ai)] font-medium text-[13px] inline-flex items-center gap-2 hover:brightness-95 transition whitespace-nowrap shrink-0"
            >
              <Sparkles size={15} />
              {stats.totalPending === 1
                ? 'Ver 1 sugestão da IA'
                : `Ver as ${stats.totalPending} sugestões da IA`}
            </button>
          )}
        </div>
      </div>

      {/* Discrepancy Spotlight */}
      {stats.discrepancies.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--warning-border)] bg-[var(--warning-subtle)] p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <AlertTriangle size={20} className="text-[var(--warning)] shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <div className="text-[14px] font-semibold text-[var(--warning)]">
                {stats.discrepancies.length}{' '}
                {stats.discrepancies.length === 1
                  ? 'divergência detectada entre IA e dados observados'
                  : 'divergências detectadas entre IA e dados observados'}
              </div>
              <p className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                Em{' '}
                <strong className="font-mono-code font-semibold">
                  {stats.discrepancies[0].table.g.toLowerCase()}.
                  {displayTableName(stats.discrepancies[0].table)}
                </strong>
                , a coluna{' '}
                <code className="font-mono-code bg-white/90 px-1.5 py-0.5 rounded border border-[var(--warning-border)]">
                  {stats.discrepancies[0].field.name}
                </code>{' '}
                recebeu sugestão de &ldquo;campo obrigatório, preenchido em todos os
                registros&rdquo;, mas {stats.discrepancies[0].evidence.discrepancy?.evidenceSummary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSelectTable(stats.discrepancies[0].table.id, stats.discrepancies[0].index, 'overview')
            }
            className="h-9 px-4 rounded-lg bg-white border border-[var(--warning-border)] text-[var(--warning)] font-semibold text-[13px] inline-flex items-center gap-2 hover:bg-amber-50 shrink-0 whitespace-nowrap"
          >
            Revisar coluna {stats.discrepancies[0].field.name}
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <section
        aria-label="Indicadores do catálogo"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-[var(--border-default)] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[var(--text-secondary)]">
            <span>Conectores ativos</span>
            <Database size={15} />
          </div>
          <div className="mt-2.5 text-[26px] font-semibold text-[var(--text-primary)] tabular-nums leading-none">
            {CONNECTOR_GROUPS.length}
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-2">
            {CONNECTOR_GROUPS.join(' · ')} · {tables.length} tabelas totais
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-default)] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[var(--text-secondary)]">
            <span>Pendências da IA</span>
            <Sparkles size={15} className="text-[var(--ai)]" />
          </div>
          <div className="mt-2.5 text-[26px] font-semibold text-[var(--text-primary)] tabular-nums leading-none">
            {stats.totalPending}
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-2 tabular-nums">
            Em {stats.tablesWithPending.length} tabelas aguardando revisão
          </p>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            stats.discrepancies.length > 0
              ? 'border-[var(--warning-border)] bg-[var(--warning-subtle)]/55'
              : 'border-[var(--border-default)] bg-white'
          }`}
        >
          <div className="flex items-center justify-between text-[13px] font-medium text-[var(--text-secondary)]">
            <span>Divergências</span>
            <AlertTriangle
              size={15}
              className={
                stats.discrepancies.length > 0
                  ? 'text-[var(--warning)]'
                  : 'text-[var(--text-secondary)]'
              }
            />
          </div>
          <div className="mt-2.5 text-[26px] font-semibold text-[var(--text-primary)] tabular-nums leading-none">
            {stats.discrepancies.length}
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-2">
            {stats.discrepancies.length > 0
              ? 'Contradição entre descrição e dados'
              : 'Nenhuma contradição encontrada'}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-default)] bg-white p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-[var(--text-secondary)]">
            <span>Cobertura de contexto</span>
            <Layers size={15} />
          </div>
          <div className="mt-2.5 text-[26px] font-semibold text-[var(--text-primary)] tabular-nums leading-none">
            {stats.raw.filter((t) => t.on).length}/{stats.raw.length}{' '}
            <span className="text-[13px] font-normal text-[var(--text-secondary)]">raw</span>
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-2 tabular-nums">
            {stats.clean.filter((t) => t.on).length}/{stats.clean.length} cleans no contexto ·{' '}
            {stats.emptyTables.length} sem dados
          </p>
        </div>
      </section>

      {/* Business Scenario: Contatos -> Pedidos -> Pagamentos */}
      {businessFlowTables.contacts && businessFlowTables.orders && businessFlowTables.payments && (
        <section
          aria-label="Cenário de negócio: fluxo de compra e pagamento"
          className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                Fluxo de negócio: Contatos → Pedidos → Pagamentos
              </h3>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                Entenda como HubSpot, Shopify e Stripe se conectam para identificar quem realmente
                comprou e pagou, sem expor dados sensíveis à IA.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--brand)] bg-[var(--brand-subtle)] border border-[var(--brand-border)] px-2.5 py-1 rounded-md">
              <Link2 size={13} />
              Cruzamento via chaves estruturais (não por e-mail)
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              {
                step: '1. Contatos (CRM)',
                table: businessFlowTables.contacts,
                icon: <Users size={16} className="text-[var(--brand)] shrink-0" />,
                keyText: 'Chave primária: id',
                roleText: 'Base de leads e clientes no HubSpot.',
                caution: 'Mantenha email, phone, firstname e lastname fora do contexto da IA.',
              },
              {
                step: '2. Pedidos (Loja Virtual)',
                table: businessFlowTables.orders,
                icon: <ShoppingBag size={16} className="text-[var(--brand)] shrink-0" />,
                keyText: 'Ligação: contact_id → contacts.id',
                roleText: 'Registra pedidos em order_status (nem todo pedido foi pago).',
                caution: 'Não use customer_email para cruzar e não assuma created/pending como pago.',
              },
              {
                step: '3. Pagamentos (Financeiro)',
                table: businessFlowTables.payments,
                icon: <CreditCard size={16} className="text-[var(--brand)] shrink-0" />,
                keyText: 'Ligação: order_id → orders.id',
                roleText: 'Confirma liquidação em payment_status = "paid".',
                caution: 'paid_at fica nulo em tentativas falhas/pendentes.',
              },
            ].map((node) => {
              const t = node.table;
              const exposedPii = t.on
                ? t.fields.filter((f, idx) => idx !== 0 && f.on && isPiiLevel(f.pii))
                : [];
              const hasExposedEmail = exposedPii.some((f) => isEmailFieldName(f.name));

              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)]/55 p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--text-primary)]">
                        {node.icon}
                        <span>{node.step}</span>
                      </span>
                      <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                        {fmtNumber(t.n)} lin.
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <BrandIcon group={t.g} size={15} />
                      <code className="font-mono-code text-[13px] font-semibold text-[var(--text-primary)]">
                        {t.g.toLowerCase()}.{displayTableName(t)}
                      </code>
                    </div>

                    <div className="text-[12px] font-mono-code text-[var(--brand)] font-medium">
                      {node.keyText}
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                      {node.roleText}
                    </p>
                    <p className="text-[12px] text-[var(--text-primary)] bg-white border border-[var(--border-default)] rounded-md px-2.5 py-1.5 leading-snug">
                      {node.caution}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between gap-2">
                    {exposedPii.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => onSelectTable(t.id, undefined, 'governance')}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--danger)] hover:underline"
                      >
                        <ShieldAlert size={12} />
                        {hasExposedEmail
                          ? 'email ativo no contexto'
                          : `${exposedPii.length} PII ativa`}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--success)]">
                        <CheckCircle2 size={12} />
                        PII fora do contexto
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectTable(t.id, undefined, 'overview')}
                      className="h-7 px-2.5 rounded-md bg-white border border-[var(--border-default)] hover:border-[var(--brand)] text-[12px] font-medium text-[var(--brand)] inline-flex items-center gap-1"
                    >
                      Inspecionar
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Priority Review Queue */}
      <section
        aria-label="Fila prioritária de revisão"
        className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
              Fila prioritária de revisão
            </h3>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Alterne &ldquo;No contexto&rdquo;, carregue tabelas vazias ou abra diretamente Dados,
              Perfil e Revisão.
            </p>
          </div>

          <div className="flex flex-wrap items-center bg-[#ede9e1] p-1 rounded-lg text-[12.5px]">
            {(
              [
                { id: 'all', label: 'Prioritárias' },
                { id: 'discrepancies', label: `Divergências (${stats.discrepancies.length})` },
                { id: 'pending', label: `Pendentes (${stats.tablesWithPending.length})` },
                { id: 'empty', label: `Sem dados (${stats.emptyTables.length})` },
              ] as const
            ).map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => {
                  setQueueFilter(seg.id);
                  setShowAllQueue(false);
                }}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  queueFilter === seg.id
                    ? 'bg-white text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {seg.label}
              </button>
            ))}
          </div>
        </div>

        {priorityRows.length === 0 ? (
          <div className="p-10 text-center text-[var(--text-secondary)] text-[14px]">
            <CheckCircle2 size={24} className="mx-auto mb-2.5 text-[var(--success)]" />
            Nenhuma pendência encontrada neste filtro.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-canvas)] text-[12px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                    <th className="py-2.5 pl-6 pr-3">Tabela</th>
                    <th className="py-2.5 px-3">Camada</th>
                    <th className="py-2.5 px-3 text-right">Linhas</th>
                    <th className="py-2.5 px-3">Contexto</th>
                    <th className="py-2.5 px-3">Estado da revisão</th>
                    <th className="py-2.5 pl-3 pr-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)] text-[13.5px]">
                  {visibleRows.map(({ table, pendingCount, discrepancies }) => {
                    const name = displayTableName(table);
                    const fullName = table.source ? name : `${table.g.toLowerCase()}.${name}`;
                    return (
                      <tr
                        key={table.id}
                        className="hover:bg-[var(--bg-canvas)]/70 transition-colors"
                      >
                        <td className="py-3.5 pl-6 pr-3">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectTable(
                                table.id,
                                discrepancies.length > 0 ? discrepancies[0].index : undefined,
                                'overview'
                              )
                            }
                            className="flex items-center gap-2.5 text-left hover:underline"
                          >
                            <BrandIcon group={table.g} size={16} />
                            <code className="font-mono-code font-medium text-[var(--text-primary)]">
                              {fullName}
                            </code>
                          </button>
                        </td>
                        <td className="py-3.5 px-3 text-[13px] text-[var(--text-secondary)]">
                          {table.l.toLowerCase()}
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums text-[var(--text-secondary)]">
                          {table.n === 0 ? (
                            <span className="italic">Sem dados (0)</span>
                          ) : (
                            fmtNumber(table.n)
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <button
                            type="button"
                            aria-pressed={table.on}
                            onClick={() => onToggleTableContextById(table.id)}
                            className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--text-primary)] whitespace-nowrap"
                          >
                            <span
                              className={`w-8 h-[18px] rounded-full p-0.5 inline-flex items-center transition-colors ${
                                table.on ? 'bg-[var(--brand)] justify-end' : 'bg-[#bbb] justify-start'
                              }`}
                            >
                              <span className="w-3.5 h-3.5 rounded-full bg-white" />
                            </span>
                            <span className={table.on ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}>
                              {table.on ? 'No contexto' : 'Fora'}
                            </span>
                          </button>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
                            {discrepancies.length > 0 && (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--warning-subtle)] border border-[var(--warning-border)] text-[var(--warning)] font-semibold">
                                <AlertTriangle size={12} />
                                Divergência em {discrepancies[0].field.name}
                              </span>
                            )}
                            {pendingCount > 0 && (
                              <span className="inline-flex items-center gap-1.5 text-[var(--ai)] font-medium tabular-nums">
                                <Sparkles size={13} />
                                {pendingCount} {pendingCount === 1 ? 'sugestão' : 'sugestões'} da IA
                              </span>
                            )}
                            {table.n === 0 && (
                              <span className="text-[var(--text-secondary)]">Aguardando carga</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {table.n === 0 && (
                              <button
                                type="button"
                                onClick={() => onLoadTableDataById(table.id)}
                                className="h-8 px-2.5 rounded-lg bg-[var(--brand)] text-white text-[12px] font-medium inline-flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap"
                              >
                                <Play size={12} />
                                Carregar dados
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectTable(table.id, undefined, 'data')}
                              className="h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[12px] font-medium text-[var(--text-primary)] whitespace-nowrap"
                            >
                              Dados
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSelectTable(
                                  table.id,
                                  discrepancies.length > 0 ? discrepancies[0].index : undefined,
                                  'overview'
                                )
                              }
                              className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg text-[12.5px] font-medium text-[var(--brand)] hover:bg-[var(--brand-subtle)] transition-colors whitespace-nowrap"
                            >
                              {discrepancies.length > 0 ? 'Revisar divergência' : 'Abrir tabela'}
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {priorityRows.length > 12 && (
              <div className="px-6 py-3 border-t border-[var(--border-default)] bg-[var(--bg-canvas)] flex items-center justify-between text-[13px]">
                <span className="text-[var(--text-secondary)] tabular-nums">
                  Exibindo {visibleRows.length} de {priorityRows.length} tabelas
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllQueue((v) => !v)}
                  className="font-medium text-[var(--brand)] hover:underline"
                >
                  {showAllQueue
                    ? 'Recolher lista'
                    : `Ver todas as ${priorityRows.length} tabelas`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Connectors Directory */}
      <section aria-label="Conectores por camada" className="space-y-4">
        <div>
          <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
            Conectores e Camadas
          </h3>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            Acesse o mapa de schemas, políticas de leitura, consistência ou sincronize diretamente.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {connectors.map(({ layer, group }) => {
            const items = tables.filter((t) => t.l === layer && t.g === group);
            const inContext = items.filter((t) => t.on).length;
            const pending = items.reduce((acc, t) => acc + getPendingCount(t), 0);

            return (
              <div
                key={`${layer}-${group}`}
                className="border border-[var(--border-default)] rounded-xl p-5 bg-white flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0">
                      <BrandIcon group={group} size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
                        <span>{group}</span>
                        <span aria-hidden="true" className="text-[var(--text-secondary)] font-normal">
                          ·
                        </span>
                        <span className="text-[13px] font-medium text-[var(--brand)]">
                          {layer.toLowerCase()}
                        </span>
                      </div>
                      <p className="text-[13px] text-[var(--text-secondary)] mt-1 tabular-nums">
                        {items.length} tabelas · {inContext} no contexto · sincronizado há{' '}
                        {items[0]?.sync ?? 3} min
                      </p>
                    </div>
                  </div>

                  {pending > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ai)] tabular-nums shrink-0">
                      <Sparkles size={13} />
                      {pending}
                    </span>
                  ) : items.some((t) =>
                      [...t.meta, ...t.fields].some(
                        (item) => item.status === 'edited' || item.status === 'rejected'
                      )
                    ) ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[11.5px] font-medium text-[var(--text-primary)] shrink-0">
                      Revisado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--success-subtle)] border border-[var(--success-border)] text-[11.5px] font-medium text-[var(--success)] shrink-0">
                      <CheckCircle2 size={12} />
                      Aprovado
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-default)] text-[13px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectGroup(layer, group, 'schema')}
                      className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[var(--text-primary)] font-medium whitespace-nowrap"
                    >
                      <Table2 size={14} />
                      Schema
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGroup(layer, group, 'access')}
                      className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[var(--text-primary)] font-medium whitespace-nowrap"
                    >
                      <ShieldCheck size={14} />
                      Acesso
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGroup(layer, group, 'consistency')}
                      className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[var(--text-primary)] font-medium whitespace-nowrap"
                    >
                      <CheckCircle2 size={14} />
                      Consistência
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSyncGroup(layer, group, false)}
                      title="Atualizar schema"
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap"
                    >
                      <RefreshCw size={13} />
                      Schema
                    </button>
                    <button
                      type="button"
                      onClick={() => onSyncGroup(layer, group, true)}
                      className="h-8 px-3 rounded-lg bg-[var(--brand)] text-white hover:brightness-95 inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap"
                    >
                      <Play size={12} />
                      Carregar dados
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
