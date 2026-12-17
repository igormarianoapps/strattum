export type LayerType = 'Raw' | 'Clean';
export type ConnectorGroup = 'HubSpot' | 'Shopify' | 'Stripe' | 'ClickUp';
export type PiiLevel = 'Sem PII' | 'PII' | 'PII sensível' | 'Mascarar';
export type ReviewStatus = 'pending' | 'accepted' | 'edited' | 'rejected';
export type FieldRole = 'pk' | 'fk' | 'status' | 'pii' | 'attribute';

export interface MetaItem {
  v: string;
  aiSuggested?: string;
  aiReason?: string;
  pending: boolean;
  status: ReviewStatus;
}

export interface FieldItem {
  name: string;
  on: boolean;
  type: string;
  desc: string;
  aiSuggestedDesc: string;
  aiReason?: string;
  pending: boolean;
  status: ReviewStatus;
  pii: PiiLevel;
  role?: FieldRole;
  relationTarget?: string;
  roleNote?: string;
}

export interface TableItem {
  id: number;
  g: ConnectorGroup;
  name: string;
  n: number;
  l: LayerType;
  source: TableItem | null;
  on: boolean;
  sync: number;
  fields: FieldItem[];
  meta: MetaItem[];
  incremental?: boolean;
  draft?: boolean;
  cursor?: string;
  cursorDraft?: string;
  aiPrepared?: boolean;
  aiPreparedAt?: string;
}

export interface AccessRule {
  person: string;
  scope: 'Todos os registros' | 'Apenas registros próprios';
}

export interface AccessState {
  rules: AccessRule[];
  history: string[];
}

export interface DiscrepancyInfo {
  hasDiscrepancy: boolean;
  headline: string;
  explanation: string;
  evidenceSummary: string;
}

export interface FieldEvidence {
  totalRows: number;
  filledCount: number;
  nullCount: number;
  fillRate: number;
  distinctCount: number;
  isUnique: boolean;
  semanticType: 'número' | 'data' | 'texto';
  numericStats?: { min: number; max: number; mean: number; median: number };
  dateStats?: { min: string; max: string; recentLabel: string };
  topValues: Array<{ value: string; count: number; pct: number }>;
  samples: string[];
  discrepancy: DiscrepancyInfo | null;
}

export type WorkspaceMode = 'overview' | 'table' | 'group';
export type TableMainTab =
  | 'overview'
  | 'data'
  | 'profile'
  | 'semantics'
  | 'lineage'
  | 'load'
  | 'access'
  | 'governance';
export type GovernanceSubTab = 'pii' | 'context';
export type GroupTab = 'schema' | 'access' | 'consistency';

export interface PendingSuggestionRow {
  id: string;
  tableName: string;
  targetName: string;
  kind: 'Metadado' | 'Coluna';
  suggestion: string;
  reason: string;
  hasDiscrepancy?: boolean;
  onInspect?: () => void;
}

export interface ConfirmationModalState {
  title: string;
  description: string;
  scopeItems: string[];
  suggestions?: PendingSuggestionRow[];
  requireDoubleConfirm?: boolean;
  warningNote?: string;
  confirmLabel: string;
  variant?: 'primary' | 'danger' | 'warning';
  onConfirm: (selectedSuggestionIds?: string[]) => void;
}
