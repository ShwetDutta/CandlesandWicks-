import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  Users,
  UserX,
  X,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  AdminApiError,
  type AdminRegistrationItem,
  type AnalyticsResponse,
  downloadFilteredRegistrationsCsv,
  fetchAdminAnalytics,
  fetchAdminOverview,
  fetchAdminRegistrations,
  type OverviewRange,
  type OverviewResponse,
  type RegistrationsQueryParams,
  type RegistrationsResponse,
  verifyAdminSession,
} from '../lib/adminApi';
import {
  getSupabaseBrowserClient,
  isSupabaseClientConfigured,
} from '../lib/supabaseClient';
import { AdminAnalyticsSection } from '../components/admin/AdminAnalyticsSection';
import { AdminCancellationsSection } from '../components/admin/AdminCancellationsSection';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import { AdminRegistrationDrawer } from '../components/admin/AdminRegistrationDrawer';
import { AdminRegistrationsSection } from '../components/admin/AdminRegistrationsSection';
import { AdminSettingsSection } from '../components/admin/AdminSettingsSection';

type AdminTab = 'overview' | 'registrations' | 'cancellations' | 'analytics' | 'settings';

const DEFAULT_FILTERS: RegistrationsQueryParams = {
  q: '',
  dateFrom: '',
  dateTo: '',
  country: 'all',
  experience: 'all',
  markets: 'all',
  consent: 'all',
  status: 'all',
  sort: 'newest',
  page: 1,
  pageSize: 25,
};

const DEFAULT_CANCEL_FILTERS: RegistrationsQueryParams = {
  ...DEFAULT_FILTERS,
  status: 'unsubscribed',
};

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'registrations', label: 'Registrations', icon: Users },
  { id: 'cancellations', label: 'Cancellations', icon: UserX },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Overview',
  registrations: 'Registrations',
  cancellations: 'Registered & Cancelled',
  analytics: 'Analytics & Insights',
  settings: 'Settings',
};

