import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CircleCheck,
  KeyRound,
  Link2,
  PanelLeft,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Table,
  Trash2,
} from 'lucide-react';
import { displayTableName, fmtNumber, PEOPLE } from '../data/catalogSeed';
import { AccessState, ConnectorGroup, GroupTab, LayerType, TableItem } from '../types/catalog';
import { BrandIcon } from './Icons';

interface GroupWorkspaceProps {
  layer: LayerType;
  group: ConnectorGroup;
  items: TableItem[];
  collapsed: boolean;
  activeTab: GroupTab;
  rolesByKey: Record<string, AccessState>;
  consistencySettings: Record<string, string>;
  onShowTree: () => void;
  onSelectOverview: () => void;
  onTabChange: (tab: GroupTab) => void;
  onSelectTable: (id: number) => void;
  onSync: (load: boolean) => void;
  onOpenGrantModal: () => void;
  onRevokeRule: (idx: number) => void;
  onSaveConsistency: (freq: string) => void;
}

export const GroupWorkspace: React.FC<GroupWorkspaceProps> = ({
  layer,
  group,
  items,
  collapsed,
  activeTab,
  rolesByKey,
  consistencySettings,
  onShowTree,
  onSelectOverview,
  onTabChange,
  onSelectTable,
  onSync,
  onOpenGrantModal,
  onRevokeRule,
  onSaveConsistency,
}) => {
  const [schemaFilter, setSchemaFilter] = useState<0 | 1 | 2>(0);
  const savedFreq = consistencySettings[group] || '1x por semana';
  const [freqDraft, setFreqDraft] = useState<string>(savedFreq);

  useEffect(() => {
    setFreqDraft(consistencySettings[group] || '1x por semana');
  }, [group, consistencySettings]);

  const inContextTablesCount = items.filter((a) => a.on).length;
  const totalColsCount = items.reduce((acc, a) => acc + a.fields.length, 0);
  const inContextColsCount = items.reduce(
    (acc, a) => acc + (a.on ? a.fields.filter((f) => f.on).length : 0),
    0
  );
  const syncMinutes = items[0]?.sync ?? 3;

  const filteredSchemaItems = items.filter(
    (t) => schemaFilter === 0 || t.on === (schemaFilter === 1)
  );

  const accessState = rolesByKey[group] || { rules: [], history: [] };
  const readers = PEOPLE.filter(
    (p, i) =>
      accessState.rules.length === 0 ||
      accessState.rules.some(
        (x) =>
          x.person === 'Todos' ||
          x.person === p ||
          x.person === (i % 2 ? 'Equipe de Operações' : 'Equipe Comercial')
      )
  );

  const freqChanged = freqDraft !== savedFreq;

  return (
    <article className="space-y-6">
      {/* Unified Header Card */}
      <div className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
        <div className="px-6 pt-5 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            {/* Breadcrumb */}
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
              <span>{layer}</span>
              <span aria-hidden="true">›</span>
              <span className="text-[var(--text-primary)] font-semibold">{group}</span>
            </div>

            {/* Connector Identity */}
            <div className="flex items-center gap-3">
              <BrandIcon group={group} size={20} />
              <h2 className="text-[20px] leading-7 font-semibold text-[var(--text-primary)]">
                {group}
              </h2>
              <span className="text-[13px] font-medium text-[var(--brand)]">
                · {layer.toLowerCase()}
              </span>
            </div>

            <p className="text-[13.5px] text-[var(--text-secondary)] tabular-nums">
              {inContextTablesCount} de {items.length} tabelas no contexto · {inContextColsCount} de{' '}
              {totalColsCount} colunas no contexto · sincronizado{' '}
              {syncMinutes ? `há ${syncMinutes} min` : 'agora'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Seções do conector"
          className="px-6 border-t border-[var(--border-default)] flex items-center gap-2 overflow-x-auto bg-[var(--bg-canvas)]/50"
        >
          {(
            [
              { id: 'schema', label: 'Schema', icon: <Table size={15} /> },
              { id: 'access', label: 'Acesso', icon: <ShieldCheck size={15} /> },
              { id: 'consistency', label: 'Consistência', icon: <CircleCheck size={15} /> },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`h-11 px-3.5 text-[13.5px] font-semibold border-b-2 inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'border-[var(--brand)] text-[var(--brand)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SCHEMA TAB */}
      {activeTab === 'schema' && (
        <section className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[var(--text-secondary)]">Mostrar:</span>
              <div className="flex items-center bg-[#ede9e1] p-1 rounded-lg">
                {(['Todas', 'no contexto', 'fora do contexto'] as const).map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSchemaFilter(idx as 0 | 1 | 2)}
                    className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      schemaFilter === idx
                        ? 'bg-white text-[var(--text-primary)] font-semibold shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-5 text-[var(--text-secondary)] text-[12.5px]">
              <span className="inline-flex items-center gap-1.5">
                <KeyRound size={14} className="text-[var(--brand)]" />
                chave primária
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Link2 size={14} />
                chave estrangeira
              </span>
            </div>
          </div>

          <div className="p-6">
            {filteredSchemaItems.length === 0 ? (
              <p className="py-6 text-[var(--text-secondary)] text-[14px]">
                Nenhuma tabela neste filtro.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 items-start">
                {filteredSchemaItems.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTable(t.id)}
                    className="border border-[var(--border-default)] rounded-xl text-left overflow-hidden bg-white hover:border-[var(--brand)] transition-colors font-mono-code text-[12px] w-full"
                  >
                    <div className="bg-[var(--bg-canvas)] px-3.5 py-2.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2 text-[13px]">
                      <b className="truncate font-semibold text-[var(--text-primary)]">
                        {displayTableName(t)}
                      </b>
                      <small className="font-sans text-[12px] text-[var(--text-secondary)] tabular-nums shrink-0">
                        {fmtNumber(t.n)}
                      </small>
                    </div>
                    <div className="divide-y divide-[#efede9]">
                      {t.fields.slice(0, 12).map((f, idx) => (
                        <div key={f.name} className="px-3.5 py-1.5 flex items-center gap-2">
                          <span className="w-3.5 shrink-0">
                            {idx === 0 ? (
                              <KeyRound size={12} className="text-[var(--brand)]" />
                            ) : f.role === 'fk' ? (
                              <Link2 size={12} className="text-[var(--text-secondary)]" />
                            ) : null}
                          </span>
                          <span className="truncate flex-1 text-[var(--text-primary)]">
                            {f.name}
                          </span>
                          <small className="font-sans text-[11.5px] text-[var(--text-secondary)] shrink-0">
                            {f.type === 'text' ? 'string' : f.type}
                          </small>
                        </div>
                      ))}
                      {t.fields.length > 12 && (
                        <div className="px-3.5 py-2 text-[var(--text-secondary)]">
                          ··· +{t.fields.length - 12} colunas
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-canvas)] text-[12.5px] text-[var(--text-secondary)]">
            {group === 'Shopify'
              ? 'As chaves de ligação conectam shopify.orders.contact_id → hubspot.contacts.id. Para confirmar pagamentos liquidados, cruze com stripe.payments.order_id.'
              : group === 'Stripe'
              ? 'As chaves de ligação conectam stripe.payments.order_id → shopify.orders.id e contact_id → hubspot.contacts.id.'
              : 'O schema deste conector não declara chaves estrangeiras entre as tabelas.'}{' '}
            {group === 'ClickUp' && layer === 'Raw'
              ? '2 recursos de documentos vão para o Knowledge e não aparecem no diagrama.'
              : ''}
          </p>
        </section>
      )}

      {/* ACCESS TAB */}
      {activeTab === 'access' && (
        <div className="space-y-5">
          <section className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)]">
              <b className="text-[15px] text-[var(--text-primary)]">Permissões</b>
              <button
                type="button"
                onClick={onOpenGrantModal}
                className="h-9 px-3.5 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:brightness-95 whitespace-nowrap"
              >
                <Plus size={15} />
                Conceder acesso
              </button>
            </div>

            {accessState.rules.length > 0 ? (
              <div className="divide-y divide-[var(--border-default)]">
                {accessState.rules.map((rule, idx) => (
                  <div
                    key={`${rule.person}-${idx}`}
                    className="px-6 py-3 flex items-center justify-between gap-4 text-[13px]"
                  >
                    <span className="font-medium text-[var(--text-primary)]">{rule.person}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-[var(--text-secondary)]">{rule.scope}</span>
                      <button
                        type="button"
                        title="Remover permissão"
                        onClick={() => onRevokeRule(idx)}
                        className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] hover:text-[var(--danger)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-6 py-4 text-[13.5px] text-[var(--text-secondary)]">
                Todos · Todos os registros
              </p>
            )}
          </section>

          <details className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <summary className="px-6 py-4 text-[14px] cursor-pointer hover:bg-[var(--bg-canvas)] font-medium">
              <b>Quem pode ler</b>{' '}
              <span className="ml-2 text-[13px] text-[var(--text-secondary)] font-normal tabular-nums">
                {readers.length} pessoas
              </span>
            </summary>
            <div className="divide-y divide-[var(--border-default)] border-t border-[var(--border-default)]">
              {readers.map((person) => (
                <div
                  key={person}
                  className="px-6 py-3 flex items-center justify-between text-[13px]"
                >
                  <span className="text-[var(--text-primary)]">{person}</span>
                  <span className="text-[var(--text-secondary)]">Acesso direto</span>
                </div>
              ))}
            </div>
          </details>

          <details className="bg-white border border-[var(--border-default)] rounded-xl overflow-hidden">
            <summary className="px-6 py-4 text-[14px] cursor-pointer hover:bg-[var(--bg-canvas)] font-medium">
              <b>Histórico de alterações</b>{' '}
              <span className="ml-2 text-[13px] text-[var(--text-secondary)] font-normal tabular-nums">
                ({accessState.history.length})
              </span>
            </summary>
            <div className="divide-y divide-[var(--border-default)] border-t border-[var(--border-default)]">
              {accessState.history.length > 0 ? (
                accessState.history.map((entry, idx) => (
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

      {/* CONSISTENCY TAB */}
      {activeTab === 'consistency' && (
        <div className="space-y-5">
          <section className="bg-white border border-[var(--border-default)] rounded-xl p-6 space-y-4">
            <b className="text-[15px] text-[var(--text-primary)] block">
              Remover registros apagados
            </b>
            <select
              value={freqDraft}
              onChange={(e) => setFreqDraft(e.target.value)}
              className="block w-56 h-10 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[14px] text-[var(--text-primary)]"
            >
              {['1x por dia', '1x por semana', '1x por mês', 'Nunca'].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <p className="max-w-lg text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
              Vale para as tabelas em incremental. Roda junto com o primeiro sync depois do intervalo
              e relê a tabela inteira na API, por isso não roda em todo sync.
            </p>
            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={!freqChanged}
                onClick={() => setFreqDraft(savedFreq)}
                className="h-9 px-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!freqChanged}
                onClick={() => onSaveConsistency(freqDraft)}
                className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium hover:brightness-95 disabled:opacity-50"
              >
                Salvar
              </button>
            </div>
          </section>

          <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-subtle)] p-4 flex items-center gap-3 text-[var(--success)] text-[13.5px] font-medium">
            <CheckCircle2 size={18} />
            <span>Última verificação concluída · Nenhuma divergência encontrada</span>
          </div>
        </div>
      )}
    </article>
  );
};
