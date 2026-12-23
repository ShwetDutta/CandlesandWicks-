import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { AdminRegistrationItem } from '../../lib/adminApi';
import {
  formatDateTime,
  formatExperience,
  formatGoal,
  formatInvolvement,
  formatRegistrationStatus,
  formatWelcomeStatus,
  getStatusBadgeClasses,
} from './AdminFormatters';

interface AdminRegistrationDrawerProps {
  item: AdminRegistrationItem | null;
  onClose: () => void;
}

const DetailRow: React.FC<{
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}> = ({ label, value, mono = false }) => (
  <div className="py-3 border-b border-[var(--line)] flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-dim)] shrink-0">
      {label}
    </dt>
    <dd
      className={`text-[0.9375rem] text-[var(--text)] break-words sm:text-right ${
        mono ? 'font-mono text-[0.825rem]' : ''
      }`}
    >
      {value}
    </dd>
  </div>
);

export const AdminRegistrationDrawer: React.FC<AdminRegistrationDrawerProps> = ({
  item,
  onClose,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const utmSummary = [
    item.utm_source ? `source=${item.utm_source}` : null,
    item.utm_medium ? `medium=${item.utm_medium}` : null,
    item.utm_campaign ? `campaign=${item.utm_campaign}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-reg-name"
        onClick={(e) => e.stopPropagation()}
        className="relative h-full w-full max-w-[520px] overflow-y-auto border-l border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <p className="type-label text-[var(--emerald-bright)] mb-1">
              REGISTRATION RECORD
            </p>
            <h2 id="drawer-reg-name" className="type-h2 text-[var(--text)]">
              {item.name}
            </h2>
            <p className="mt-1 font-mono text-[0.825rem] text-[var(--text-muted)] break-all">
              {item.email}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close registration details"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--silver-2)] transition-colors hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] ${getStatusBadgeClasses(
              item.registration_status
            )}`}
          >
            {formatRegistrationStatus(item.registration_status)}
          </span>
          <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--bg-raised)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--silver-2)]">
            Marketing: {item.marketing_consent ? 'Opted in' : 'Not opted in'}
          </span>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h3 className="type-label text-[var(--silver-2)] mb-2">Identity &amp; Status</h3>
            <dl>
              <DetailRow label="Signup timestamp" value={formatDateTime(item.signup_timestamp)} mono />
              <DetailRow label="Marketing consent" value={item.marketing_consent ? 'Opted in' : 'Not opted in'} />
              <DetailRow label="Consent timestamp" value={formatDateTime(item.consent_at)} mono />
              <DetailRow label="Consent version" value={item.consent_text_version || 'Not recorded'} mono />
              <DetailRow label="Welcome email status" value={formatWelcomeStatus(item.welcome_email_status)} />
              <DetailRow label="Welcome email sent" value={formatDateTime(item.welcome_email_sent_at)} mono />
              <DetailRow label="Last updated" value={formatDateTime(item.updated_at)} mono />
            </dl>
          </div>

          <div>
            <h3 className="type-label text-[var(--silver-2)] mb-2">Step 2 Tailoring Profile</h3>
            <dl>
              <DetailRow label="Country" value={item.country || 'Not provided'} />
              <DetailRow label="Trading experience" value={formatExperience(item.experience)} />
              <DetailRow label="Markets of interest" value={item.markets || 'Not provided'} />
              <DetailRow label="Goal" value={formatGoal(item.goal)} />
              <DetailRow label="Involvement" value={formatInvolvement(item.involvement)} />
              <DetailRow
                label="WhatsApp number"
                value={item.whatsapp || 'Not provided'}
                mono={Boolean(item.whatsapp)}
              />
              <DetailRow
                label="WhatsApp consent"
                value={item.whatsapp_ok ? 'Opted in' : 'No'}
              />
            </dl>
          </div>

          <div>
            <h3 className="type-label text-[var(--silver-2)] mb-2">Attribution</h3>
            <dl>
              <DetailRow label="Signup source" value={item.signup_source || 'Direct / none'} mono />
              <DetailRow label="UTM parameters" value={utmSummary || 'None recorded'} mono />
              <DetailRow label="Landing page path" value={item.landing_path || 'Not recorded'} mono />
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