export const AdminPage: React.FC = () => {
  const configured = isSupabaseClientConfigured();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(configured);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      (window.location.hash.includes('type=recovery') ||
        window.location.search.includes('type=recovery'))
  );
  const [authorizedEmail, setAuthorizedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Overview state
  const [overviewRange, setOverviewRange] = useState<OverviewRange>('30d');
  const [overviewNonce, setOverviewNonce] = useState<number>(0);
  const [overviewData, setOverviewData] = useState<OverviewResponse | null>(null);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(false);
  const [overviewError, setOverviewError] = useState<string>('');

  // Registrations state
  const [searchInput, setSearchInput] = useState<string>('');
  const [filters, setFilters] = useState<RegistrationsQueryParams>(DEFAULT_FILTERS);
  const [regNonce, setRegNonce] = useState<number>(0);
  const [regData, setRegData] = useState<RegistrationsResponse | null>(null);
  const [regLoading, setRegLoading] = useState<boolean>(false);
  const [regError, setRegError] = useState<string>('');
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);
  const [exportFeedback, setExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Cancellations state (retained records of users who registered and later cancelled)
  const [cancelSearchInput, setCancelSearchInput] = useState<string>('');
  const [cancelFilters, setCancelFilters] = useState<RegistrationsQueryParams>(DEFAULT_CANCEL_FILTERS);
  const [cancelNonce, setCancelNonce] = useState<number>(0);
  const [cancelData, setCancelData] = useState<RegistrationsResponse | null>(null);
  const [cancelLoading, setCancelLoading] = useState<boolean>(false);
  const [cancelError, setCancelError] = useState<string>('');
  const [exportingCancelCsv, setExportingCancelCsv] = useState<boolean>(false);
  const [cancelExportFeedback, setCancelExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Analytics state
  const [analyticsNonce, setAnalyticsNonce] = useState<number>(0);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsResponse | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(false);
  const [analyticsError, setAnalyticsError] = useState<string>('');

  // Detail drawer
  const [selectedItem, setSelectedItem] = useState<AdminRegistrationItem | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<'live' | 'syncing'>('syncing');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const authCheckSeq = useRef(0);
  const accessToken = session?.access_token ?? '';

  const triggerLiveRefresh = useCallback(() => {
    setOverviewNonce((n) => n + 1);
    setRegNonce((n) => n + 1);
    setCancelNonce((n) => n + 1);
    setAnalyticsNonce((n) => n + 1);
  }, []);

  const clearDashboardMemory = useCallback(() => {
    setAuthorizedEmail(null);
    setOverviewData(null);
    setRegData(null);
    setCancelData(null);
    setAnalyticsData(null);
    setSelectedItem(null);
  }, []);

  const handleSessionRejection = useCallback(
    async (status: number, message: string) => {
      if (status === 401 || status === 403) {
        clearDashboardMemory();
        setSession(null);
        setAuthError(
          status === 403
            ? 'This account is not authorized to access the Candles & Wicks admin console.'
            : 'Your session has expired. Please sign in again.'
        );
        try {
          await getSupabaseBrowserClient().auth.signOut();
        } catch {
          // ignore signout error
        }
        return true;
      }
      void message;
      return false;
    },
    [clearDashboardMemory]
  );

  const verifyCurrentSession = useCallback(
    async (nextSession: Session | null) => {
      const seq = ++authCheckSeq.current;
      if (!nextSession?.access_token) {
        clearDashboardMemory();
        setSession(null);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      setAuthError('');

      try {
        const res = await verifyAdminSession(nextSession.access_token);
        if (seq !== authCheckSeq.current) return;
        setSession(nextSession);
        setAuthorizedEmail(res.admin.email);
      } catch (err) {
        if (seq !== authCheckSeq.current) return;
        clearDashboardMemory();
        setSession(null);
        const msg =
          err instanceof AdminApiError && err.status === 403
            ? 'This account is not on the administrator allowlist.'
            : err instanceof AdminApiError
              ? err.message
              : 'Unable to verify administrator session.';
        setAuthError(msg);
        try {
          await getSupabaseBrowserClient().auth.signOut();
        } catch {
          // ignore signOut failure
        }
      } finally {
        if (seq === authCheckSeq.current) {
          setAuthLoading(false);
        }
      }
    },
    [clearDashboardMemory]
  );

  useEffect(() => {
    if (!configured) return;

    const supabase = getSupabaseBrowserClient();
    supabase.auth.getSession().then(({ data }) => {
      if (recoveryMode) {
        setSession(data.session ?? null);
        setAuthLoading(false);
        return;
      }
      verifyCurrentSession(data.session ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setSession(nextSession);
        setAuthLoading(false);
        return;
      }
      if (event === 'SIGNED_OUT') {
        clearDashboardMemory();
        setSession(null);
        setRecoveryMode(false);
        setAuthLoading(false);
        return;
      }
      if (event === 'TOKEN_REFRESHED' && nextSession) {
        setSession(nextSession);
        return;
      }
      if (event === 'SIGNED_IN' && !recoveryMode) {
        verifyCurrentSession(nextSession);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [configured, clearDashboardMemory, recoveryMode, verifyCurrentSession]);

  // Debounce search input -> filter q
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((prev) => {
        if (prev.q === searchInput) return prev;
        return { ...prev, q: searchInput, page: 1 };
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCancelFilters((prev) => {
        if (prev.q === cancelSearchInput) return prev;
        return { ...prev, q: cancelSearchInput, page: 1 };
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [cancelSearchInput]);

  // Subscribe to private Realtime broadcast channel + focus/visibility & interval reconciliation
  useEffect(() => {
    if (!configured || !authorizedEmail || !accessToken) return;

    const supabase = getSupabaseBrowserClient();
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    Promise.resolve().then(async () => {
      try {
        await supabase.realtime.setAuth(accessToken);
        if (cancelled) return;

        channel = supabase
          .channel('waitlist-admin-events', {
            config: { private: true },
          })
          .on('broadcast', { event: 'waitlist_updated' }, () => {
            if (!cancelled) {
              triggerLiveRefresh();
            }
          })
          .subscribe((status) => {
            if (cancelled) return;
            setRealtimeStatus(status === 'SUBSCRIBED' ? 'live' : 'syncing');
          });
      } catch {
        if (!cancelled) setRealtimeStatus('syncing');
      }
    });

    const handleVisibleOrFocus = () => {
      if (document.visibilityState === 'visible') {
        triggerLiveRefresh();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        triggerLiveRefresh();
      }
    }, 15_000);

    document.addEventListener('visibilitychange', handleVisibleOrFocus);
    window.addEventListener('focus', handleVisibleOrFocus);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibleOrFocus);
      window.removeEventListener('focus', handleVisibleOrFocus);
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [configured, authorizedEmail, accessToken, triggerLiveRefresh]);

  useEffect(() => {
    if (!authorizedEmail || !accessToken || activeTab !== 'overview') return;
    const controller = new AbortController();
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;
      setOverviewLoading(true);
      setOverviewError('');
      try {
        const res = await fetchAdminOverview(accessToken, overviewRange, controller.signal);
        if (!cancelled) {
          setOverviewData(res);
          setLastSyncedAt(new Date());
          setSelectedItem((prev) => {
            if (!prev) return prev;
            return (
              res.recent.find((r) => r.email === prev.email) ??
              res.cancellations?.find((r) => r.email === prev.email) ??
              prev
            );
          });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (
          err instanceof AdminApiError &&
          (await handleSessionRejection(err.status, err.message))
        ) {
          return;
        }
        setOverviewError(
          err instanceof Error ? err.message : 'Could not load overview data.'
        );
      } finally {
        if (!cancelled) setOverviewLoading(false);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, authorizedEmail, accessToken, overviewRange, overviewNonce, handleSessionRejection]);

  useEffect(() => {
    if (!authorizedEmail || !accessToken || activeTab !== 'registrations') return;
    const controller = new AbortController();
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;
      setRegLoading(true);
      setRegError('');
      try {
        const res = await fetchAdminRegistrations(accessToken, filters, controller.signal);
        if (!cancelled) {
          setRegData(res);
          setLastSyncedAt(new Date());
          setSelectedItem((prev) => {
            if (!prev) return prev;
            return (
              res.items.find((r) => r.email === prev.email) ??
              res.cancelledItems?.find((r) => r.email === prev.email) ??
              prev
            );
          });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (
          err instanceof AdminApiError &&
          (await handleSessionRejection(err.status, err.message))
        ) {
          return;
        }
        setRegError(
          err instanceof Error ? err.message : 'Could not load registrations.'
        );
      } finally {
        if (!cancelled) setRegLoading(false);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, authorizedEmail, accessToken, filters, regNonce, handleSessionRejection]);

  useEffect(() => {
    if (!authorizedEmail || !accessToken || activeTab !== 'cancellations') return;
    const controller = new AbortController();
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;
      setCancelLoading(true);
      setCancelError('');
      try {
        const res = await fetchAdminRegistrations(accessToken, cancelFilters, controller.signal);
        if (!cancelled) {
          setCancelData(res);
          setLastSyncedAt(new Date());
          setSelectedItem((prev) => {
            if (!prev) return prev;
            return res.items.find((r) => r.email === prev.email) ?? prev;
          });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (
          err instanceof AdminApiError &&
          (await handleSessionRejection(err.status, err.message))
        ) {
          return;
        }
        setCancelError(
          err instanceof Error ? err.message : 'Could not load cancelled registrations.'
        );
      } finally {
        if (!cancelled) setCancelLoading(false);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, authorizedEmail, accessToken, cancelFilters, cancelNonce, handleSessionRejection]);

  useEffect(() => {
    if (!authorizedEmail || !accessToken || activeTab !== 'analytics') return;
    const controller = new AbortController();
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;
      setAnalyticsLoading(true);
      setAnalyticsError('');
      try {
        const res = await fetchAdminAnalytics(accessToken, controller.signal);
        if (!cancelled) {
          setAnalyticsData(res);
          setLastSyncedAt(new Date());
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (
          err instanceof AdminApiError &&
          (await handleSessionRejection(err.status, err.message))
        ) {
          return;
        }
        setAnalyticsError(
          err instanceof Error ? err.message : 'Could not load analytics data.'
        );
      } finally {
        if (!cancelled) setAnalyticsLoading(false);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, authorizedEmail, accessToken, analyticsNonce, handleSessionRejection]);

  const handleLogout = async () => {
    clearDashboardMemory();
    setSession(null);
    setAuthError('');
    try {
      await getSupabaseBrowserClient().auth.signOut();
    } catch {
      // ignore
    }
  };

  const handleExportCsv = async () => {
    if (!session?.access_token || exportingCsv) return;
    setExportingCsv(true);
    setExportFeedback(null);
    try {
      const { filename } = await downloadFilteredRegistrationsCsv(
        session.access_token,
        filters
      );
      setExportFeedback({
        type: 'success',
        message: `Exported filtered registrations to ${filename}.`,
      });
    } catch (err) {
      if (
        err instanceof AdminApiError &&
        (await handleSessionRejection(err.status, err.message))
      ) {
        return;
      }
      setExportFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'CSV export failed.',
      });
    } finally {
      setExportingCsv(false);
    }
  };

  const handleUpdateFilters = (
    patch: Partial<RegistrationsQueryParams>,
    resetPage = true
  ) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? prev.page),
    }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
    setExportFeedback(null);
  };

  const handleUpdateCancelFilters = (
    patch: Partial<RegistrationsQueryParams>,
    resetPage = true
  ) => {
    setCancelFilters((prev) => ({
      ...prev,
      ...patch,
      status: 'unsubscribed',
      page: resetPage ? 1 : (patch.page ?? prev.page),
    }));
  };

  const handleExportCancelledCsv = async () => {
    if (!session?.access_token || exportingCancelCsv) return;
    setExportingCancelCsv(true);
    setCancelExportFeedback(null);
    try {
      const { filename } = await downloadFilteredRegistrationsCsv(
        session.access_token,
        cancelFilters
      );
      setCancelExportFeedback({
        type: 'success',
        message: `Exported cancelled registrations to ${filename}.`,
      });
    } catch (err) {
      if (
        err instanceof AdminApiError &&
        (await handleSessionRejection(err.status, err.message))
      ) {
        return;
      }
      setCancelExportFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'CSV export failed.',
      });
    } finally {
      setExportingCancelCsv(false);
    }
  };

  const cancelledBadgeCount =
    cancelData?.totalCount ??
    regData?.cancelledItems?.length ??
    overviewData?.kpis.cancelledRegistrations ??
    0;

  if (!configured) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex items-center justify-center px-5">
        <div className="max-w-md rounded-[8px] border border-[var(--line-strong)] bg-[var(--surface)] p-6">
          <p className="type-label text-[var(--emerald-bright)] mb-2">CONFIGURATION REQUIRED</p>
          <h1 className="type-h2 text-[var(--text)] mb-2">Admin Console unavailable</h1>
          <p className="type-small text-[var(--text-muted)]">
            Frontend Supabase environment variables (`VITE_SUPABASE_URL` and
            `VITE_SUPABASE_PUBLISHABLE_KEY`) must be configured.
          </p>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex items-center justify-center px-5">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-[var(--emerald-bright)] border-t-transparent animate-spin" />
          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
            Verifying administrator access…
          </p>
        </div>
      </div>
    );
  }

  if (recoveryMode) {
    return (
      <AdminLoginView
        mode="recovery"
        initialError={authError}
        onAuthenticated={() => {}}
        onRecoveryComplete={() => {
          setRecoveryMode(false);
          if (typeof window !== 'undefined' && window.location.hash) {
            window.history.replaceState({}, '', '/admin');
          }
          getSupabaseBrowserClient()
            .auth.getSession()
            .then(({ data }) => verifyCurrentSession(data.session ?? null));
        }}
      />
    );
  }

  if (!session || !authorizedEmail) {
    return (
      <AdminLoginView
        mode="login"
        initialError={authError}
        onAuthenticated={() => {
          getSupabaseBrowserClient()
            .auth.getSession()
            .then(({ data }) => verifyCurrentSession(data.session ?? null));
        }}
        onRecoveryComplete={() => {}}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] lg:flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-[var(--line)] bg-[var(--bg-raised)] px-4 py-6">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <img
              src="/logo.png"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
            />
            <div>
              <p className="font-serif text-[1.15rem] leading-tight text-[var(--text)]">
                Candles <span className="italic text-[var(--emerald-bright)]">&amp;</span> Wicks
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-dim)]">
                ADMIN CONSOLE
              </p>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-[6px] px-3 text-[0.9375rem] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--text)] border border-[var(--line-strong)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface)]/50 hover:text-[var(--text)] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-[var(--emerald-bright)]' : 'text-[var(--silver-3)]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'cancellations' && cancelledBadgeCount > 0 ? (
                    <span className="rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-2 py-0.5 font-mono text-[10px] text-[var(--silver-2)] tabular-nums">
                      {cancelledBadgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[var(--line)] pt-4 space-y-3">
          <div className="px-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
              Signed in as
            </p>
            <p className="mt-0.5 truncate font-mono text-[12px] text-[var(--silver-2)]">
              {authorizedEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full min-h-[44px] items-center gap-3 rounded-[6px] px-3 text-[0.875rem] text-[var(--silver-2)] hover:bg-[var(--surface)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-[var(--silver-3)]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/70 backdrop-blur-[2px]"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-[270px] flex-col justify-between border-r border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 py-5"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1">
                <span className="font-serif text-[1.15rem] text-[var(--text)]">
                  Admin Console
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close admin menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--silver-2)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav aria-label="Mobile admin navigation" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full min-h-[48px] items-center gap-3 rounded-[6px] px-3 text-[0.9375rem] ${
                        active
                          ? 'bg-[var(--surface)] text-[var(--text)] border border-[var(--line-strong)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active ? 'text-[var(--emerald-bright)]' : 'text-[var(--silver-3)]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-[var(--line)] pt-4 space-y-3">
              <p className="truncate px-2 font-mono text-[11px] text-[var(--silver-2)]">
                {authorizedEmail}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full min-h-[48px] items-center gap-3 rounded-[6px] px-3 text-[0.9rem] text-[var(--silver-2)]"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[rgba(10,12,14,0.88)] px-4 py-4 sm:px-8 backdrop-blur-[12px]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open admin navigation"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--text)] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--emerald-bright)]">
                  WAITLIST OPERATIONS
                </p>
                <h1 className="type-h2 text-[var(--text)]">{TAB_TITLES[activeTab]}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span
                title={
                  lastSyncedAt
                    ? `Last updated ${lastSyncedAt.toLocaleTimeString('en-IN')}`
                    : 'Realtime synchronization active'
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--silver-2)]"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    realtimeStatus === 'live'
                      ? 'bg-[var(--emerald-bright)] animate-pulse'
                      : 'bg-[var(--silver-3)]'
                  }`}
                />
                <span>{realtimeStatus === 'live' ? 'Live' : 'Sync'}</span>
              </span>

              <button
                type="button"
                onClick={triggerLiveRefresh}
                aria-label="Refresh dashboard data"
                title="Refresh now"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--silver-2)] transition-colors hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)] cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    overviewLoading || regLoading || cancelLoading || analyticsLoading
                      ? 'animate-spin'
                      : ''
                  }`}
                />
              </button>

              <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-[12px] text-[var(--silver-2)]">
                <span className="h-2 w-2 rounded-full bg-[var(--emerald-bright)]" />
                {authorizedEmail}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1380px] w-full">
          {activeTab === 'overview' && (
            <AdminOverviewSection
              data={overviewData}
              loading={overviewLoading}
              error={overviewError}
              range={overviewRange}
              onRangeChange={setOverviewRange}
              onRetry={() => setOverviewNonce((n) => n + 1)}
              onSelectRegistration={setSelectedItem}
              onViewAllRegistrations={() => setActiveTab('registrations')}
            />
          )}

          {activeTab === 'registrations' && (
            <AdminRegistrationsSection
              searchInput={searchInput}
              onSearchInputChange={setSearchInput}
              filters={filters}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              data={regData}
              loading={regLoading}
              error={regError}
              onRetry={() => setRegNonce((n) => n + 1)}
              onSelectRegistration={setSelectedItem}
              onExportCsv={handleExportCsv}
              exportingCsv={exportingCsv}
              exportFeedback={exportFeedback}
            />
          )}

          {activeTab === 'cancellations' && (
            <AdminCancellationsSection
              searchInput={cancelSearchInput}
              onSearchInputChange={setCancelSearchInput}
              filters={cancelFilters}
              onUpdateFilters={handleUpdateCancelFilters}
              data={cancelData}
              loading={cancelLoading}
              error={cancelError}
              onRetry={() => setCancelNonce((n) => n + 1)}
              onSelectRegistration={setSelectedItem}
              onExportCsv={handleExportCancelledCsv}
              exportingCsv={exportingCancelCsv}
              exportFeedback={cancelExportFeedback}
            />
          )}

          {activeTab === 'analytics' && (
            <AdminAnalyticsSection
              data={analyticsData}
              loading={analyticsLoading}
              error={analyticsError}
              onRetry={() => setAnalyticsNonce((n) => n + 1)}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettingsSection
              adminEmail={authorizedEmail}
              sessionExpiresAt={session.expires_at ?? null}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      <AdminRegistrationDrawer
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
};

export default AdminPage;
