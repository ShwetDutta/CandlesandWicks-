import React, { useState } from 'react';
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { getSupabaseBrowserClient } from '../../lib/supabaseClient';

interface AdminSettingsSectionProps {
  adminEmail: string;
  sessionExpiresAt: number | null;
  onLogout: () => void;
}

export const AdminSettingsSection: React.FC<AdminSettingsSectionProps> = ({
  adminEmail,
  sessionExpiresAt,
  onLogout,
}) => {
  const [sendingReset, setSendingReset] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handlePasswordReset = async () => {
    if (sendingReset || !adminEmail) return;
    setSendingReset(true);
    setResetFeedback(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(adminEmail, {
        redirectTo: `${window.location.origin}/admin`,
      });
      if (error) {
        setResetFeedback({
          type: 'error',
          message: 'Unable to send reset email right now. Please try again shortly.',
        });
      } else {
        setResetFeedback({
          type: 'success',
          message: `Password reset instructions have been sent to ${adminEmail}.`,
        });
      }
    } catch {
      setResetFeedback({
        type: 'error',
        message: 'Could not reach Supabase Auth. Check your connection and try again.',
      });
    } finally {
      setSendingReset(false);
    }
  };

  const expiryDisplay = sessionExpiresAt
    ? new Date(sessionExpiresAt * 1000).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Auto-refreshing';

  const environmentLabel = import.meta.env.DEV ? 'Local Development' : 'Production';

  return (
    <div className="max-w-[44rem] space-y-6">
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <div className="flex items-center gap-2 text-[var(--emerald-bright)] mb-4">
          <ShieldCheck className="h-4 w-4" />
          <span className="type-label">SESSION &amp; ACCESS</span>
        </div>

        <dl className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          <div className="py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <dt className="type-label text-[var(--text-dim)]">Administrator email</dt>
            <dd className="font-mono text-[0.875rem] text-[var(--text)]">{adminEmail}</dd>
          </div>
          <div className="py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <dt className="type-label text-[var(--text-dim)]">Session status</dt>
            <dd className="inline-flex items-center gap-2 font-mono text-[0.825rem] text-[var(--emerald-bright)]">
              <span className="h-2 w-2 rounded-full bg-[var(--emerald-bright)]" />
              Active (verified allowlist)
            </dd>
          </div>
          <div className="py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <dt className="type-label text-[var(--text-dim)]">Current token expiry</dt>
            <dd className="font-mono text-[0.825rem] text-[var(--text-muted)]">{expiryDisplay}</dd>
          </div>
          <div className="py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <dt className="type-label text-[var(--text-dim)]">Dashboard version</dt>
            <dd className="font-mono text-[0.825rem] text-[var(--text-muted)]">
              v1.0.0 · {environmentLabel}
            </dd>
          </div>
          <div className="py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <dt className="type-label text-[var(--text-dim)]">Operational mode</dt>
            <dd className="font-mono text-[0.825rem] text-[var(--silver-2)]">
              Read-only waitlist monitoring &amp; CSV export
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-5">
        <div>
          <h2 className="type-h3 text-[var(--text)]">Account security</h2>
          <p className="mt-1 type-small text-[var(--text-muted)]">
            Trigger a Supabase password reset email or end your active dashboard session.
          </p>
        </div>

        {resetFeedback ? (
          <div
            role="status"
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 py-2.5 text-[0.875rem] text-[var(--text)]"
          >
            {resetFeedback.message}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={sendingReset}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] font-medium text-[var(--text)] transition-colors hover:border-[var(--emerald-bright)]/50 disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="h-4 w-4 text-[var(--emerald-bright)]" />
            <span>{sendingReset ? 'Sending reset link…' : 'Send password reset email'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] font-medium text-[var(--silver-2)] transition-colors hover:border-[var(--silver-1)] hover:text-[var(--text)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
