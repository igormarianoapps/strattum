import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CatalogOverview } from './components/CatalogOverview';
import { CatalogTree } from './components/CatalogTree';
import { GroupWorkspace } from './components/GroupWorkspace';
import { HeaderBar, LeftNavRail } from './components/HeaderAndNav';
import {
  AiPrepSummaryModal,
  CommandPaletteModal,
  ConfirmModal,
  EditModal,
  EditModalConfig,
  GrantAccessModal,
} from './components/Modals';
import { TableWorkspace } from './components/TableWorkspace';
import {
  buildInitialTables,
  CONNECTOR_GROUPS,
  createTableItem,
  displayTableName,
  getFieldAiReason,
  getMetaAiReason,
  getPendingCount,
  getTableDiscrepancies,
  isEmailFieldName,
  isPiiLevel,
  META_LABELS,
} from './data/catalogSeed';
import {
  AccessRule,
  AccessState,
  ConfirmationModalState,
  ConnectorGroup,
  GovernanceSubTab,
  GroupTab,
  LayerType,
  PendingSuggestionRow,
  PiiLevel,
  TableItem,
  TableMainTab,
  WorkspaceMode,
} from './types/catalog';

const TABLE_TAB_ORDER: TableMainTab[] = [
  'overview',
  'data',
  'profile',
  'semantics',
  'lineage',
  'load',
  'access',
  'governance',
];

