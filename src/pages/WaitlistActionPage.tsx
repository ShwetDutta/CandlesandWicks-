import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { siteMeta, waitlistManageCopy } from '../content/copy';
import { buildHrefWithQuery } from '../lib/navigation';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';

export type WaitlistManageAction = 'unsubscribe' | 'cancel';

interface WaitlistActionPageProps {
  action: WaitlistManageAction;
}

type PageStatus = 'checking' | 'ready' | 'submitting' | 'done' | 'invalid' | 'error';

const DEFAULT_SUPABASE_URL = 'https://cvarxdohbblxsgumzvlt.supabase.co';
const subscribeNoop = () => () => {};
const getServerSearch = () => '';
const getClientSearch = () =>
  typeof window !== 'undefined' ? window.location.search : '';
const getServerFalse = () => false;
const getClientTrue = () => true;

function getWaitlistFunctionBaseUrl(): string {
  const configured =
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? '';
  return configured || DEFAULT_SUPABASE_URL;
}

export const WaitlistActionPage: React.FC<WaitlistActionPageProps> = ({ action }) => {
  const copy = action === 'unsubscribe' ? waitlistManageCopy.unsubscribe : waitlistManageCopy.cancel;
  const edgeAction = action === 'unsubscribe' ? 'unsubscribe' : 'cancel-waitlist';
  const tokenPurpose =
    action === 'unsubscribe' ? 'unsubscribe_marketing' : 'cancel_waitlist';

  const isClient = useSyncExternalStore(subscribeNoop, getClientTrue, getServerFalse);
  const rawSearch = useSyncExternalStore(subscribeNoop, getClientSearch, getServerSearch);
  const params = new URLSearchParams(rawSearch);
  const urlStatus = params.get('status');
  const token = params.get('token')?.trim() ?? '';
  const isInvalidQuery = isClient && (urlStatus === 'invalid' || !token);

  const [asyncStatus, setAsyncStatus] = useState<PageStatus>('checking');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!isClient || isInvalidQuery) {
      return;
    }

    let cancelled = false;
    const baseUrl = getWaitlistFunctionBaseUrl();
    const publishableKey =
      (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

    fetch(
      `${baseUrl}/functions/v1/waitlist?action=check-token&purpose=${encodeURIComponent(tokenPurpose)}&token=${encodeURIComponent(token)}`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: publishableKey ? { apikey: publishableKey } : undefined,
      }
    )
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as { valid?: boolean } | null;
        if (!cancelled) {
          setAsyncStatus(res.ok && data?.valid === true ? 'ready' : 'invalid');
        }
      })
      .catch(() => {
        if (!cancelled) {
          // Keep confirmation button usable on transient network glitch; POST enforces validity.
          setAsyncStatus('ready');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isClient, isInvalidQuery, token, tokenPurpose]);

  const status: PageStatus = !isClient
    ? 'checking'
    : isInvalidQuery
      ? 'invalid'
      : asyncStatus;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || status === 'submitting') return;

    setAsyncStatus('submitting');
    setErrorMessage('');

    const baseUrl = getWaitlistFunctionBaseUrl();
    const publishableKey =
      (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

    try {
      const res = await fetch(
        `${baseUrl}/functions/v1/waitlist?action=${encodeURIComponent(edgeAction)}&token=${encodeURIComponent(token)}`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            ...(publishableKey ? { apikey: publishableKey } : {}),
          },
        }
      );

      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.status === 400) {
        setAsyncStatus('invalid');
        return;
      }
      if (!res.ok || data?.ok !== true) {
        setErrorMessage(
          data?.error || 'Something went wrong on our side. Please try again in a moment.'
        );
        setAsyncStatus('error');
        return;
      }

      setAsyncStatus('done');
    } catch {
      setErrorMessage('Could not reach the server. Please check your connection and try again.');
      setAsyncStatus('error');
    }
  };

  return (
    <section
      aria-labelledby="waitlist-action-heading"
      className="relative flex min-h-[calc(100dvh-140px)] items-center overflow-x-clip pt-[104px] pb-[var(--section-pad)] lg:pt-[124px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.08) 0%, transparent 62%)',
        }}
      />

      <Container>
        <div className="mx-auto max-w-[40rem]">
          <div className="relative rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[#12161A]/90 cw-stage-grid p-6 sm:p-10">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.30)]"
            />

            <p className="type-label text-[var(--emerald-bright)] mb-3">{copy.eyebrow}</p>

            {status === 'checking' ? (
              <div aria-busy="true" className="space-y-4 py-2">
                <h1 id="waitlist-action-heading" className="type-display-l text-[var(--text)]">
                  {copy.heading}
                </h1>
                <p className="type-body text-[var(--text-muted)]">{copy.body}</p>
                <div className="h-12 w-56 rounded-full bg-[var(--surface)] animate-pulse" />
              </div>
            ) : status === 'invalid' ? (
              <div className="space-y-5">
                <h1 id="waitlist-action-heading" className="type-display-l text-[var(--text)]">
                  {copy.invalidHeading}
                </h1>
                <p className="type-body text-[var(--text-muted)]">{copy.invalidBody}</p>
              </div>
            ) : status === 'done' ? (
              <div className="space-y-5" role="status" aria-live="polite">
                <h1 id="waitlist-action-heading" className="type-display-l text-[var(--text)]">
                  {copy.successHeading}
                </h1>
                <p className="type-body text-[var(--text-muted)]">{copy.successBody}</p>
              </div>
            ) : (
              <form onSubmit={handleConfirm} className="space-y-6">
                <h1 id="waitlist-action-heading" className="type-display-l text-[var(--text)]">
                  {copy.heading}
                </h1>
                <p className="type-body text-[var(--text-muted)]">{copy.body}</p>

                {errorMessage ? (
                  <p role="alert" className="type-small text-[#E6EAEE] border-l-2 border-[var(--emerald-bright)] pl-3">
                    {errorMessage}
                  </p>
                ) : null}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#2CF5A8] px-7 py-3 text-[0.9375rem] font-medium text-[#04130D] shadow-[0_0_28px_-4px_rgba(44,245,168,0.42)] transition-colors hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
                  >
                    {status === 'submitting' ? copy.submittingLabel : copy.confirmLabel}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-8 border-t border-[var(--line)] pt-5 flex flex-wrap items-center justify-between gap-4">
              <Button
                to={buildHrefWithQuery('/')}
                location={`waitlist_${action}_back`}
                variant="ghost"
                size="sm"
                showArrow={false}
              >
                {waitlistManageCopy.backLabel}
              </Button>
              <p className="type-small text-[var(--text-dim)]">{siteMeta.shortDisclaimer}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default WaitlistActionPage;
