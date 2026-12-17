import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  KeyRound,
  Link2,
  Pencil,
  Play,
  ShieldAlert,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  computeFieldEvidence,
  fmtNumber,
  getFieldAiReason,
  getFieldRoleInfo,
  isEmailFieldName,
  isPiiLevel,
  PII_OPTIONS,
} from '../data/catalogSeed';
import { PiiLevel, TableItem } from '../types/catalog';
import {
  DiscrepancyBadge,
  PiiBadge,
  PrimaryKeyBadge,
  ReviewStatusBadge,
} from './StatusBadges';

interface ColumnDetailPanelProps {
  table: TableItem;
  colIndex: number;
  onClose: () => void;
  onSelectCol: (index: number) => void;
  onAcceptCol: (index: number) => void;
  onEditCol: (index: number) => void;
  onRejectCol: (index: number) => void;
  onChangeColPii: (index: number, pii: PiiLevel) => void;
  onToggleColContext: (index: number) => void;
  onLoadData: () => void;
  onGoGovernance: () => void;
}

export const ColumnDetailPanel: React.FC<ColumnDetailPanelProps> = ({
  table,
  colIndex,
  onClose,
  onSelectCol,
  onAcceptCol,
  onEditCol,
  onRejectCol,
  onChangeColPii,
  onToggleColContext,
  onLoadData,
  onGoGovernance,
}) => {
  const field = table.fields[colIndex];
  const isPrimaryKey = colIndex === 0;

  const evidence = useMemo(() => {
    if (!field) return null;
    return computeFieldEvidence(table, colIndex);
  }, [table, colIndex, field]);

  if (!field || !evidence) return null;

  const roleInfo = getFieldRoleInfo(table, field, colIndex);
  const nextPendingIndex = table.fields.findIndex((f, i) => i > colIndex && f.pending);
  const firstPendingIndex = table.fields.findIndex((f, i) => i !== colIndex && f.pending);
  const targetPending = nextPendingIndex >= 0 ? nextPendingIndex : firstPendingIndex;

  const pctFmt = (val: number) =>
    `${val.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

  const colContextActive = table.on && field.on;
  const isExposedPii = !isPrimaryKey && colContextActive && isPiiLevel(field.pii);
  const isEmailCol = isEmailFieldName(field.name);

  return (
    <aside
      aria-label={`Detalhe da coluna ${field.name}`}
      className="w-full xl:w-[440px] 2xl:w-[470px] shrink-0 border border-[var(--border-default)] rounded-xl bg-white overflow-hidden flex flex-col xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] shadow-xs"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-[var(--border-default)] bg-[var(--bg-canvas)] flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center flex-wrap gap-2">
            <code className="font-mono-code text-[15px] font-bold text-[var(--text-primary)] break-all">
              {field.name}
            </code>
            <code className="font-mono-code text-[11.5px] px-2 py-0.5 rounded bg-white border border-[var(--border-default)] text-[var(--text-secondary)]">
              {field.type}
              {field.type === 'timestamptz' ? ' · lake: text' : ''}
            </code>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 mt-2">
            <ReviewStatusBadge status={field.status} pending={field.pending} compact />
            {evidence.discrepancy?.hasDiscrepancy && <DiscrepancyBadge compact />}
            {isPrimaryKey && <PrimaryKeyBadge />}
            {!isPrimaryKey && <PiiBadge level={field.pii} />}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhe da coluna"
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)] shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable Inspection Body */}
      <div className="custom-scroll overflow-y-auto flex-1 min-h-0 p-5 space-y-5">
        {/* Discrepancy Warning */}
        {evidence.discrepancy?.hasDiscrepancy && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--warning-border)] bg-[var(--warning-subtle)] p-4 space-y-2"
          >
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--warning)]">
              <AlertTriangle size={16} className="shrink-0" />
              <span>{evidence.discrepancy.headline}</span>
            </div>
            <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">
              {evidence.discrepancy.explanation}
            </p>
            <p className="text-[12px] font-medium text-[var(--warning)] pt-0.5">
              Recomendação: edite a descrição para refletir que o preenchimento é opcional, ou
              rejeite a sugestão.
            </p>
          </div>
        )}

        {/* Field Role & Join Relationship */}
        <section className="space-y-2">
          <div className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
            Papel do campo e relacionamento
          </div>
          <div
            className={`rounded-lg border p-3.5 space-y-2 ${
              roleInfo.role === 'pk' || roleInfo.role === 'fk'
                ? 'border-[var(--brand-border)] bg-[var(--brand-subtle)]/55'
                : roleInfo.role === 'status' || roleInfo.role === 'pii'
                ? 'border-[var(--warning-border)]/80 bg-[var(--warning-subtle)]/40'
                : 'border-[var(--border-default)] bg-[var(--bg-canvas)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-primary)]">
                {roleInfo.role === 'pk' ? (
                  <KeyRound size={13} className="text-[var(--brand)] shrink-0" />
                ) : roleInfo.role === 'fk' ? (
                  <Link2 size={13} className="text-[var(--brand)] shrink-0" />
                ) : roleInfo.role === 'pii' ? (
                  <ShieldAlert size={13} className="text-[var(--warning)] shrink-0" />
                ) : (
                  <Tag size={13} className="text-[var(--text-secondary)] shrink-0" />
                )}
                <span>{roleInfo.label}</span>
              </span>

              {roleInfo.relationTarget && (
                <code className="font-mono-code text-[11.5px] px-2 py-0.5 rounded bg-white border border-[var(--brand-border)] text-[var(--brand)] font-semibold">
                  → {roleInfo.relationTarget}
                </code>
              )}
            </div>
            <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
              {roleInfo.note}
            </p>
          </div>
        </section>

        {/* Description & AI Review Block */}
        <section className="space-y-2.5 pt-4 border-t border-[var(--border-default)]">
          <div className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
            Descrição da coluna
          </div>

          {field.pending ? (
            <div className="rounded-lg border border-[var(--ai-border)] bg-[var(--ai-subtle)] p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ai)]">
                <Sparkles size={14} />
                <span>Sugestão da IA · Não confirmada</span>
              </div>
              <p className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                {field.desc}
              </p>

              <div className="rounded-md border border-[var(--ai-border)]/80 bg-white/85 p-3 space-y-2 text-[12px] leading-relaxed">
                <div>
                  <span className="font-semibold text-[var(--ai)]">Por que alterar: </span>
                  <span className="text-[var(--text-primary)]">
                    {getFieldAiReason(table, field)}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[var(--border-default)]/70">
                  {evidence.discrepancy?.hasDiscrepancy ? (
                    <span className="text-[var(--warning)] font-medium">
                      Validação nos dados: {evidence.discrepancy.evidenceSummary}
                    </span>
                  ) : evidence.totalRows > 0 ? (
                    <span className="text-[var(--text-secondary)] tabular-nums">
                      Validação nos dados: preenchido em {pctFmt(evidence.fillRate)} (
                      {fmtNumber(evidence.distinctCount)} valores distintos).
                    </span>
                  ) : (
                    <span className="text-[var(--text-secondary)]">
                      Validação nos dados: tabela sem linhas carregadas no lake ainda.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onAcceptCol(colIndex)}
                  className="h-8 px-3.5 rounded-lg bg-[var(--brand)] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap"
                >
                  <Check size={14} />
                  Aceitar
                </button>
                <button
                  type="button"
                  onClick={() => onEditCol(colIndex)}
                  className="h-8 px-3.5 rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                >
                  <Pencil size={13} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onRejectCol(colIndex)}
                  className="h-8 px-3.5 rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-secondary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                >
                  <X size={14} />
                  Rejeitar
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3">
              <p className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                {field.desc ? (
                  field.desc
                ) : (
                  <span className="italic text-[var(--text-secondary)]">Não informado</span>
                )}
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => onEditCol(colIndex)}
                  className="h-8 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
                >
                  <Pencil size={13} />
                  Editar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Inline PII & Context Quick Governance */}
        <section className="space-y-3 pt-4 border-t border-[var(--border-default)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5">
              <ShieldAlert size={13} />
              Privacidade (PII) e Contexto
            </span>
            <button
              type="button"
              onClick={onGoGovernance}
              className="text-[12px] font-medium text-[var(--brand)] hover:underline shrink-0"
            >
              Conferência para IA →
            </button>
          </div>

          {isExposedPii && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-subtle)] p-3 space-y-2"
            >
              <div className="flex items-start gap-2 text-[12px] text-[var(--danger)] font-semibold">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  {isEmailCol
                    ? `Atenção: "${field.name}" está classificada como PII, mas continua ativa no contexto da IA.`
                    : `Coluna PII "${field.name}" ativa no contexto da IA.`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleColContext(colIndex)}
                className="h-7 px-2.5 rounded-md bg-white border border-[var(--danger-border)] text-[var(--danger)] text-[11.5px] font-semibold hover:bg-red-50"
              >
                Remover {field.name} do contexto
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
            <div className="space-y-1.5">
              <span className="block text-[11.5px] font-medium text-[var(--text-secondary)]">
                Classificação PII
              </span>
              {isPrimaryKey ? (
                <div className="h-8 flex items-center text-[12px] text-[var(--text-secondary)]">
                  Chave primária estrutural
                </div>
              ) : (
                <select
                  aria-label={`PII de ${field.name}`}
                  value={field.pii}
                  onChange={(e) => onChangeColPii(colIndex, e.target.value as PiiLevel)}
                  className="w-full h-8 px-2.5 text-[12.5px] rounded-md border border-[var(--border-default)] bg-white text-[var(--text-primary)]"
                >
                  {PII_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11.5px] font-medium text-[var(--text-secondary)]">
                Contexto para IA
              </span>
              <div className="h-8 flex items-center justify-between gap-2">
                <span className="text-[12.5px] text-[var(--text-primary)]">
                  {isPrimaryKey
                    ? 'Obrigatória (PK)'
                    : colContextActive
                    ? 'No contexto'
                    : 'Fora do contexto'}
                </span>
                <button
                  type="button"
                  aria-label={`Alternar contexto de ${field.name}`}
                  aria-pressed={colContextActive}
                  disabled={isPrimaryKey || !table.on}
                  onClick={() => onToggleColContext(colIndex)}
                  className={`w-9 h-5 rounded-full p-0.5 inline-flex items-center transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${
                    colContextActive
                      ? 'bg-[var(--brand)] justify-end'
                      : 'bg-[#bbb] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-[11.5px] text-[var(--text-secondary)]">
            Classificação PII, Contexto para IA e Permissões de leitura humana são controles independentes.
          </p>
        </section>

        {/* Observed Data Evidence */}
        <section className="space-y-3 pt-4 border-t border-[var(--border-default)]">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
              Evidências observadas nos dados
            </span>
            <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
              Tipo observado:{' '}
              <strong className="text-[var(--text-primary)]">{evidence.semanticType}</strong>
            </span>
          </div>

          {evidence.totalRows === 0 ? (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 text-center space-y-2.5">
              <Database size={20} className="mx-auto text-[var(--text-secondary)]" />
              <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Sem dados para esta coluna
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)]">
                Esta tabela possui 0 registros carregados. Execute uma carga para observar
                distribuição e preenchimento.
              </p>
              <button
                type="button"
                onClick={onLoadData}
                className="h-8 px-3.5 rounded-lg bg-[var(--brand)] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:brightness-95"
              >
                <Play size={13} />
                Carregar dados
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Fill & Null Rates */}
              <div className="rounded-lg border border-[var(--border-default)] p-3.5 bg-white space-y-2.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[var(--text-secondary)]">Preenchimento</span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {fmtNumber(evidence.filledCount)} / {fmtNumber(evidence.totalRows)} (
                    {pctFmt(evidence.fillRate)})
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#ede8df] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      evidence.discrepancy?.hasDiscrepancy
                        ? 'bg-[var(--warning)]'
                        : 'bg-[#7c80e6]'
                    }`}
                    style={{ width: `${Math.max(2, evidence.fillRate)}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[12px] tabular-nums">
                  <div className="text-[var(--text-secondary)]">
                    Vazios (nulos):{' '}
                    <strong className="text-[var(--text-primary)]">
                      {fmtNumber(evidence.nullCount)} ({pctFmt(100 - evidence.fillRate)})
                    </strong>
                  </div>
                  <div className="text-right text-[var(--text-secondary)]">
                    Distintos:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {fmtNumber(evidence.distinctCount)}
                    </strong>
                    {evidence.isUnique && (
                      <span className="ml-1.5 px-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[10.5px]">
                        única
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Numeric or Date Stats */}
              {evidence.numericStats && (
                <div className="rounded-lg border border-[var(--border-default)] p-3.5 bg-[var(--bg-canvas)] grid grid-cols-2 gap-2.5 text-[12.5px] tabular-nums">
                  <div>
                    <span className="text-[var(--text-secondary)]">Mín: </span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.numericStats.min.toLocaleString('pt-BR', {
                        maximumFractionDigits: 2,
                      })}
                    </code>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Máx: </span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.numericStats.max.toLocaleString('pt-BR', {
                        maximumFractionDigits: 2,
                      })}
                    </code>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Média: </span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.numericStats.mean.toLocaleString('pt-BR', {
                        maximumFractionDigits: 2,
                      })}
                    </code>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Mediana: </span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.numericStats.median.toLocaleString('pt-BR', {
                        maximumFractionDigits: 2,
                      })}
                    </code>
                  </div>
                </div>
              )}

              {evidence.dateStats && (
                <div className="rounded-lg border border-[var(--border-default)] p-3.5 bg-[var(--bg-canvas)] space-y-1.5 text-[12.5px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Mínimo:</span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.dateStats.min}
                    </code>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Máximo:</span>
                    <code className="font-mono-code text-[var(--text-primary)]">
                      {evidence.dateStats.max}
                    </code>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Mais recente:</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {evidence.dateStats.recentLabel}
                    </span>
                  </div>
                </div>
              )}

              {/* Top Values */}
              {evidence.topValues.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
                    Valores mais frequentes (entre preenchidos)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {evidence.topValues.map((tv) => (
                      <span
                        key={tv.value}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[12px]"
                      >
                        <code className="font-mono-code text-[var(--text-primary)] max-w-[160px] truncate">
                          {tv.value}
                        </code>
                        <span className="text-[var(--text-secondary)] tabular-nums">
                          {pctFmt(tv.pct)}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Samples */}
              <div className="space-y-2">
                <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
                  Amostra das primeiras linhas
                </div>
                <div className="rounded-lg border border-[var(--border-default)] divide-y divide-[var(--border-default)] bg-white text-[12.5px] font-mono-code">
                  {evidence.samples.map((s, idx) => (
                    <div
                      key={idx}
                      className={`px-3 py-2 truncate ${
                        s === '— (nulo)'
                          ? 'italic text-[var(--text-secondary)] font-sans'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Footer Navigation */}
      <div className="px-5 py-3 border-t border-[var(--border-default)] bg-[var(--bg-canvas)] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          disabled={colIndex <= 0}
          onClick={() => onSelectCol(colIndex - 1)}
          className="h-8 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[12.5px] text-[var(--text-primary)] inline-flex items-center gap-1.5 disabled:opacity-45 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
        >
          <ArrowLeft size={13} />
          Anterior
        </button>

        <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
          Coluna {colIndex + 1} de {table.fields.length}
        </span>

        {targetPending >= 0 ? (
          <button
            type="button"
            onClick={() => onSelectCol(targetPending)}
            className="h-8 px-3 rounded-lg bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap"
          >
            Próxima pendente
            <ArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            disabled={colIndex >= table.fields.length - 1}
            onClick={() => onSelectCol(colIndex + 1)}
            className="h-8 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center gap-1.5 disabled:opacity-45 hover:bg-[var(--hover-neutral)] whitespace-nowrap"
          >
            Próxima
            <ArrowRight size={13} />
          </button>
        )}
      </div>
    </aside>
  );
};
