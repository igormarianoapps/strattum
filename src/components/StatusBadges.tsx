import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Pencil,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PiiLevel, ReviewStatus } from '../types/catalog';

export const ReviewStatusBadge: React.FC<{
  status: ReviewStatus;
  pending: boolean;
  compact?: boolean;
}> = ({ status, pending, compact = false }) => {
  if (pending || status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--ai-subtle)] border border-[var(--ai-border)] text-[var(--ai)] text-[11.5px] font-medium whitespace-nowrap">
        <Sparkles size={12} className="shrink-0" />
        {compact ? 'Sugestão IA' : 'Sugestão da IA · Não confirmada'}
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--danger-subtle)] border border-[var(--danger-border)] text-[var(--danger)] text-[11.5px] font-medium whitespace-nowrap">
        <XCircle size={12} className="shrink-0" />
        Rejeitado
      </span>
    );
  }
  if (status === 'edited') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-primary)] text-[11.5px] font-medium whitespace-nowrap">
        <Pencil size={12} className="shrink-0 text-[var(--text-secondary)]" />
        {compact ? 'Revisado' : 'Revisado · Editado'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--success-subtle)] border border-[var(--success-border)] text-[var(--success)] text-[11.5px] font-medium whitespace-nowrap">
      <CheckCircle2 size={12} className="shrink-0" />
      Aprovado
    </span>
  );
};

export const DiscrepancyBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--warning-subtle)] border border-[var(--warning-border)] text-[var(--warning)] text-[11.5px] font-semibold whitespace-nowrap">
    <AlertTriangle size={12} className="shrink-0" />
    {compact ? 'Divergência' : 'Divergência nos dados'}
  </span>
);

export const PiiBadge: React.FC<{ level: PiiLevel }> = ({ level }) => {
  if (level === 'Sem PII') {
    return (
      <span className="inline-flex items-center text-[12px] text-[var(--text-secondary)] whitespace-nowrap">
        Sem PII
      </span>
    );
  }
  if (level === 'Mascarar') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--danger-subtle)] border border-[var(--danger-border)] text-[var(--danger)] text-[11.5px] font-medium whitespace-nowrap">
        <ShieldAlert size={12} className="shrink-0" />
        Mascarar
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--warning-subtle)] border border-[var(--warning-border)] text-[var(--warning)] text-[11.5px] font-medium whitespace-nowrap">
      <ShieldAlert size={12} className="shrink-0" />
      {level}
    </span>
  );
};

export const PrimaryKeyBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    title="Chave primária estrutural da tabela — permanece no contexto da IA"
    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--brand-subtle)] border border-[var(--brand-border)] text-[var(--brand)] text-[11px] font-semibold whitespace-nowrap"
  >
    <KeyRound size={11} className="shrink-0" />
    {compact ? 'PK' : 'PK · Obrigatória'}
  </span>
);
