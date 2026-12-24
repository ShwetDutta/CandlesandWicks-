import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { AdminApiError, signupAdminAccount } from '../../lib/adminApi';
import { getSupabaseBrowserClient } from '../../lib/supabaseClient';

const INPUT_CLASS =
  'h-12 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 text-[1rem] text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--emerald-bright)] focus:outline-none [color-scheme:dark] autofill:shadow-[inset_0_0_0_1000px_#0E1114] autofill:[-webkit-text-fill-color:#E6EAEE]';

const WEAK_PASSWORDS = new Set([
  'admin123',
  'admin1234',
  'admin12345',
  'admin123456',
  'administrator',
  'password123',
  'password1234',
  'candles123',
  '1234567890',
  '123456789012',
  'qwerty12345',
  'qwertyuiop',
]);

interface AdminLoginViewProps {
  mode: 'login' | 'recovery';
  initialError?: string;
  onAuthenticated: () => void;
  onRecoveryComplete: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  mode,
  initialError = '',
  onAuthenticated,
  onRecoveryComplete,
}) => {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [infoMessage, setInfoMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Enter both your administrator email and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    setInfoMessage('');

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (authErr) {
        setError('Invalid credentials or account not registered yet. First time? Use Sign up.');
        return;
      }

      onAuthenticated();
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFirstTimeSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = setupCode.trim().toUpperCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your authorized administrator email.');
      return;
    }
    if (!cleanCode || cleanCode.length < 8) {
      setError('Enter your one-time setup code.');
      return;
    }
    if (newPassword.length < 10) {
      setError('Choose a strong password of at least 10 characters.');
      return;
    }
    if (WEAK_PASSWORDS.has(newPassword.trim().toLowerCase()) || newPassword.trim().toLowerCase() === cleanEmail) {
      setError('Choose a stronger password (avoid common phrases like admin123).');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');
    setInfoMessage('');

    try {
      await signupAdminAccount({
        email: cleanEmail,
        setupCode: cleanCode,
        password: newPassword,
      });

      const supabase = getSupabaseBrowserClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: newPassword,
      });

      if (signInErr) {
        setAuthTab('signin');
        setInfoMessage('Account created. Sign in below with your email and new password.');
        return;
      }

      onAuthenticated();
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : 'Unable to complete first-time setup right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your administrator email address first.');
      return;
    }

    setSubmitting(true);
    setError('');
    setInfoMessage('');

    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/admin`,
      });
      setInfoMessage(
        'If an administrator account matches that address, a password reset link has been emailed.'
      );
    } catch {
      setError('Could not initiate password reset right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (newPassword.length < 10) {
      setError('Use a password of at least 10 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateErr) {
        setError('Could not update password. Your reset link may have expired.');
        return;
      }
      onRecoveryComplete();
    } catch {
      setError('Unable to update password right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex flex-col justify-center px-5 py-12">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-8 flex items-center gap-3">
          <img
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-full object-cover"
          />
          <div>
            <p className="font-serif text-[1.35rem] leading-none text-[var(--text)]">
              Candles <span className="italic text-[var(--emerald-bright)]">&amp;</span> Wicks
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-dim)]">
              PRIVATE ADMIN CONSOLE
            </p>
          </div>
        </div>

        <div className="relative rounded-[6px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2 text-[var(--emerald-bright)]">
            <Lock className="h-4 w-4 shrink-0" />
            <span className="type-label">
              {mode === 'recovery'
                ? 'SET NEW PASSWORD'
                : resetMode
                  ? 'PASSWORD RECOVERY'
                  : authTab === 'signup'
                    ? 'FIRST-TIME ADMIN SETUP'
                    : 'ADMINISTRATOR SIGN IN'}
            </span>
          </div>

          {mode === 'login' && !resetMode ? (
            <div
              role="tablist"
              aria-label="Administrator access mode"
              className="mb-6 grid grid-cols-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signin'}
                onClick={() => {
                  setAuthTab('signin');
                  setError('');
                  setInfoMessage('');
                }}
                className={`h-9 rounded-[3px] font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-[var(--surface-2)] text-[var(--emerald-bright)]'
                    : 'text-[var(--silver-3)] hover:text-[var(--text)]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signup'}
                onClick={() => {
                  setAuthTab('signup');
                  setError('');
                  setInfoMessage('');
                }}
                className={`h-9 rounded-[3px] font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-[var(--surface-2)] text-[var(--emerald-bright)]'
                    : 'text-[var(--silver-3)] hover:text-[var(--text)]'
                }`}
              >
                First-time sign up
              </button>
            </div>
          ) : null}

          {error || initialError ? (
            <div
              role="alert"
              className="mb-5 rounded-[4px] border border-[var(--line-strong)] border-l-2 border-l-[var(--emerald-bright)] bg-[var(--bg-raised)] px-3.5 py-2.5 text-[0.875rem] text-[var(--text)]"
            >
              {error || initialError}
            </div>
          ) : null}

          {infoMessage ? (
            <div
              role="status"
              className="mb-5 rounded-[4px] border border-[var(--emerald-bright)]/35 bg-[var(--emerald-deep)]/25 px-3.5 py-2.5 text-[0.875rem] text-[var(--text)]"
            >
              {infoMessage}
            </div>
          ) : null}

          {mode === 'recovery' ? (
            <form onSubmit={handleUpdatePassword} className="space-y-5">
              <p className="type-small text-[var(--text-muted)]">
                Choose a strong new password for your administrator account.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-new-password"
                  className="block type-label text-[var(--silver-2)]"
                >
                  New password
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-12 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 text-[1rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-confirm-password"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Confirm password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 text-[1rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--emerald-bright)] px-6 text-[0.9375rem] font-medium text-[var(--on-emerald)] transition-colors hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Updating password…' : 'Update password'}
              </button>
            </form>
          ) : resetMode ? (
            <form onSubmit={handleRequestReset} className="space-y-5">
              <p className="type-small text-[var(--text-muted)]">
                Enter your authorized administrator email to receive a reset link.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-reset-email"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Administrator email
                </label>
                <input
                  id="admin-reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@candlesandwicks.si"
                  className={INPUT_CLASS}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--emerald-bright)] px-6 text-[0.9375rem] font-medium text-[var(--on-emerald)] transition-colors hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending link…' : 'Send reset email'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError('');
                  setInfoMessage('');
                }}
                className="w-full py-2 text-center type-small text-[var(--silver-2)] hover:text-[var(--text)] cursor-pointer"
              >
                Back to sign in
              </button>
            </form>
          ) : authTab === 'signup' ? (
            <form onSubmit={handleFirstTimeSignup} className="space-y-4" noValidate>
              <div>
                <h1 className="type-h2 text-[var(--text)]">Activate admin account</h1>
                <p className="mt-1.5 type-small text-[var(--text-muted)]">
                  Set your password once using your authorized email and one-time setup code.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-signup-email"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Authorized email
                </label>
                <input
                  id="admin-signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-signup-code"
                  className="block type-label text-[var(--silver-2)]"
                >
                  One-time setup code
                </label>
                <input
                  id="admin-signup-code"
                  type="text"
                  required
                  autoComplete="off"
                  spellCheck={false}
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value)}
                  placeholder="CW-XXXX-XXXX-XXXX"
                  className={`${INPUT_CLASS} font-mono tracking-[0.06em] uppercase`}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-signup-password"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Choose password (10+ characters)
                </label>
                <div className="relative">
                  <input
                    id="admin-signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded text-[var(--silver-3)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-signup-confirm-password"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Confirm password
                </label>
                <input
                  id="admin-signup-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--emerald-bright)] px-6 text-[0.9375rem] font-medium text-[var(--on-emerald)] transition-colors hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Creating account…' : 'Create account & sign in'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5" noValidate>
              <h1 className="type-h2 text-[var(--text)]">Sign in to waitlist operations</h1>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-login-email"
                  className="block type-label text-[var(--silver-2)]"
                >
                  Email
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@candlesandwicks.si"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-login-password"
                    className="block type-label text-[var(--silver-2)]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError('');
                      setInfoMessage('');
                    }}
                    className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--silver-3)] hover:text-[var(--emerald-bright)] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded text-[var(--silver-3)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--emerald-bright)] px-6 text-[0.9375rem] font-medium text-[var(--on-emerald)] transition-colors hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Verifying session…' : 'Sign in'}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center font-mono text-[11px] text-[var(--text-dim)]">
          Authorized administrators only · Access is enforced server-side.
        </p>
      </div>
    </div>
  );
};
