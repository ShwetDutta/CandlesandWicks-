import React, { useEffect, useId, useRef, useState } from 'react';
import { earlyAccessCopy, siteMeta } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackEvent } from '../../lib/analytics';
import {
  CONSENT_TEXT_VERSION,
  COUNTRY_OPTIONS,
  GENERIC_SUBMIT_ERROR,
  normalizeEmail,
  readAttributionParams,
  submitStep1,
  submitStep2,
  validateStep1,
  validateStep2,
  WHATSAPP_DIAL_CODES,
} from '../../lib/earlyAccess';
import type { EarlyAccessState } from '../../lib/earlyAccessState';
import { buildHrefWithQuery } from '../../lib/navigation';
import { useRouter } from '../../lib/routerContext';
import { ArrowRightIcon, CheckIcon } from './Icons';
import { TurnstileWidget } from './TurnstileWidget';

export type FormStage = 'step1' | 'step2' | 'success';

interface EarlyAccessFormProps {
  state: Exclude<EarlyAccessState, 'closed'>;
  stage: FormStage;
  onStageChange: (stage: FormStage) => void;
}

interface HairlineInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  onBlur?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
}

const HairlineInput: React.FC<HairlineInputProps> = ({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  inputMode,
  placeholder,
  error,
  hint,
  required,
  onBlur,
  inputRef,
}) => {
  const [focused, setFocused] = useState(false);
  const isFloating = focused || value.length > 0;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className="w-full">
      <div className="group relative border-b border-[var(--line-strong)] pt-5">
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-0 origin-left transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isFloating
              ? 'top-0 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em]'
              : 'top-6 text-[1rem] text-[var(--text-muted)]'
          } ${
            error
              ? 'text-[var(--silver-1)]'
              : focused
                ? 'text-[var(--emerald-bright)]'
                : 'text-[var(--text-muted)]'
          }`}
        >
          {label}
          {required ? (
            <span className="ml-1 text-[var(--emerald-bright)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>

        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={focused ? placeholder : undefined}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className="min-h-[52px] w-full bg-transparent pt-2 pb-2.5 text-[1rem] text-[var(--text)] placeholder:text-[var(--text-dim)]"
        />

        {/* Animated emerald focus underline drawing left-to-right */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[-1px] left-0 h-[1.5px] w-full origin-left bg-[var(--emerald-bright)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            focused ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 font-mono text-[0.72rem] text-[var(--text-dim)]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--silver-1)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emerald-bright)]"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
};

interface ChipOption {
  readonly value: string;
  readonly label: string;
}

interface ChipRadioGroupProps {
  label: string;
  options: readonly ChipOption[];
  value: string;
  onChange: (next: string) => void;
}

const ChipRadioGroup: React.FC<ChipRadioGroupProps> = ({
  label,
  options,
  value,
  onChange,
}) => {
  const groupId = useId();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    const count = options.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % count;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = count - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      onChange(options[nextIdx].value);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="space-y-2.5">
      <p
        id={groupId}
        className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]"
      >
        {label}
      </p>

      <div
        role="radiogroup"
        aria-labelledby={groupId}
        className="flex flex-wrap gap-2.5"
      >
        {options.map((opt, idx) => {
          const checked = value === opt.value;
          return (
            <button
              key={opt.value}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onChange(checked ? '' : opt.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border px-4 py-2 text-[0.9375rem] transition-[border-color,background-color,color,transform] duration-200 cursor-pointer ${
                checked
                  ? 'border-[var(--emerald-bright)] bg-[var(--emerald-deep)]/45 text-[var(--text)]'
                  : 'border-[var(--line-strong)] bg-[var(--bg-raised)]/70 text-[var(--text-muted)] hover:border-[var(--silver-3)] hover:text-[var(--text)]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  checked
                    ? 'border-[var(--emerald-bright)] bg-[var(--emerald-bright)]'
                    : 'border-[var(--line-strong)] bg-transparent'
                }`}
              >
                {checked ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--on-emerald)]" />
                ) : null}
              </span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const EarlyAccessForm: React.FC<EarlyAccessFormProps> = ({
  state,
  stage,
  onStageChange,
}) => {
  const { navigate } = useRouter();
  const prefersReduced = useReducedMotion();

  const mountTimeRef = useRef<number | null>(null);
  const step2TimerRef = useRef<number | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const consentInputRef = useRef<HTMLInputElement>(null);
  const step2HeadingRef = useRef<HTMLHeadingElement>(null);
  const marketsInputRef = useRef<HTMLInputElement>(null);
  const whatsappInputRef = useRef<HTMLInputElement>(null);

  // Step 1 component state only (never persisted or logged)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [step1Errors, setStep1Errors] = useState<{
    name?: string;
    email?: string;
    consent?: string;
  }>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [token, setToken] = useState('');

  // Step 2 component state only (all optional)
  const [country, setCountry] = useState('');
  const [experience, setExperience] = useState('');
  const [markets, setMarkets] = useState('');
  const [goal, setGoal] = useState('');
  const [involvement, setInvolvement] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappOk, setWhatsappOk] = useState(false);
  const [step2Errors, setStep2Errors] = useState<{
    country?: string;
    markets?: string;
    whatsapp?: string;
  }>({});

  useEffect(() => {
    mountTimeRef.current = Date.now();
    return () => {
      if (step2TimerRef.current !== null) {
        window.clearTimeout(step2TimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (stage === 'step2') {
      const raf = window.requestAnimationFrame(() => {
        step2HeadingRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [stage]);

  const handleWhatsappChange = (next: string) => {
    setWhatsappNumber(next);
    if (next.trim().length === 0) {
      setWhatsappOk(false);
    }
    if (step2Errors.whatsapp) {
      setStep2Errors((prev) => ({ ...prev, whatsapp: undefined }));
    }
  };

  const handleStep1Submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError('');
    const validation = validateStep1({ name, email, consent, company });

    if (!validation.valid) {
      setStep1Errors(validation.errors);
      trackEvent('step1_error', { reason: 'validation' });
      if (validation.errors.name) {
        nameInputRef.current?.focus();
      } else if (validation.errors.email) {
        emailInputRef.current?.focus();
      } else if (validation.errors.consent) {
        consentInputRef.current?.focus();
      }
      return;
    }

    // Reflect normalized lowercase email cleanly in the field
    setEmail(validation.cleaned.email);
    setStep1Errors({});
    setSubmitting(true);
    trackEvent('step1_submit', { state });

    try {
      const attribution = readAttributionParams();
      const elapsedMs =
        mountTimeRef.current !== null
          ? Math.max(0, Date.now() - mountTimeRef.current)
          : 0;

      const result = await submitStep1(
        {
          name: validation.cleaned.name,
          email: validation.cleaned.email,
          consent: true,
          consentTextVersion: CONSENT_TEXT_VERSION,
          ref: attribution.ref,
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          landingPath:
            typeof window !== 'undefined' ? window.location.pathname : '/waitlist',
          company: validation.cleaned.company,
          elapsedMs,
          ...(turnstileToken ? { turnstileToken } : {}),
        },
        state
      );

      setToken(result.token);
      trackEvent('step1_success', { state });
      onStageChange('step2');
    } catch {
      trackEvent('step1_error', { reason: 'network' });
      setSubmitError(GENERIC_SUBMIT_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError('');
    const validation = validateStep2({
      country,
      markets,
      whatsapp: whatsappNumber,
    });

    if (!validation.valid) {
      setStep2Errors(validation.errors);
      if (validation.errors.markets) {
        marketsInputRef.current?.focus();
      } else if (validation.errors.whatsapp) {
        whatsappInputRef.current?.focus();
      }
      return;
    }

    setStep2Errors({});
    setSubmitting(true);
    trackEvent('step2_submit', { state });

    try {
      const formattedWhatsapp = validation.cleaned.whatsappDigits
        ? `${dialCode} ${validation.cleaned.whatsappDigits}`
        : '';

      await submitStep2(
        {
          token,
          country: validation.cleaned.country,
          experience,
          markets: validation.cleaned.markets,
          goal,
          involvement,
          whatsapp: formattedWhatsapp,
          whatsappOk: Boolean(validation.cleaned.whatsappDigits && whatsappOk),
        },
        state
      );

      onStageChange('success');
      const pulseWait = prefersReduced ? 0 : 520;
      step2TimerRef.current = window.setTimeout(() => {
        navigate('/waitlist/thank-you', {
          state: { earlyAccessSubmitted: true },
        });
      }, pulseWait);
    } catch {
      setSubmitError(GENERIC_SUBMIT_ERROR);
      setSubmitting(false);
    }
  };

  const handleSkipStep2 = () => {
    if (submitting) return;
    trackEvent('step2_skip', { state });
    navigate('/waitlist/thank-you', {
      state: { earlyAccessSubmitted: true },
    });
  };

  return (
    <div className="flex flex-col">
      {state === 'preview' ? (
        <div
          role="note"
          className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--emerald-bright)]/45 bg-[var(--emerald-deep)]/25 px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-[var(--emerald-bright)]"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emerald-bright)]"
          />
          <span>{earlyAccessCopy.previewBanner}</span>
        </div>
      ) : null}

      {stage === 'step1' ? (
        <form
          onSubmit={handleStep1Submit}
          noValidate
          className="space-y-6"
          aria-describedby={submitError ? 'ea-submit-error' : undefined}
        >
          <p className="type-label text-[var(--text-dim)]">
            {earlyAccessCopy.step1.eyebrow}
          </p>

          <HairlineInput
            inputRef={nameInputRef}
            id="ea-name"
            name="name"
            type="text"
            label={earlyAccessCopy.step1.nameLabel}
            value={name}
            onChange={(val) => {
              setName(val);
              if (step1Errors.name) {
                setStep1Errors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            autoComplete="name"
            required
            error={step1Errors.name}
          />

          <HairlineInput
            inputRef={emailInputRef}
            id="ea-email"
            name="email"
            type="email"
            label={earlyAccessCopy.step1.emailLabel}
            value={email}
            onChange={(val) => {
              setEmail(val);
              if (step1Errors.email) {
                setStep1Errors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            onBlur={() => {
              if (email) {
                setEmail((prev) => normalizeEmail(prev));
              }
            }}
            autoComplete="email"
            inputMode="email"
            required
            error={step1Errors.email}
          />

          {/* Honeypot field — visually hidden, never reachable by keyboard */}
          <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0">
            <label htmlFor="ea-company">Company</label>
            <input
              id="ea-company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          {/* Consent checkbox */}
          <div className="pt-1">
            <label
              htmlFor="ea-consent"
              className="group relative flex min-h-[48px] cursor-pointer items-start gap-3.5 py-1.5"
            >
              <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                <input
                  ref={consentInputRef}
                  id="ea-consent"
                  name="consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked && step1Errors.consent) {
                      setStep1Errors((prev) => ({ ...prev, consent: undefined }));
                    }
                  }}
                  aria-invalid={step1Errors.consent ? 'true' : 'false'}
                  aria-describedby={
                    step1Errors.consent ? 'ea-consent-error' : undefined
                  }
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded-[3px] border border-[var(--line-strong)] bg-[var(--bg-raised)] transition-colors checked:border-[var(--emerald-bright)] checked:bg-[var(--emerald-bright)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--on-emerald)] opacity-0 transition-opacity peer-checked:opacity-100"
                >
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                    <path
                      d="M2.2 6.2L4.8 8.8L9.8 3.2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>

              <span className="type-small text-[var(--text-muted)] leading-[1.55]">
                {earlyAccessCopy.step1.consentPrefix}
                <a
                  href={buildHrefWithQuery('/privacy')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[var(--line-strong)] underline-offset-4 text-[var(--silver-1)] hover:text-[var(--emerald-bright)] hover:decoration-[var(--emerald-bright)]"
                >
                  {earlyAccessCopy.step1.consentLinkLabel}
                </a>
                {earlyAccessCopy.step1.consentSuffix}
              </span>
            </label>

            {step1Errors.consent ? (
              <p
                id="ea-consent-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--silver-1)]"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emerald-bright)]"
                />
                <span>{step1Errors.consent}</span>
              </p>
            ) : null}
          </div>

          <div aria-live="polite" className="min-h-[1px]">
            {submitError ? (
              <div
                id="ea-submit-error"
                role="alert"
                className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-3 text-[0.875rem] text-[var(--text)]"
              >
                {submitError}
              </div>
            ) : null}
          </div>

          {state === 'live' ? (
            <TurnstileWidget onTokenChange={setTurnstileToken} />
          ) : null}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              onClick={() => {
                if (email.trim()) {
                  setEmail((prev) => normalizeEmail(prev));
                }
              }}
              className="group relative inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--emerald-bright)] px-7 text-[0.9375rem] font-medium text-[var(--on-emerald)] shadow-[0_0_28px_-4px_rgba(44,245,168,0.42)] transition-[background-color,box-shadow,transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#53F8B9] hover:shadow-[0_0_38px_-2px_rgba(44,245,168,0.6)] disabled:cursor-wait disabled:opacity-75 cursor-pointer touch-press"
            >
              <span>
                {submitting
                  ? earlyAccessCopy.step1.submittingLabel
                  : earlyAccessCopy.step1.submitLabel}
              </span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
            </button>

            <p className="font-mono text-[0.75rem] text-[var(--text-dim)] text-center sm:text-left">
              {siteMeta.noPaymentMicrocopy}
            </p>
            <p className="type-small text-[var(--text-dim)] text-center sm:text-left">
              {siteMeta.shortDisclaimer}
            </p>
          </div>
        </form>
      ) : (
        <div className={prefersReduced ? '' : 'cw-step-wipe-enter'}>
          <form
            onSubmit={handleStep2Submit}
            noValidate
            className="space-y-6"
            aria-describedby={submitError ? 'ea-step2-error' : undefined}
          >
            {/* In-frame confirmation + Skip link */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--emerald-bright)]/40 bg-[var(--emerald-deep)]/35 px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.11em] text-[var(--emerald-bright)]">
                <CheckIcon className="h-3.5 w-3.5" />
                <span>{earlyAccessCopy.step2.confirmationPill}</span>
              </div>

              <button
                type="button"
                onClick={handleSkipStep2}
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center px-2 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-[var(--text-muted)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-[var(--emerald-bright)] hover:decoration-[var(--emerald-bright)] cursor-pointer"
              >
                {earlyAccessCopy.step2.skipLabel}
              </button>
            </div>

            <h2
              ref={step2HeadingRef}
              tabIndex={-1}
              className="type-h2 text-[var(--text)] focus:outline-none"
            >
              {earlyAccessCopy.step2.heading}
            </h2>

            {/* Country select (India first) */}
            <div className="w-full">
              <label
                htmlFor="ea-country"
                className="block font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]"
              >
                {earlyAccessCopy.step2.countryLabel}
              </label>
              <div className="group relative border-b border-[var(--line-strong)]">
                <select
                  id="ea-country"
                  name="country"
                  autoComplete="country-name"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                  className="min-h-[52px] w-full appearance-none bg-transparent py-2.5 pr-8 text-[1rem] text-[var(--text)] cursor-pointer"
                >
                  <option value="" style={{ backgroundColor: '#0E1114', color: '#9AA0A6' }}>
                    {earlyAccessCopy.step2.countryPlaceholder}
                  </option>
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c} value={c} style={{ backgroundColor: '#0E1114', color: '#EAECEF' }}>
                      {c}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 font-mono text-[0.75rem] text-[var(--text-dim)]"
                >
                  ▾
                </span>
              </div>
            </div>

            <ChipRadioGroup
              label={earlyAccessCopy.step2.experienceLabel}
              options={earlyAccessCopy.step2.experienceOptions}
              value={experience}
              onChange={setExperience}
            />

            <HairlineInput
              inputRef={marketsInputRef}
              id="ea-markets"
              name="markets"
              type="text"
              label={earlyAccessCopy.step2.marketsLabel}
              placeholder={earlyAccessCopy.step2.marketsPlaceholder}
              value={markets}
              onChange={(val) => {
                setMarkets(val);
                if (step2Errors.markets) {
                  setStep2Errors((prev) => ({ ...prev, markets: undefined }));
                }
              }}
              error={step2Errors.markets}
              hint={`${markets.length}/120`}
            />

            <ChipRadioGroup
              label={earlyAccessCopy.step2.goalLabel}
              options={earlyAccessCopy.step2.goalOptions}
              value={goal}
              onChange={setGoal}
            />

            <ChipRadioGroup
              label={earlyAccessCopy.step2.involvementLabel}
              options={earlyAccessCopy.step2.involvementOptions}
              value={involvement}
              onChange={setInvolvement}
            />

            {/* WhatsApp number with country dial code */}
            <div className="space-y-3">
              <div className="grid grid-cols-[auto_1fr] items-end gap-3">
                <div className="border-b border-[var(--line-strong)]">
                  <label htmlFor="ea-dial-code" className="sr-only">
                    WhatsApp country code
                  </label>
                  <select
                    id="ea-dial-code"
                    name="dialCode"
                    value={dialCode}
                    onChange={(e) => setDialCode(e.target.value)}
                    style={{ colorScheme: 'dark' }}
                    className="min-h-[52px] bg-transparent py-2.5 pr-2 font-mono text-[0.875rem] text-[var(--text)] cursor-pointer"
                  >
                    {WHATSAPP_DIAL_CODES.map((opt) => (
                      <option
                        key={`${opt.label}-${opt.code}`}
                        value={opt.code}
                        style={{ backgroundColor: '#0E1114', color: '#EAECEF' }}
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <HairlineInput
                  inputRef={whatsappInputRef}
                  id="ea-whatsapp"
                  name="whatsapp"
                  type="tel"
                  inputMode="numeric"
                  label={earlyAccessCopy.step2.whatsappLabel}
                  placeholder="9876543210"
                  value={whatsappNumber}
                  onChange={handleWhatsappChange}
                  error={step2Errors.whatsapp}
                />
              </div>

              {/* Separate WhatsApp opt-in revealed ONLY after a number is entered */}
              {whatsappNumber.trim().length > 0 ? (
                <label
                  htmlFor="ea-whatsapp-ok"
                  className="flex min-h-[48px] cursor-pointer items-start gap-3.5 pt-1"
                >
                  <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                    <input
                      id="ea-whatsapp-ok"
                      name="whatsappOk"
                      type="checkbox"
                      checked={whatsappOk}
                      onChange={(e) => setWhatsappOk(e.target.checked)}
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded-[3px] border border-[var(--line-strong)] bg-[var(--bg-raised)] transition-colors checked:border-[var(--emerald-bright)] checked:bg-[var(--emerald-bright)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--on-emerald)] opacity-0 transition-opacity peer-checked:opacity-100"
                    >
                      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                        <path
                          d="M2.2 6.2L4.8 8.8L9.8 3.2"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>

                  <span className="type-small text-[var(--text-muted)]">
                    {earlyAccessCopy.step2.whatsappConsentLabel}
                  </span>
                </label>
              ) : null}
            </div>

            <div aria-live="polite" className="min-h-[1px]">
              {submitError ? (
                <div
                  id="ea-step2-error"
                  role="alert"
                  className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-3 text-[0.875rem] text-[var(--text)]"
                >
                  {submitError}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex min-h-[52px] flex-1 sm:flex-none items-center justify-center gap-2.5 rounded-full bg-[var(--emerald-bright)] px-8 text-[0.9375rem] font-medium text-[var(--on-emerald)] shadow-[0_0_28px_-4px_rgba(44,245,168,0.42)] transition-[background-color,box-shadow,transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#53F8B9] disabled:cursor-wait disabled:opacity-75 cursor-pointer touch-press"
              >
                <span>
                  {submitting
                    ? earlyAccessCopy.step2.submittingLabel
                    : earlyAccessCopy.step2.submitLabel}
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={handleSkipStep2}
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center px-3 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-[var(--text-muted)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-[var(--emerald-bright)] cursor-pointer"
              >
                {earlyAccessCopy.step2.skipLabel}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
