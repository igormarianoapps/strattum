import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  LayoutDashboard,
  Search,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import {
  displayTableName,
  fmtNumber,
  getPendingCount,
  getTableDiscrepancies,
  PEOPLE,
} from '../data/catalogSeed';
import {
  AccessRule,
  ConfirmationModalState,
  ConnectorGroup,
  LayerType,
  TableItem,
} from '../types/catalog';
import { BrandIcon } from './Icons';

export const ConfirmModal: React.FC<{
  state: ConfirmationModalState | null;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showSecondConfirm, setShowSecondConfirm] = useState(false);

  useEffect(() => {
    setFilterQuery('');
    setShowSecondConfirm(false);
    if (state?.suggestions?.length) {
      setSelectedIds(new Set(state.suggestions.map((s) => s.id)));
    } else {
      setSelectedIds(new Set());
    }
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSecondConfirm) {
          setShowSecondConfirm(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, showSecondConfirm, onClose]);

  const filteredSuggestions = useMemo(() => {
    if (!state?.suggestions?.length) return [];
    const q = filterQuery.trim().toLowerCase();
    if (!q) return state.suggestions;
    return state.suggestions.filter(
      (s) =>
        s.tableName.toLowerCase().includes(q) ||
        s.targetName.toLowerCase().includes(q) ||
        s.suggestion.toLowerCase().includes(q) ||
        s.reason.toLowerCase().includes(q)
    );
  }, [state, filterQuery]);

  if (!state) return null;

  const suggestionsList = state.suggestions || [];
  const hasSuggestionsTable = suggestionsList.length > 0;
  const selectedCount = selectedIds.size;
  const allSelected = hasSuggestionsTable && selectedCount === suggestionsList.length;
  const allVisibleSelected =
    filteredSuggestions.length > 0 && filteredSuggestions.every((s) => selectedIds.has(s.id));

  const selectedDiscrepanciesCount = suggestionsList.filter(
    (s) => selectedIds.has(s.id) && s.hasDiscrepancy
  ).length;

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIds(new Set(suggestionsList.map((s) => s.id)));
  };

  const handleClearAll = () => {
    setSelectedIds(new Set());
  };

  const toggleVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filteredSuggestions.forEach((s) => next.delete(s.id));
      } else {
        filteredSuggestions.forEach((s) => next.add(s.id));
      }
      return next;
    });
  };

  // Second confirmation modal with short message
  if (showSecondConfirm) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="double-confirm-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#151525]/45 p-4"
      >
        <div className="bg-white border border-[var(--border-default)] rounded-xl w-full max-w-[430px] p-6 shadow-2xl space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h3
              id="double-confirm-modal-title"
              className="text-[16px] font-semibold text-[var(--text-primary)]"
            >
              Confirmar alterações
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-[14px] text-[var(--text-primary)] leading-relaxed">
            Tem certeza que deseja aplicar{' '}
            <strong className="font-semibold tabular-nums">{selectedCount}</strong>{' '}
            {selectedCount === 1 ? 'sugestão selecionada' : 'sugestões selecionadas'} no catálogo?
          </p>

          {selectedDiscrepanciesCount > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--warning-border)] bg-[var(--warning-subtle)] px-3.5 py-2.5 flex items-start gap-2 text-[12.5px] text-[var(--text-primary)]"
            >
              <AlertTriangle size={15} className="text-[var(--warning)] shrink-0 mt-0.5" />
              <span>
                {selectedDiscrepanciesCount}{' '}
                {selectedDiscrepanciesCount === 1
                  ? 'item selecionado possui divergência nos dados.'
                  : 'itens selecionados possuem divergência nos dados.'}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-default)]">
            <button
              type="button"
              onClick={() => setShowSecondConfirm(false)}
              className="h-9 px-3.5 rounded-lg border border-[var(--border-default)] bg-white hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Voltar
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-3.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  state.onConfirm(Array.from(selectedIds));
                  onClose();
                }}
                className={`h-9 px-4 rounded-lg text-white text-[13px] font-medium hover:brightness-95 ${
                  selectedDiscrepanciesCount > 0
                    ? 'bg-[var(--warning)]'
                    : 'bg-[var(--brand)]'
                }`}
              >
                Sim, confirmar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151525]/35 p-4"
    >
      <div
        className={`bg-white border border-[var(--border-default)] rounded-xl w-full p-6 shadow-xl flex flex-col gap-4 max-h-[90dvh] ${
          hasSuggestionsTable ? 'max-w-[980px]' : 'max-w-[500px]'
        }`}
      >
        <div className="flex items-start justify-between gap-3 shrink-0">
          <h3
            id="confirm-modal-title"
            className="text-[16px] font-semibold text-[var(--text-primary)]"
          >
            {state.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="custom-scroll overflow-y-auto flex-1 min-h-0 space-y-4 pr-0.5">
          <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
            {state.description}
          </p>

          {state.scopeItems.length > 0 && (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-[13px] space-y-1.5">
              <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
                Escopo da ação
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[var(--text-primary)]">
                {state.scopeItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {hasSuggestionsTable && (
            <div className="border border-[var(--border-default)] rounded-xl overflow-hidden bg-white">
              <div className="px-4 py-3 bg-[var(--bg-canvas)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
                    <Sparkles size={14} className="text-[var(--ai)] shrink-0" />
                    <span className="tabular-nums">
                      {selectedCount} de {suggestionsList.length} selecionadas
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      disabled={allSelected}
                      className="h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-white text-[12px] font-medium text-[var(--brand)] hover:bg-[var(--brand-subtle)] disabled:opacity-45 disabled:hover:bg-white transition-colors whitespace-nowrap"
                    >
                      Selecionar todos
                    </button>
                    {selectedCount > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-white text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-neutral)] transition-colors whitespace-nowrap"
                      >
                        Desmarcar todos
                      </button>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2 border border-[var(--border-default)] rounded-lg bg-white px-2.5 h-8 w-full sm:w-64 text-[var(--text-secondary)] focus-within:border-[var(--brand)]">
                  <Search size={13} className="shrink-0" />
                  <input
                    type="search"
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    placeholder="Filtrar sugestões..."
                    aria-label="Filtrar sugestões"
                    className="w-full bg-transparent outline-none text-[12.5px] text-[var(--text-primary)]"
                  />
                </label>
              </div>

              <div className="custom-scroll max-h-[340px] overflow-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-[var(--bg-canvas)] border-b border-[var(--border-default)] text-[11.5px] font-semibold text-[var(--text-secondary)]">
                    <tr>
                      <th className="py-2.5 pl-4 pr-2 w-10">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleVisible}
                          aria-label="Selecionar sugestões visíveis"
                          className="w-4 h-4 rounded border-[var(--border-default)] accent-[var(--brand)] cursor-pointer align-middle"
                        />
                      </th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Tabela</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Item</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Sugestão</th>
                      <th className="py-2.5 px-3 min-w-[220px]">Por que alterar</th>
                      <th className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)] text-[12.5px]">
                    {filteredSuggestions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-[var(--text-secondary)]"
                        >
                          Nenhuma sugestão corresponde ao filtro.
                        </td>
                      </tr>
                    ) : (
                      filteredSuggestions.map((row) => {
                        const checked = selectedIds.has(row.id);
                        return (
                          <tr
                            key={row.id}
                            onClick={() => toggleRow(row.id)}
                            className={`cursor-pointer transition-colors ${
                              row.hasDiscrepancy
                                ? checked
                                  ? 'bg-[var(--warning-subtle)]/75'
                                  : 'bg-[var(--warning-subtle)]/30 opacity-75'
                                : checked
                                ? 'bg-[var(--brand-subtle)]/35 hover:bg-[var(--brand-subtle)]/55'
                                : 'hover:bg-[var(--bg-canvas)]/60 opacity-75'
                            }`}
                          >
                            <td
                              className="py-2.5 pl-4 pr-2 align-top"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRow(row.id)}
                                aria-label={`Selecionar ${row.targetName} em ${row.tableName}`}
                                className="w-4 h-4 mt-0.5 rounded border-[var(--border-default)] accent-[var(--brand)] cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 align-top font-mono-code text-[12px] text-[var(--text-primary)] whitespace-nowrap">
                              {row.tableName}
                            </td>
                            <td className="py-2.5 px-3 align-top whitespace-nowrap">
                              <div className="flex flex-col items-start gap-1">
                                <span
                                  className={
                                    row.kind === 'Coluna'
                                      ? 'font-mono-code font-medium text-[var(--text-primary)]'
                                      : 'font-medium text-[var(--text-primary)]'
                                  }
                                >
                                  {row.targetName}
                                </span>
                                <span className="text-[11px] text-[var(--text-secondary)]">
                                  {row.kind}
                                  {row.hasDiscrepancy && (
                                    <span className="ml-1.5 text-[var(--warning)] font-semibold">
                                      · Divergência
                                    </span>
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 align-top text-[var(--text-primary)] leading-relaxed">
                              {row.suggestion}
                            </td>
                            <td className="py-2.5 px-3 align-top text-[var(--text-secondary)] leading-relaxed">
                              {row.reason}
                            </td>
                            <td
                              className="py-2.5 pl-2 pr-4 align-top text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {row.onInspect && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    row.onInspect?.();
                                    onClose();
                                  }}
                                  className="h-7 px-2 rounded-md border border-[var(--border-default)] bg-white hover:bg-[var(--brand-subtle)] text-[var(--brand)] text-[11.5px] font-medium inline-flex items-center gap-1"
                                >
                                  Abrir
                                  <ArrowUpRight size={12} />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {state.warningNote && (!hasSuggestionsTable || selectedDiscrepanciesCount > 0) && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--warning-border)] bg-[var(--warning-subtle)] p-3.5 flex items-start gap-2.5 text-[13px] text-[var(--text-primary)]"
            >
              <AlertTriangle size={16} className="text-[var(--warning)] shrink-0 mt-0.5" />
              <span>{state.warningNote}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border-default)] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={hasSuggestionsTable && selectedCount === 0}
            onClick={() => {
              if (state.requireDoubleConfirm) {
                setShowSecondConfirm(true);
                return;
              }
              state.onConfirm(hasSuggestionsTable ? Array.from(selectedIds) : undefined);
              onClose();
            }}
            className={`h-9 px-4 rounded-lg text-white text-[13px] font-medium hover:brightness-95 disabled:opacity-45 disabled:cursor-not-allowed ${
              state.variant === 'danger'
                ? 'bg-[var(--danger)]'
                : state.variant === 'warning' && (!hasSuggestionsTable || selectedDiscrepanciesCount > 0)
                ? 'bg-[var(--warning)]'
                : 'bg-[var(--brand)]'
            }`}
          >
            {hasSuggestionsTable
              ? `Confirmar (${selectedCount} ${
                  selectedCount === 1 ? 'selecionada' : 'selecionadas'
                })`
              : state.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface EditModalSourceOption {
  id: number;
  label: string;
  suggestedName: string;
}

export interface EditModalConfig {
  title: string;
  initialValue: string;
  helperText?: string;
  multiline?: boolean;
  sourceLabel?: string;
  sourceOptions?: EditModalSourceOption[];
  initialSourceId?: number;
  validate?: (val: string, sourceId?: number) => string | null;
  onSave: (val: string, sourceId?: number) => void;
}

export const EditModal: React.FC<{
  config: EditModalConfig | null;
  onClose: () => void;
}> = ({ config, onClose }) => {
  const [value, setValue] = useState('');
  const [sourceId, setSourceId] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setValue(config.initialValue);
      setSourceId(config.initialSourceId ?? config.sourceOptions?.[0]?.id);
      setError(null);
    }
  }, [config]);

  useEffect(() => {
    if (!config) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [config, onClose]);

  if (!config) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Este campo não pode ficar vazio.');
      return;
    }
    if (config.validate) {
      const validationError = config.validate(trimmed, sourceId);
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    config.onSave(trimmed, sourceId);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151525]/35 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[var(--border-default)] rounded-xl w-full max-w-[520px] p-6 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <b id="edit-modal-title" className="text-[16px] font-semibold text-[var(--text-primary)]">
            {config.title}
          </b>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
          >
            <X size={16} />
          </button>
        </div>

        {config.helperText && (
          <p className="text-[13px] text-[var(--text-secondary)]">{config.helperText}</p>
        )}

        {config.sourceOptions && config.sourceOptions.length > 0 && (
          <label className="block space-y-1.5 text-[13px] font-medium text-[var(--text-primary)]">
            <span>{config.sourceLabel || 'Tabela raw de origem'}</span>
            <select
              value={sourceId}
              onChange={(e) => {
                const nextId = Number(e.target.value);
                const prevOpt = config.sourceOptions?.find((o) => o.id === sourceId);
                const nextOpt = config.sourceOptions?.find((o) => o.id === nextId);
                setSourceId(nextId);
                if (nextOpt && (!value || value === prevOpt?.suggestedName)) {
                  setValue(nextOpt.suggestedName);
                }
                if (error) setError(null);
              }}
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[13.5px] font-mono-code font-normal"
            >
              {config.sourceOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {config.multiline === false ? (
          <input
            autoFocus
            type="text"
            aria-label="Texto"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            className={`w-full px-3.5 h-10 rounded-lg border bg-white text-[14px] font-mono-code ${
              error ? 'border-[var(--danger)]' : 'border-[var(--border-default)]'
            }`}
          />
        ) : (
          <textarea
            autoFocus
            aria-label="Texto"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            className={`w-full p-3 min-h-[150px] rounded-lg border bg-white text-[13.5px] leading-relaxed ${
              error ? 'border-[var(--danger)]' : 'border-[var(--border-default)]'
            }`}
          />
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 text-[12.5px] text-[var(--danger)] bg-[var(--danger-subtle)] border border-[var(--danger-border)] rounded-lg px-3.5 py-2.5"
          >
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium hover:brightness-95"
          >
            Salvar
          </button>
        </div>
      </form>
    </div>
  );
};

export const GrantAccessModal: React.FC<{
  open: boolean;
  targetName: string;
  onClose: () => void;
  onGrant: (rule: AccessRule) => void;
}> = ({ open, targetName, onClose, onGrant }) => {
  const [person, setPerson] = useState('Todos');
  const [scope, setScope] = useState<AccessRule['scope']>('Todos os registros');

  useEffect(() => {
    if (open) {
      setPerson('Todos');
      setScope('Todos os registros');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const peopleOptions = ['Todos', 'Equipe de Operações', 'Equipe Comercial', ...PEOPLE];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="grant-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151525]/35 p-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGrant({ person, scope });
          onClose();
        }}
        className="bg-white border border-[var(--border-default)] rounded-xl w-full max-w-[460px] p-6 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="grant-modal-title"
              className="text-[16px] font-semibold text-[var(--text-primary)]"
            >
              Conceder acesso
            </h3>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5 font-mono-code">
              {targetName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
          >
            <X size={16} />
          </button>
        </div>

        <label className="block space-y-1.5 text-[13px] font-medium text-[var(--text-primary)]">
          <span>Pessoa ou grupo</span>
          <select
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[13.5px] font-normal"
          >
            {peopleOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-[13px] font-medium text-[var(--text-primary)]">
          <span>Linhas</span>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as AccessRule['scope'])}
            className="w-full h-10 px-3 rounded-lg border border-[var(--border-default)] bg-white text-[13.5px] font-normal"
          >
            <option value="Todos os registros">Todos os registros</option>
            <option value="Apenas registros próprios">Apenas registros próprios</option>
          </select>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--hover-neutral)] text-[13px] font-medium text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13px] font-medium hover:brightness-95"
          >
            Conceder acesso
          </button>
        </div>
      </form>
    </div>
  );
};

export const CommandPaletteModal: React.FC<{
  open: boolean;
  tables: TableItem[];
  onClose: () => void;
  onSelectOverview: () => void;
  onSelectGroup: (layer: LayerType, group: ConnectorGroup) => void;
  onSelectTable: (tableId: number, focusColIndex?: number) => void;
  onToast: (msg: string) => void;
}> = ({
  open,
  tables,
  onClose,
  onSelectOverview,
  onSelectGroup,
  onSelectTable,
  onToast,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const connectorShortcuts: Array<{ layer: LayerType; group: ConnectorGroup; label: string }> = [
    { layer: 'Raw', group: 'HubSpot', label: 'HubSpot · Raw' },
    { layer: 'Raw', group: 'ClickUp', label: 'ClickUp · Raw' },
    { layer: 'Clean', group: 'HubSpot', label: 'HubSpot · Clean' },
    { layer: 'Clean', group: 'ClickUp', label: 'ClickUp · Clean' },
  ];

  const matchingConnectors = connectorShortcuts.filter(
    (c) => !q || c.label.toLowerCase().includes(q)
  );

  const matchingTables = useMemo(() => {
    return tables
      .filter((t) => {
        if (!q) return true;
        const name = displayTableName(t).toLowerCase();
        const colMatch = t.fields.some((f) => f.name.toLowerCase().includes(q));
        return (
          name.includes(q) ||
          t.g.toLowerCase().includes(q) ||
          t.l.toLowerCase().includes(q) ||
          colMatch
        );
      })
      .slice(0, 14);
  }, [tables, q]);

  const knowledgeDocs = ['docs', 'attachments'].filter(
    (d) => !q || d.includes(q) || 'knowledge'.includes(q) || 'clickup'.includes(q)
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida no catálogo"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#151525]/35 p-4 pt-16 sm:pt-24"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[var(--border-default)] rounded-xl w-full max-w-[600px] shadow-2xl overflow-hidden flex flex-col max-h-[75dvh]"
      >
        <div className="flex items-center gap-3 px-4 h-13 border-b border-[var(--border-default)] shrink-0">
          <Search size={17} className="text-[var(--text-secondary)] shrink-0" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar tabelas, colunas, conectores ou docs..."
            aria-label="Buscar no catálogo"
            className="flex-1 bg-transparent outline-none text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca"
            className="p-1.5 rounded-lg hover:bg-[var(--hover-neutral)] text-[var(--text-secondary)]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="custom-scroll overflow-y-auto p-3 space-y-4 text-[13px]">
          {(!q || 'visão geral'.includes(q) || 'overview'.includes(q)) && (
            <div>
              <div className="px-2.5 pb-1 text-[11.5px] font-semibold text-[var(--text-secondary)]">
                Início rápido
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectOverview();
                  onClose();
                }}
                className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 hover:bg-[var(--bg-canvas)] text-left"
              >
                <LayoutDashboard size={16} className="text-[var(--brand)] shrink-0" />
                <span className="font-medium text-[var(--text-primary)] flex-1">
                  Visão geral do catálogo e fila de revisão
                </span>
              </button>
            </div>
          )}

          {matchingConnectors.length > 0 && (
            <div>
              <div className="px-2.5 pb-1 text-[11.5px] font-semibold text-[var(--text-secondary)]">
                Conectores e Camadas
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {matchingConnectors.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => {
                      onSelectGroup(c.layer, c.group);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-lg flex items-center gap-2.5 hover:bg-[var(--bg-canvas)] text-left"
                  >
                    <BrandIcon group={c.group} size={15} />
                    <span className="font-medium text-[var(--text-primary)]">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingTables.length > 0 && (
            <div>
              <div className="px-2.5 pb-1 text-[11.5px] font-semibold text-[var(--text-secondary)]">
                Tabelas e Colunas
              </div>
              <div className="space-y-0.5">
                {matchingTables.map((t) => {
                  const name = displayTableName(t);
                  const pending = getPendingCount(t);
                  const discrepancies = getTableDiscrepancies(t);
                  const matchedColIdx = q
                    ? t.fields.findIndex((f) => f.name.toLowerCase().includes(q))
                    : -1;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelectTable(
                          t.id,
                          matchedColIdx >= 0
                            ? matchedColIdx
                            : discrepancies.length > 0
                            ? discrepancies[0].index
                            : undefined
                        );
                        onClose();
                      }}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-3 hover:bg-[var(--bg-canvas)] text-left"
                    >
                      <Table2 size={15} className="text-[var(--text-secondary)] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <code className="font-mono-code font-medium text-[var(--text-primary)] truncate">
                            {t.g.toLowerCase()}.{name}
                          </code>
                          <span className="text-[11.5px] text-[var(--text-secondary)]">
                            {t.l.toLowerCase()}
                          </span>
                        </div>
                        {matchedColIdx >= 0 && !name.includes(q) && (
                          <p className="text-[11.5px] text-[var(--brand)] font-mono-code truncate">
                            coluna: {t.fields[matchedColIdx].name}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[11.5px] tabular-nums">
                        {discrepancies.length > 0 && (
                          <span className="text-[var(--warning)] inline-flex items-center gap-1 font-semibold">
                            <AlertTriangle size={12} />
                            Divergência
                          </span>
                        )}
                        {pending > 0 && (
                          <span className="text-[var(--ai)] inline-flex items-center gap-1">
                            <Sparkles size={11} />
                            {pending}
                          </span>
                        )}
                        <span className="text-[var(--text-secondary)]">{fmtNumber(t.n)} lin.</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {knowledgeDocs.length > 0 && (
            <div>
              <div className="px-2.5 pb-1 text-[11.5px] font-semibold text-[var(--text-secondary)]">
                ClickUp Knowledge
              </div>
              {knowledgeDocs.map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() => {
                    onToast('Este recurso vai para o Knowledge.');
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-lg flex items-center gap-3 hover:bg-[var(--bg-canvas)] text-left"
                >
                  <BookOpen size={15} className="text-[var(--text-secondary)] shrink-0" />
                  <code className="font-mono-code text-[var(--text-primary)]">{res}</code>
                  <span className="text-[12px] text-[var(--text-secondary)] ml-auto">
                    Recurso de Knowledge
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchingConnectors.length === 0 &&
            matchingTables.length === 0 &&
            knowledgeDocs.length === 0 && (
              <p className="py-6 text-center text-[var(--text-secondary)]">
                Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
              </p>
            )}
        </div>
      </div>
    </div>
  );
};