export default function App() {
  const [tables, setTables] = useState<TableItem[]>(() => buildInitialTables());
  const [mode, setMode] = useState<WorkspaceMode>('overview');
  const [currentTableId, setCurrentTableId] = useState<number | null>(4);
  const [activeLayer, setActiveLayer] = useState<LayerType>('Raw');
  const [activeGroup, setActiveGroup] = useState<ConnectorGroup>('HubSpot');

  const [tableTab, setTableTab] = useState<TableMainTab>('overview');
  const [governanceSubTab, setGovernanceSubTab] = useState<GovernanceSubTab>('pii');
  const [groupTab, setGroupTab] = useState<GroupTab>('schema');
  const [selectedColIndex, setSelectedColIndex] = useState<number | null>(null);

  const [openNodes, setOpenNodes] = useState<Set<string>>(
    () =>
      new Set([
        'Raw',
        'RawHubSpot',
        'RawShopify',
        'RawStripe',
        'RawClickUp',
        'CleanHubSpot',
        'CleanShopify',
        'CleanStripe',
        'CleanClickUp',
      ])
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const [rolesByKey, setRolesByKey] = useState<Record<string, AccessState>>({});
  const [consistencySettings, setConsistencySettings] = useState<Record<string, string>>({});

  const [confirmState, setConfirmState] = useState<ConfirmationModalState | null>(null);
  const [editModal, setEditModal] = useState<EditModalConfig | null>(null);
  const [grantModalOpen, setGrantModalOpen] = useState(false);
  const [aiPrepModalOpen, setAiPrepModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Restore hash route if present
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    if (hash === 'overview') {
      setMode('overview');
      return;
    }
    const [l, g, n, i] = hash.split('/');
    if (
      (l === 'Raw' || l === 'Clean') &&
      CONNECTOR_GROUPS.includes(g as ConnectorGroup)
    ) {
      const group = g as ConnectorGroup;
      setActiveLayer(l);
      setActiveGroup(group);
      setOpenNodes((prev) => new Set([...prev, l, `${l}${group}`]));
      if (n) {
        const found = tables.find((t) => t.l === l && t.g === group && t.name === n);
        if (found) {
          setCurrentTableId(found.id);
          setMode('table');
          const tabIdx = Number(i);
          setTableTab(TABLE_TAB_ORDER[tabIdx] || 'overview');
        }
      } else {
        setMode('group');
        const tabIdx = Number(i);
        if (tabIdx === 1) setGroupTab('access');
        else if (tabIdx === 2) setGroupTab('consistency');
        else setGroupTab('schema');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K opens Quick Search Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentTable = useMemo(
    () => (currentTableId !== null ? tables.find((t) => t.id === currentTableId) || null : null),
    [tables, currentTableId]
  );

  // Sync URL hash cleanly for deep-linking
  useEffect(() => {
    try {
      let target = 'overview';
      if (mode === 'table' && currentTable) {
        const tabNum = Math.max(0, TABLE_TAB_ORDER.indexOf(tableTab));
        target = `${currentTable.l}/${currentTable.g}/${currentTable.name}/${tabNum}`;
      } else if (mode === 'group') {
        const tabNum = groupTab === 'schema' ? 0 : groupTab === 'access' ? 1 : 2;
        target = `${activeLayer}/${activeGroup}//${tabNum}`;
      }
      if (window.location.hash.slice(1) !== target) {
        window.history.replaceState(null, '', `#${target}`);
      }
    } catch {
      // Ignore restricted history API contexts
    }
  }, [mode, currentTable, tableTab, activeLayer, activeGroup, groupTab]);

  const summaryStats = useMemo(() => {
    const raw = tables.filter((t) => t.l === 'Raw');
    const clean = tables.filter((t) => t.l === 'Clean');
    const totalPending = tables.reduce((acc, t) => acc + getPendingCount(t), 0);
    const totalDiscrepancies = tables.reduce(
      (acc, t) => acc + getTableDiscrepancies(t).length,
      0
    );
    return {
      rawTotal: raw.length,
      rawContext: raw.filter((t) => t.on).length,
      rawWithData: raw.filter((t) => t.n > 0).length,
      cleanTotal: clean.length,
      cleanContext: clean.filter((t) => t.on).length,
      totalPending,
      totalDiscrepancies,
    };
  }, [tables]);

  const handleToggleNode = (key: string) => {
    setOpenNodes((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSelectOverview = () => {
    setMode('overview');
    setSelectedColIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGroup = (
    layer: LayerType,
    group: ConnectorGroup,
    tab: GroupTab = 'schema'
  ) => {
    setActiveLayer(layer);
    setActiveGroup(group);
    setGroupTab(tab);
    setMode('group');
    setSelectedColIndex(null);
    setOpenNodes((prev) => new Set([...prev, layer, `${layer}${group}`]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTable = (
    tableId: number,
    focusColIndex?: number,
    initialTab: TableMainTab = 'overview'
  ) => {
    const target = tables.find((t) => t.id === tableId);
    if (!target) return;
    setCurrentTableId(target.id);
    setActiveLayer(target.l);
    setActiveGroup(target.g);
    setMode('table');
    setTableTab(initialTab);
    setSelectedColIndex(focusColIndex !== undefined ? focusColIndex : null);
    setOpenNodes((prev) => new Set([...prev, target.l, `${target.l}${target.g}`]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToCityDiscrepancy = () => {
    const contacts = tables.find(
      (t) => t.l === 'Raw' && t.g === 'HubSpot' && t.name === 'contacts'
    );
    if (!contacts) return;
    const cityIdx = contacts.fields.findIndex((f) => f.name === 'city');
    handleSelectTable(contacts.id, cityIdx >= 0 ? cityIdx : undefined, 'overview');
  };

  const handleToggleTableContextById = (tableId: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, on: !t.on } : t))
    );
  };

  const handleLoadTableDataById = (tableId: number) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? { ...t, sync: 0, n: !t.n ? 12 : t.n, on: !t.n ? true : t.on }
          : t
      )
    );
    showToast('Carga simulada concluída');
  };

  const handleSyncGroupDirect = (layer: LayerType, group: ConnectorGroup, load: boolean) => {
    setTables((prev) =>
      prev.map((t) =>
        t.l === layer && t.g === group
          ? { ...t, sync: 0, n: load && !t.n ? 12 : t.n, on: load && !t.n ? true : t.on }
          : t
      )
    );
    showToast(load ? 'Carga simulada concluída' : 'Schema atualizado na simulação');
  };

  const buildSuggestionRows = (targetTables: TableItem[]): PendingSuggestionRow[] => {
    const rows: PendingSuggestionRow[] = [];
    targetTables.forEach((t) => {
      const tableLabel = `${t.g.toLowerCase()}.${displayTableName(t)} (${t.l.toLowerCase()})`;
      const discCols = new Set(getTableDiscrepancies(t).map((d) => d.index));

      t.meta.forEach((m, idx) => {
        if (!m.pending) return;
        rows.push({
          id: `t-${t.id}-m-${idx}`,
          tableName: tableLabel,
          targetName: META_LABELS[idx],
          kind: 'Metadado',
          suggestion: m.v || 'Não informado',
          reason: getMetaAiReason(t, m, idx),
          onInspect: () => handleSelectTable(t.id, undefined, 'overview'),
        });
      });

      t.fields.forEach((f, idx) => {
        if (!f.pending) return;
        rows.push({
          id: `t-${t.id}-f-${idx}`,
          tableName: tableLabel,
          targetName: f.name,
          kind: 'Coluna',
          suggestion: f.desc || 'Não informado',
          reason: getFieldAiReason(t, f),
          hasDiscrepancy: discCols.has(idx),
          onInspect: () => handleSelectTable(t.id, idx, 'overview'),
        });
      });
    });

    rows.sort((a, b) => Number(Boolean(b.hasDiscrepancy)) - Number(Boolean(a.hasDiscrepancy)));
    return rows;
  };

  const handleBatchAcceptAllCatalog = () => {
    const affectedTables = tables.filter((t) => getPendingCount(t) > 0);
    const totalPending = summaryStats.totalPending;
    const discrepancies = tables.flatMap((t) =>
      getTableDiscrepancies(t).map((d) => ({ table: t, field: d.field, evidence: d.evidence }))
    );

    const suggestions = buildSuggestionRows(affectedTables);

    setConfirmState({
      title: `Revisar e confirmar sugestões da IA no catálogo`,
      description:
        'Selecione abaixo quais sugestões deseja aplicar em metadados e colunas. As sugestões não marcadas permanecerão pendentes.',
      scopeItems: [
        `${totalPending} sugestões pendentes distribuídas em ${affectedTables.length} tabelas`,
        'Metadados de tabela (Descrição, Uma linha é, Nome de exibição) e descrições de colunas pendentes',
      ],
      suggestions,
      requireDoubleConfirm: true,
      warningNote:
        discrepancies.length > 0
          ? `Atenção: existe ${discrepancies.length} divergência detectada (ex.: coluna "${
              discrepancies[0].field.name
            }" em ${displayTableName(
              discrepancies[0].table
            )} afirma ser obrigatória, mas ${
              discrepancies[0].evidence.discrepancy?.evidenceSummary || ''
            }). Você pode desmarcá-la abaixo se preferir.`
          : undefined,
      confirmLabel: 'Confirmar selecionadas',
      variant: discrepancies.length > 0 ? 'warning' : 'primary',
      onConfirm: (selectedSuggestionIds) => {
        const selectedSet = selectedSuggestionIds ? new Set(selectedSuggestionIds) : null;
        let appliedCount = 0;

        setTables((prev) =>
          prev.map((t) => ({
            ...t,
            meta: t.meta.map((m, idx) => {
              if (!m.pending) return m;
              if (selectedSet && !selectedSet.has(`t-${t.id}-m-${idx}`)) return m;
              appliedCount += 1;
              return { ...m, pending: false, status: 'accepted' };
            }),
            fields: t.fields.map((f, idx) => {
              if (!f.pending) return f;
              if (selectedSet && !selectedSet.has(`t-${t.id}-f-${idx}`)) return f;
              appliedCount += 1;
              return { ...f, pending: false, status: 'accepted' };
            }),
          }))
        );

        const count = selectedSet ? selectedSet.size : appliedCount || totalPending;
        showToast(
          `${count} ${count === 1 ? 'sugestão da IA aprovada' : 'sugestões da IA aprovadas'}`
        );
      },
    });
  };

  const handleBatchTableReview = (accept: boolean) => {
    if (!currentTable) return;
    const count = getPendingCount(currentTable);
    const discrepancies = getTableDiscrepancies(currentTable);
    const suggestions = accept ? buildSuggestionRows([currentTable]) : undefined;

    setConfirmState({
      title: accept
        ? `Revisar e confirmar sugestões em ${displayTableName(currentTable)}`
        : `Rejeitar ${count} sugestões em ${displayTableName(currentTable)}`,
      description: accept
        ? 'Selecione abaixo quais sugestões pendentes desta tabela deseja aceitar. As não marcadas permanecerão pendentes.'
        : 'Todas as sugestões pendentes desta tabela serão descartadas e ficarão marcadas como Não informado.',
      scopeItems: [
        `Tabela: ${currentTable.g.toLowerCase()}.${displayTableName(currentTable)} (${
          currentTable.l
        })`,
        `${count} ${count === 1 ? 'item pendente' : 'itens pendentes'}`,
      ],
      suggestions,
      requireDoubleConfirm: accept,
      warningNote:
        accept && discrepancies.length > 0
          ? `Atenção: a coluna "${discrepancies[0].field.name}" apresenta divergência nos dados (${
              discrepancies[0].evidence.discrepancy?.evidenceSummary || ''
            }). Você pode desmarcá-la abaixo se preferir.`
          : undefined,
      confirmLabel: accept ? 'Confirmar selecionadas' : 'Rejeitar todas',
      variant: !accept ? 'danger' : discrepancies.length > 0 ? 'warning' : 'primary',
      onConfirm: (selectedSuggestionIds) => {
        const selectedSet = selectedSuggestionIds ? new Set(selectedSuggestionIds) : null;
        setTables((prev) =>
          prev.map((t) => {
            if (t.id !== currentTable.id) return t;
            return {
              ...t,
              meta: t.meta.map((m, idx) => {
                if (!m.pending) return m;
                if (accept && selectedSet && !selectedSet.has(`t-${t.id}-m-${idx}`)) return m;
                return {
                  ...m,
                  v: accept ? m.v : '',
                  pending: false,
                  status: accept ? 'accepted' : 'rejected',
                };
              }),
              fields: t.fields.map((f, idx) => {
                if (!f.pending) return f;
                if (accept && selectedSet && !selectedSet.has(`t-${t.id}-f-${idx}`)) return f;
                return {
                  ...f,
                  desc: accept ? f.desc : '',
                  pending: false,
                  status: accept ? 'accepted' : 'rejected',
                };
              }),
            };
          })
        );
        if (accept) {
          const applied = selectedSet ? selectedSet.size : count;
          showToast(
            `${applied} ${applied === 1 ? 'sugestão da tabela aprovada' : 'sugestões da tabela aprovadas'}`
          );
        } else {
          showToast('Sugestões da tabela rejeitadas');
        }
      },
    });
  };

  const updateCurrentTable = (updater: (t: TableItem) => TableItem) => {
    if (!currentTable) return;
    setTables((prev) => prev.map((t) => (t.id === currentTable.id ? updater(t) : t)));
  };

  const handleAcceptMeta = (metaIdx: number) => {
    updateCurrentTable((t) => ({
      ...t,
      meta: t.meta.map((m, i) =>
        i === metaIdx ? { ...m, pending: false, status: 'accepted' } : m
      ),
    }));
  };

  const handleRejectMeta = (metaIdx: number) => {
    updateCurrentTable((t) => ({
      ...t,
      meta: t.meta.map((m, i) =>
        i === metaIdx ? { ...m, v: '', pending: false, status: 'rejected' } : m
      ),
    }));
  };

  const handleEditMeta = (metaIdx: number) => {
    if (!currentTable) return;
    const item = currentTable.meta[metaIdx];
    setEditModal({
      title: META_LABELS[metaIdx],
      initialValue: item.v,
      multiline: metaIdx < 2,
      onSave: (val) => {
        updateCurrentTable((t) => ({
          ...t,
          meta: t.meta.map((m, i) =>
            i === metaIdx ? { ...m, v: val, pending: false, status: 'edited' } : m
          ),
        }));
        showToast(`${META_LABELS[metaIdx]} atualizado`);
      },
    });
  };

  const handleAcceptCol = (colIdx: number) => {
    updateCurrentTable((t) => ({
      ...t,
      fields: t.fields.map((f, i) =>
        i === colIdx ? { ...f, pending: false, status: 'accepted' } : f
      ),
    }));
  };

  const handleRejectCol = (colIdx: number) => {
    updateCurrentTable((t) => ({
      ...t,
      fields: t.fields.map((f, i) =>
        i === colIdx ? { ...f, desc: '', pending: false, status: 'rejected' } : f
      ),
    }));
  };

  const handleEditCol = (colIdx: number) => {
    if (!currentTable) return;
    const field = currentTable.fields[colIdx];
    setEditModal({
      title: `Descrição · ${field.name}`,
      initialValue: field.desc,
      multiline: true,
      onSave: (val) => {
        updateCurrentTable((t) => ({
          ...t,
          fields: t.fields.map((f, i) =>
            i === colIdx ? { ...f, desc: val, pending: false, status: 'edited' } : f
          ),
        }));
        showToast(`Descrição de ${field.name} salva`);
      },
    });
  };

  const handleChangeColPii = (colIdx: number, pii: PiiLevel) => {
    updateCurrentTable((t) => ({
      ...t,
      aiPrepared: false,
      fields: t.fields.map((f, i) => (i === colIdx ? { ...f, pii } : f)),
    }));
  };

  const handleToggleColContext = (colIdx: number) => {
    if (colIdx === 0) return;
    updateCurrentTable((t) => ({
      ...t,
      aiPrepared: false,
      fields: t.fields.map((f, i) => (i === colIdx ? { ...f, on: !f.on } : f)),
    }));
  };

  const handleRemovePiiFromContext = (emailOnly: boolean) => {
    if (!currentTable) return;
    const removedNames: string[] = [];
    updateCurrentTable((t) => ({
      ...t,
      aiPrepared: false,
      fields: t.fields.map((f, i) => {
        if (i === 0) return f;
        const matches = isPiiLevel(f.pii) && f.on && (!emailOnly || isEmailFieldName(f.name));
        if (matches) {
          removedNames.push(f.name);
          return { ...f, on: false };
        }
        return f;
      }),
    }));
    if (removedNames.length > 0) {
      showToast(
        `${removedNames.join(', ')} ${
          removedNames.length === 1 ? 'removida' : 'removidas'
        } do contexto da IA`
      );
    }
  };

  const handleConfirmAiPrep = () => {
    if (!currentTable) return;
    updateCurrentTable((t) => ({
      ...t,
      aiPrepared: true,
      aiPreparedAt: 'agora',
    }));
    showToast(`Preparação de ${displayTableName(currentTable)} para a IA concluída`);
  };

  const handleBulkColContext = (turnOn: boolean) => {
    if (!currentTable) return;
    const affectedCount = currentTable.fields.length - 1;
    setConfirmState({
      title: turnOn
        ? `Adicionar todas as colunas de ${displayTableName(currentTable)} ao contexto`
        : `Remover colunas de ${displayTableName(currentTable)} do contexto`,
      description: turnOn
        ? 'Todas as colunas da tabela passarão a ficar disponíveis no contexto de IA.'
        : 'Todas as colunas secundárias serão removidas do contexto de IA. A chave primária (id) permanecerá ativa.',
      scopeItems: [
        `Tabela: ${displayTableName(currentTable)}`,
        `${affectedCount} colunas secundárias serão ${turnOn ? 'incluídas' : 'removidas'}`,
        'A chave primária permanece no contexto por regra estrutural',
      ],
      confirmLabel: turnOn ? 'Adicionar todas' : 'Remover todas',
      variant: turnOn ? 'primary' : 'warning',
      onConfirm: () => {
        updateCurrentTable((t) => ({
          ...t,
          on: true,
          aiPrepared: false,
          fields: t.fields.map((f, idx) => ({ ...f, on: idx === 0 || turnOn })),
        }));
        if (!turnOn) {
          showToast('A chave primária permanece no contexto.');
        } else {
          showToast('Todas as colunas adicionadas ao contexto.');
        }
      },
    });
  };

  const handleNewClean = () => {
    const rawTables = tables.filter((t) => t.l === 'Raw');
    if (rawTables.length === 0) return;

    const defaultSource =
      (mode === 'table' && currentTable?.l === 'Raw' && currentTable) ||
      (mode === 'table' && currentTable?.source) ||
      rawTables.find((t) => t.g === activeGroup) ||
      rawTables[0];

    const sourceOptions = rawTables.map((t) => ({
      id: t.id,
      label: `${t.g.toLowerCase()}.${t.name} (${t.n} linhas)`,
      suggestedName: `${t.name}_clean`,
    }));

    setEditModal({
      title: 'Criar nova tabela clean',
      initialValue: `${defaultSource.name}_clean`,
      sourceLabel: 'Tabela raw de origem',
      sourceOptions,
      initialSourceId: defaultSource.id,
      helperText:
        'Use apenas letras minúsculas, números e underline (_), começando com uma letra.',
      multiline: false,
      validate: (val, selectedSourceId) => {
        if (!/^[a-z][a-z0-9_]{0,60}$/.test(val)) {
          return 'Nome inválido. Use letras minúsculas, números ou underline, começando com letra.';
        }
        const src = rawTables.find((t) => t.id === selectedSourceId) || defaultSource;
        const exists = tables.some((t) => t.l === 'Clean' && t.g === src.g && t.name === val);
        if (exists) {
          return `Já existe uma tabela clean chamada "${val}" em ${src.g}.`;
        }
        return null;
      },
      onSave: (val, selectedSourceId) => {
        const src = rawTables.find((t) => t.id === selectedSourceId) || defaultSource;
        const nextId = tables.reduce((max, t) => Math.max(max, t.id), -1) + 1;
        const newClean = createTableItem(nextId, src.g, val, src.n, 'Clean', src);
        setTables((prev) => [...prev, newClean]);
        setSearchQuery('');
        setCurrentTableId(newClean.id);
        setActiveLayer('Clean');
        setActiveGroup(src.g);
        setMode('table');
        setTableTab('overview');
        setSelectedColIndex(null);
        setOpenNodes((prev) => new Set([...prev, 'Clean', `Clean${src.g}`]));
        showToast(`Tabela clean "${val}" criada.`);
      },
    });
  };

  const handleSync = (load: boolean) => {
    if (mode === 'table' && currentTable) {
      updateCurrentTable((t) => ({
        ...t,
        sync: 0,
        n: load && !t.n ? 12 : t.n,
        on: load && !t.n ? true : t.on,
      }));
    } else {
      setTables((prev) =>
        prev.map((t) =>
          t.l === activeLayer && t.g === activeGroup
            ? {
                ...t,
                sync: 0,
                n: load && !t.n ? 12 : t.n,
                on: load && !t.n ? true : t.on,
              }
            : t
        )
      );
    }
    showToast(load ? 'Carga simulada concluída' : 'Schema atualizado na simulação');
  };

  const activeAccessKey =
    mode === 'table' && currentTable ? `t${currentTable.id}` : activeGroup;

  const handleGrantRule = (rule: AccessRule) => {
    setRolesByKey((prev) => {
      const curr = prev[activeAccessKey] || { rules: [], history: [] };
      const filtered = curr.rules.filter((x) => x.person !== rule.person);
      return {
        ...prev,
        [activeAccessKey]: {
          rules: [...filtered, rule],
          history: [`Acesso concedido · ${rule.person}`, ...curr.history],
        },
      };
    });
    showToast(`Acesso concedido para ${rule.person}`);
  };

  const handleRevokeRule = (idx: number) => {
    setRolesByKey((prev) => {
      const curr = prev[activeAccessKey];
      if (!curr) return prev;
      const removed = curr.rules[idx];
      return {
        ...prev,
        [activeAccessKey]: {
          rules: curr.rules.filter((_, i) => i !== idx),
          history: [`Acesso removido · ${removed.person}`, ...curr.history],
        },
      };
    });
  };

  const groupItems = useMemo(
    () => tables.filter((t) => t.l === activeLayer && t.g === activeGroup),
    [tables, activeLayer, activeGroup]
  );

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <HeaderBar
        totalPending={summaryStats.totalPending}
        totalDiscrepancies={summaryStats.totalDiscrepancies}
        treeCollapsed={collapsed}
        onToggleTree={() => setCollapsed((c) => !c)}
        onOpenQuickSearch={() => setCommandOpen(true)}
        onGoOverview={handleSelectOverview}
        onJumpToCityDiscrepancy={handleJumpToCityDiscrepancy}
        onToast={showToast}
      />

      <div className="flex flex-1 items-start">
        <LeftNavRail onSelectOverview={handleSelectOverview} onToast={showToast} />

        <CatalogTree
          tables={tables}
          mode={mode}
          currentTable={currentTable}
          activeLayer={activeLayer}
          activeGroup={activeGroup}
          openNodes={openNodes}
          searchQuery={searchQuery}
          collapsed={collapsed}
          searchInputRef={searchInputRef}
          onSearchChange={setSearchQuery}
          onToggleNode={handleToggleNode}
          onSelectOverview={handleSelectOverview}
          onSelectGroup={(l, g) => handleSelectGroup(l, g, 'schema')}
          onSelectTable={(id) => handleSelectTable(id)}
          onCollapse={() => setCollapsed(true)}
          onToast={showToast}
        />

        {/* Spacious Page-Scrollable Main Canvas */}
        <main className="flex-1 min-w-0 px-5 py-6 sm:px-8 sm:py-7 lg:px-10 lg:py-8 space-y-6">
          {/* Catalog Identity Top Bar */}
          <div className="flex flex-wrap items-end justify-between gap-4 pb-2 border-b border-[var(--border-default)]">
            <div className="space-y-1">
              <h1 className="text-[24px] font-bold leading-8 tracking-[-0.5px] text-[var(--text-primary)]">
                Catálogo de Dados
              </h1>
              <p className="text-[14px] text-[var(--text-secondary)]">
                Explore e gerencie os metadados de suas tabelas e fontes de dados.
              </p>
              <p className="text-[13px] text-[var(--text-secondary)] tabular-nums pt-1">
                <b className="text-[var(--text-primary)] font-semibold">
                  {CONNECTOR_GROUPS.length}
                </b>{' '}
                conectores ·{' '}
                <b className="text-[var(--text-primary)] font-semibold">{summaryStats.rawTotal}</b>{' '}
                tabelas raw ({summaryStats.rawContext} no contexto · {summaryStats.rawWithData} com
                dados) ·{' '}
                <b className="text-[var(--text-primary)] font-semibold">
                  {summaryStats.cleanTotal}
                </b>{' '}
                cleans ({summaryStats.cleanContext} no contexto)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {mode !== 'overview' && summaryStats.totalPending > 0 && (
                <button
                  type="button"
                  onClick={handleBatchAcceptAllCatalog}
                  className="h-9 px-3.5 rounded-lg border border-[var(--ai-border)] bg-[var(--ai-subtle)] text-[var(--ai)] hover:brightness-95 font-medium text-[13px] inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <Sparkles size={14} />
                  {summaryStats.totalPending === 1
                    ? 'Ver 1 sugestão da IA'
                    : `Ver as ${summaryStats.totalPending} sugestões da IA`}
                </button>
              )}

              <button
                type="button"
                id="newClean"
                onClick={handleNewClean}
                className="h-9 px-4 rounded-lg bg-[var(--brand)] text-white text-[13.5px] font-medium inline-flex items-center gap-2 hover:brightness-95 whitespace-nowrap shrink-0"
              >
                ＋ Nova clean
              </button>
            </div>
          </div>

          {mode === 'overview' && (
            <CatalogOverview
              tables={tables}
              collapsed={collapsed}
              onShowTree={() => setCollapsed(false)}
              onSelectTable={handleSelectTable}
              onSelectGroup={handleSelectGroup}
              onToggleTableContextById={handleToggleTableContextById}
              onLoadTableDataById={handleLoadTableDataById}
              onSyncGroup={handleSyncGroupDirect}
              onAcceptAllAi={handleBatchAcceptAllCatalog}
            />
          )}

          {mode === 'group' && (
            <GroupWorkspace
              layer={activeLayer}
              group={activeGroup}
              items={groupItems}
              collapsed={collapsed}
              activeTab={groupTab}
              rolesByKey={rolesByKey}
              consistencySettings={consistencySettings}
              onShowTree={() => setCollapsed(false)}
              onSelectOverview={handleSelectOverview}
              onTabChange={setGroupTab}
              onSelectTable={(id) => handleSelectTable(id)}
              onSync={handleSync}
              onOpenGrantModal={() => setGrantModalOpen(true)}
              onRevokeRule={handleRevokeRule}
              onSaveConsistency={(freq) => {
                setConsistencySettings((prev) => ({ ...prev, [activeGroup]: freq }));
                showToast('Configuração salva');
              }}
            />
          )}

          {mode === 'table' && currentTable && (
            <TableWorkspace
              table={currentTable}
              allTables={tables}
              collapsed={collapsed}
              activeTab={tableTab}
              governanceSubTab={governanceSubTab}
              selectedColIndex={selectedColIndex}
              rolesByKey={rolesByKey}
              onShowTree={() => setCollapsed(false)}
              onSelectOverview={handleSelectOverview}
              onSelectGroup={handleSelectGroup}
              onSelectTable={(id) => handleSelectTable(id)}
              onTabChange={setTableTab}
              onGovernanceSubTabChange={setGovernanceSubTab}
              onSelectColIndex={setSelectedColIndex}
              onToggleTableContext={() =>
                updateCurrentTable((t) => ({ ...t, on: !t.on, aiPrepared: false }))
              }
              onSync={handleSync}
              onAcceptMeta={handleAcceptMeta}
              onEditMeta={handleEditMeta}
              onRejectMeta={handleRejectMeta}
              onBatchAcceptTable={() => handleBatchTableReview(true)}
              onBatchRejectTable={() => handleBatchTableReview(false)}
              onAcceptCol={handleAcceptCol}
              onEditCol={handleEditCol}
              onRejectCol={handleRejectCol}
              onChangeColPii={handleChangeColPii}
              onToggleColContext={handleToggleColContext}
              onBulkColContext={handleBulkColContext}
              onRemovePiiFromContext={handleRemovePiiFromContext}
              onOpenAiPrepModal={() => setAiPrepModalOpen(true)}
              onOpenGrantModal={() => setGrantModalOpen(true)}
              onRevokeRule={handleRevokeRule}
              onUpdateLoadDraft={(incremental, cursor) =>
                updateCurrentTable((t) => ({
                  ...t,
                  draft: incremental,
                  cursorDraft: cursor ?? t.cursorDraft,
                }))
              }
              onSaveLoadConfig={() => {
                updateCurrentTable((t) => ({
                  ...t,
                  incremental: t.draft ?? t.incremental ?? false,
                  cursor: t.cursorDraft || t.cursor,
                }));
                showToast('Configuração salva');
              }}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <CommandPaletteModal
        open={commandOpen}
        tables={tables}
        onClose={() => setCommandOpen(false)}
        onSelectOverview={handleSelectOverview}
        onSelectGroup={(l, g) => handleSelectGroup(l, g, 'schema')}
        onSelectTable={handleSelectTable}
        onToast={showToast}
      />
      <ConfirmModal state={confirmState} onClose={() => setConfirmState(null)} />
      <EditModal config={editModal} onClose={() => setEditModal(null)} />
      <GrantAccessModal
        open={grantModalOpen}
        targetName={
          mode === 'table' && currentTable ? displayTableName(currentTable) : activeGroup
        }
        onClose={() => setGrantModalOpen(false)}
        onGrant={handleGrantRule}
      />
      <AiPrepSummaryModal
        open={aiPrepModalOpen}
        table={currentTable}
        onClose={() => setAiPrepModalOpen(false)}
        onConfirm={handleConfirmAiPrep}
      />

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#252531] text-white px-4 py-2.5 rounded-lg shadow-lg text-[13.5px]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
