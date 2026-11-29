import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X, HandHeart, QrCode, Landmark, Copy, Check, ArrowLeft, ArrowRight, Smartphone, ShieldCheck, Info,
  Loader2, CircleCheck, Hourglass, Send, CircleAlert, Link2, Wallet,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useForm, rules } from '../../hooks/useForm.js';
import { FieldError } from '../forms/Fields.jsx';
import { ServerError } from '../forms/FormStatus.jsx';
import { formatINR, buildUpiUri, upiQrDataUrl, parseAmount, copyText, UPI_ID_RE } from '../../utils/donation.js';

const STEPS = ['Amount', 'Payment', 'Your details'];
const STEP_INDEX = { amount: 0, method: 1, upi: 1, bank: 1, details: 2 };
const UNCONFIGURED = 'Payment details will be updated by the foundation.';

const localToday = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className={`dm-copy ${copied ? 'is-copied' : ''}`}
      onClick={async () => setCopied(await copyText(value))}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

function StepHeading({ children, sub }) {
  // Focus moves to each new step's heading (once, on mount) so screen readers announce where the donor is.
  const ref = useRef(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="dm-step-head">
      <h3 tabIndex={-1} ref={ref}>{children}</h3>
      {sub && <p>{sub}</p>}
    </div>
  );
}

function AmountPill({ amount }) {
  return (
    <p className="dm-selected" aria-live="polite">
      <span>Selected Donation:</span> <strong>{amount ? formatINR(amount) : '—'}</strong>
    </p>
  );
}

function VerificationNote() {
  return (
    <div className="alert alert--info dm-note">
      <Info aria-hidden="true" />
      <p>After completing the payment, please submit your payment reference/UTR number for verification.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Step 1: amount
function AmountStep({ settings, preset, setPreset, custom, setCustom, onContinue }) {
  const [error, setError] = useState('');
  const customRef = useRef(null);
  const limits = { min: settings.minAmount, max: settings.maxAmount };
  const parsed = preset ? { amount: preset } : custom ? parseAmount(custom, limits) : {};

  const submit = (e) => {
    e.preventDefault();
    if (!preset && !custom) {
      setError('Please choose an amount or enter your own.');
      return;
    }
    if (parsed.error) {
      setError(parsed.error);
      customRef.current?.focus();
      return;
    }
    onContinue(parsed.amount);
  };

  return (
    <form onSubmit={submit} noValidate>
      <StepHeading sub="Choose one of the suggested amounts or enter your own.">Choose your donation</StepHeading>
      <fieldset className="dm-amounts">
        <legend className="sr-only">Donation amount</legend>
        {settings.presets.map((n) => (
          <label key={n} className="dm-amount">
            <input
              type="radio"
              name="dm-amount"
              value={n}
              checked={preset === n}
              onChange={() => { setPreset(n); setCustom(''); setError(''); }}
            />
            <span>{formatINR(n)}</span>
          </label>
        ))}
      </fieldset>

      <div className={`field dm-custom ${error && !preset ? 'field--error' : ''}`}>
        <label htmlFor="dm-custom">Enter Custom Amount</label>
        <div className={`dm-rupee-input ${custom && !preset ? 'is-active' : ''}`}>
          <span aria-hidden="true">₹</span>
          <input
            ref={customRef}
            id="dm-custom"
            className="input"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 2500"
            value={custom}
            maxLength={12}
            onChange={(e) => {
              const v = e.target.value;
              setCustom(v);
              setPreset(null);
              setError(v ? parseAmount(v, limits).error || '' : '');
            }}
            aria-invalid={error && !preset ? 'true' : undefined}
            aria-describedby={`dm-custom-hint${error ? ' dm-amount-error' : ''}`}
          />
        </div>
        <span className="hint" id="dm-custom-hint">Whole rupees, between {formatINR(settings.minAmount)} and {formatINR(settings.maxAmount)}.</span>
        <FieldError id="dm-amount-error" message={error} />
      </div>

      <AmountPill amount={parsed.amount} />
      <div className="dm-actions">
        <button type="submit" className="btn btn--gold dm-primary">Continue <ArrowRight aria-hidden="true" /></button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Step 2: payment method
function MethodStep({ settings, amount, method, setMethod, onBack, onContinue }) {
  const [error, setError] = useState('');
  const upiTooLarge = amount > settings.upiMaxAmount;
  const options = [
    {
      key: 'UPI',
      icon: QrCode,
      title: 'UPI / QR Code',
      lines: ['UPI Payment', 'Scan QR Code', 'Pay using any supported UPI application.'],
      configured: Boolean(settings.upi),
      available: Boolean(settings.upi) && !upiTooLarge,
      reason: upiTooLarge ? `UPI payments are limited to ${formatINR(settings.upiMaxAmount)} per transaction. Please use bank transfer.` : '',
    },
    {
      key: 'Bank Transfer',
      icon: Landmark,
      title: 'Bank Transfer',
      lines: ['Direct bank transfer (NEFT / IMPS / RTGS).', 'View the Foundation’s bank account details.'],
      configured: Boolean(settings.bank),
      available: Boolean(settings.bank),
      reason: '',
    },
  ].filter((o) => o.configured); // only methods the foundation has enabled and filled in

  if (!settings.configured) {
    // No payment method is set up: explain, offer the contact route, and allow only Back
    // (there is deliberately no Continue, so the details step can't be reached).
    return (
      <div>
        <StepHeading>Choose a payment method</StepHeading>
        <div className="dm-unavailable" role="status" data-testid="payment-unavailable">
          <span className="dm-unavailable__icon" aria-hidden="true"><Wallet /></span>
          <div>
            <p className="dm-unavailable__title">{UNCONFIGURED}</p>
            <p>Online payment details are not available yet. Please check back soon, or <Link className="dm-link" to="/contact-us?type=Donation%20%2F%20Sponsorship#enquiry">contact us</Link> and our team will guide you.</p>
          </div>
        </div>
        <div className="dm-actions">
          <button type="button" className="btn btn--outline" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back</button>
        </div>
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    const chosen = options.find((o) => o.key === method && o.available);
    if (!chosen) return setError('Please choose a payment method.');
    onContinue(chosen.key);
  };

  return (
    <form onSubmit={submit} noValidate>
      <StepHeading sub={`You are donating ${formatINR(amount)}.`}>Choose a payment method</StepHeading>
      <fieldset className="dm-methods" aria-describedby={error ? 'dm-method-error' : undefined}>
        <legend className="sr-only">Payment method</legend>
        {options.map(({ key, icon: I, title, lines, available, reason }) => (
          <label key={key} className={`dm-method ${available ? '' : 'is-disabled'}`}>
            <input
              type="radio"
              name="dm-method"
              value={key}
              checked={method === key}
              disabled={!available}
              onChange={() => { setMethod(key); setError(''); }}
            />
            <span className="dm-method__icon"><I aria-hidden="true" /></span>
            <span className="dm-method__text">
              <strong>{title}</strong>
              {lines.map((l) => <small key={l}>{l}</small>)}
              {!available && <em>{reason}</em>}
            </span>
            <span className="dm-method__check" aria-hidden="true"><Check /></span>
          </label>
        ))}
      </fieldset>
      <FieldError id="dm-method-error" message={error} />
      <div className="dm-actions">
        <button type="button" className="btn btn--outline" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back</button>
        <button type="submit" className="btn btn--gold dm-primary">Continue <ArrowRight aria-hidden="true" /></button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Step 3a: UPI / QR
function ChangeAmount({ onClick }) {
  return <button type="button" className="dm-text-btn" onClick={onClick}>Change amount</button>;
}

function UpiStep({ upi, amount, onBack, onContinue, onChangeAmount }) {
  const validId = UPI_ID_RE.test(upi.upiId || '');
  const uri = validId ? buildUpiUri({ upiId: upi.upiId, payeeName: upi.payeeName, amount, note: upi.transactionNote }) : '';
  const [qr, setQr] = useState({ src: '', error: false });

  // Regenerated whenever the amount (and so the URI) changes.
  useEffect(() => {
    if (!uri) return undefined;
    let alive = true;
    setQr({ src: '', error: false });
    upiQrDataUrl(uri, 300)
      .then((src) => alive && setQr({ src, error: false }))
      .catch(() => alive && setQr({ src: '', error: true }));
    return () => { alive = false; };
  }, [uri]);

  if (!validId) {
    return (
      <div>
        <StepHeading>Scan and pay with UPI</StepHeading>
        <div className="alert alert--error" role="alert">
          <CircleAlert aria-hidden="true" />
          <p>UPI payment is currently unavailable. Please choose another payment method or contact the Foundation.</p>
        </div>
        <div className="dm-actions"><button type="button" className="btn btn--outline" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back</button></div>
      </div>
    );
  }

  return (
    <div>
      <StepHeading sub="Use any UPI app such as BHIM, Google Pay, PhonePe, Paytm or your bank’s app.">Scan and pay with UPI</StepHeading>
      <div className="dm-upi">
        <div className="dm-qr" data-upi-uri={uri}>
          {qr.src && <img src={qr.src} width="300" height="300" alt={`UPI QR code to pay ${formatINR(amount)} to ${upi.payeeName}`} />}
          {!qr.src && !qr.error && <span className="inline-loading"><Loader2 className="spinner" aria-hidden="true" /> Generating QR code…</span>}
          {qr.error && <p className="field-error"><CircleAlert aria-hidden="true" /> The QR code could not be generated. Please pay using the UPI ID below.</p>}
        </div>
        <dl className="dm-details">
          <div><dt>Pay to</dt><dd>{upi.payeeName}</dd></div>
          <div><dt>UPI ID</dt><dd><span className="dm-mono dm-upi-id">{upi.upiId.split('@')[0]}@<wbr />{upi.upiId.split('@')[1]}</span><CopyButton value={upi.upiId} label="UPI ID" /></dd></div>
          <div className="dm-details__amount"><dt>Amount</dt><dd><span data-testid="upi-amount">{formatINR(amount)}</span><ChangeAmount onClick={onChangeAmount} /></dd></div>
        </dl>
      </div>

      <ol className="dm-instructions">
        <li>Open your UPI app and choose <strong>Scan QR</strong>.</li>
        <li>Scan the code above. Check that the name shows <strong>{upi.payeeName}</strong> and the amount is <strong>{formatINR(amount)}</strong>.</li>
        <li>Complete the payment, then note the <strong>12-digit UPI reference number (UTR)</strong> shown in your app.</li>
      </ol>

      <div className="dm-link-row">
        <a className="btn btn--outline btn--sm dm-upi-app" href={uri}><Smartphone aria-hidden="true" /> Open UPI app</a>
        <CopyLinkButton uri={uri} />
      </div>

      <VerificationNote />
      <p className="dm-status-line"><Hourglass aria-hidden="true" /> A QR code does not confirm payment. Your donation will show as <strong>Awaiting Verification</strong> until our team matches it with our account.</p>

      <div className="dm-actions">
        <button type="button" className="btn btn--outline" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back</button>
        <button type="button" className="btn btn--gold dm-primary" onClick={onContinue}>I have paid – continue <ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}

function CopyLinkButton({ uri }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button type="button" className="btn btn--outline btn--sm" onClick={async () => setCopied(await copyText(uri))}>
      {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />} {copied ? 'Payment link copied' : 'Copy payment link'}
    </button>
  );
}

// ---------------------------------------------------------------- Step 3b: bank transfer
function BankStep({ bank, amount, onBack, onContinue, onChangeAmount }) {
  const rows = [
    ['Account Holder Name', bank.accountHolderName, true],
    ['Bank Name', bank.bankName, false],
    ['Account Number', bank.accountNumber, true, true],
    ['IFSC Code', bank.ifscCode, true, true],
    ['Branch Name', bank.branchName, false],
    ['Account Type', bank.accountType, false],
    ...(bank.upiId ? [['UPI ID', bank.upiId, true, true]] : []),
  ].filter(([, v]) => v);

  return (
    <div>
      <StepHeading sub="Use NEFT, IMPS or RTGS from your bank’s app, website or branch.">Bank transfer details</StepHeading>
      <div className="dm-amount-banner"><span>Amount to transfer</span><strong>{formatINR(amount)}</strong><ChangeAmount onClick={onChangeAmount} /></div>
      <dl className="dm-details dm-details--bank">
        {rows.map(([label, value, copy, mono]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className={mono ? 'dm-mono' : undefined}>{value}</span>
              {copy && <CopyButton value={value} label={label} />}
            </dd>
          </div>
        ))}
      </dl>
      <div className="alert alert--info dm-note">
        <Info aria-hidden="true" />
        <p>Please transfer your selected donation amount to the bank account shown above. After completing the transfer, submit your UTR/reference number for verification.</p>
      </div>
      <p className="dm-status-line"><Hourglass aria-hidden="true" /> Your donation will show as <strong>Awaiting Verification</strong> until our team confirms the transfer.</p>
      <div className="dm-actions">
        <button type="button" className="btn btn--outline" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back</button>
        <button type="button" className="btn btn--gold dm-primary" onClick={onContinue}>Continue to payment confirmation <ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Step 4: confirmation form
const UTR_RE = /^[A-Z0-9]{6,35}$/;

function DField({ id, label, required, hint, error, children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required ? <span className="req" aria-hidden="true">*</span> : <span className="hint"> (optional)</span>}
      </label>
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function DetailsStep({ amount, method, onBack, onDone }) {
  const form = useForm({
    initial: { donorName: '', mobile: '', email: '', city: '', state: '', paymentMethod: method, transactionReference: '', paymentDate: localToday(), message: '', consent: false, website: '' },
    validate: (v) => {
      const utr = (v.transactionReference || '').replace(/[\s-]/g, '').toUpperCase();
      return {
        donorName: rules.name(v.donorName),
        mobile: rules.phone(v.mobile),
        email: v.email.trim() ? rules.email(v.email) : 'Email address is required.',
        transactionReference: !utr ? 'UTR / transaction reference number is required.' : UTR_RE.test(utr) ? undefined : 'Please enter a valid UTR / reference number (6–35 letters and digits).',
        paymentDate: !v.paymentDate ? 'Please enter the payment date.' : v.paymentDate > localToday() ? 'The payment date cannot be in the future.' : undefined,
        consent: v.consent === true ? undefined : 'Please confirm that you have transferred the donation amount.',
      };
    },
    onSubmit: async (v) => {
      const res = await api.post('/donation-payments', { ...v, email: v.email.trim(), paymentMethod: method, amount });
      return { ...res.data, message: res.message, amount, paymentMethod: v.paymentMethod, transactionReference: v.transactionReference.replace(/[\s-]/g, '').toUpperCase(), donorName: v.donorName.trim() };
    },
  });
  const { values, errors } = form;

  useEffect(() => {
    if (form.status === 'success') onDone(form.result);
  }, [form.status]); // eslint-disable-line react-hooks/exhaustive-deps

  // useForm's bind() uses "f-" ids, which already exist on the Get Involved page – use our own prefix.
  const bind = (name) => ({
    id: `dm-${name}`,
    name,
    value: values[name],
    onChange: (e) => form.setField(name, e.target.value),
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': [errors[name] && `dm-${name}-error`].filter(Boolean).join(' ') || undefined,
  });
  const submitting = form.status === 'submitting';
  const isUpi = method === 'UPI';
  const utrLabel = isUpi ? 'UPI Transaction ID / UTR Number' : 'Bank Transaction Reference / UTR Number';

  return (
    <form ref={form.formRef} onSubmit={form.handleSubmit} noValidate aria-label="Donation payment details">
      <StepHeading sub="Tell us about your payment so our team can verify it.">Submit your payment details</StepHeading>
      <div className="form">
        <ServerError error={form.serverError} />
        <div className="form-row form-row--2">
          <DField id="dm-donorName" label="Donor Full Name" required error={errors.donorName}>
            <input className="input" autoComplete="name" maxLength={100} {...bind('donorName')} />
          </DField>
          <DField id="dm-mobile" label="Mobile Number" required error={errors.mobile}>
            <input className="input" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} {...bind('mobile')} />
          </DField>
        </div>
        <DField id="dm-email" label="Email Address" required error={errors.email}>
          <input className="input" type="email" autoComplete="email" maxLength={160} {...bind('email')} />
        </DField>
        <div className="form-row form-row--2">
          <DField id="dm-city" label="City" error={errors.city}>
            <input className="input" autoComplete="address-level2" maxLength={100} {...bind('city')} />
          </DField>
          <DField id="dm-state" label="State" error={errors.state}>
            <input className="input" autoComplete="address-level1" maxLength={100} {...bind('state')} />
          </DField>
        </div>
        <div className="form-row form-row--2">
          <DField id="dm-amount" label="Donation Amount" required hint="Selected in step 1">
            <input id="dm-amount" className="input dm-readonly" value={formatINR(amount)} readOnly aria-readonly="true" />
          </DField>
          <DField id="dm-paymentMethod" label="Payment Method" required hint="Selected in step 2">
            <input id="dm-paymentMethod" className="input dm-readonly" value={method} readOnly aria-readonly="true" />
          </DField>
        </div>

        <div className="form-row form-row--2">
          <DField
            id="dm-transactionReference"
            label={utrLabel}
            required
            error={errors.transactionReference}
            hint={isUpi ? 'The 12-digit UPI reference number shown in your app.' : 'The UTR / reference number from your bank.'}
          >
            <input className="input dm-mono-input" autoComplete="off" spellCheck="false" maxLength={40} {...bind('transactionReference')} aria-describedby={`dm-transactionReference-hint${errors.transactionReference ? ' dm-transactionReference-error' : ''}`} />
          </DField>
          <DField id="dm-paymentDate" label="Payment Date" required error={errors.paymentDate}>
            <input className="input" type="date" max={localToday()} {...bind('paymentDate')} />
          </DField>
        </div>

        <DField id="dm-message" label="Message" error={errors.message}>
          <textarea className="textarea" style={{ minHeight: 96 }} maxLength={1000} {...bind('message')} />
        </DField>

        <div className="hp-field" aria-hidden="true">
          <label htmlFor="dm-website">Leave this field empty</label>
          <input id="dm-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setField('website', e.target.value)} />
        </div>

        <div className={`field ${errors.consent ? 'field--error' : ''}`}>
          <label className="consent">
            <input
              type="checkbox"
              name="consent"
              id="dm-consent"
              checked={values.consent === true}
              onChange={(e) => form.setField('consent', e.target.checked)}
              aria-invalid={errors.consent ? 'true' : undefined}
              aria-describedby={errors.consent ? 'dm-consent-error' : undefined}
            />
            <span>I confirm that I have transferred the donation amount to the Foundation&apos;s official account.</span>
          </label>
          <FieldError id="dm-consent-error" message={errors.consent} />
        </div>
      </div>

      <div className="dm-actions">
        <button type="button" className="btn btn--outline" onClick={onBack} disabled={submitting}><ArrowLeft aria-hidden="true" /> Back</button>
        <button type="submit" className="btn btn--gold dm-primary" disabled={submitting} aria-busy={submitting}>
          {submitting ? <Loader2 className="spinner" aria-hidden="true" /> : <Send aria-hidden="true" />}
          {submitting ? 'Submitting…' : 'Submit Donation Details'}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Step 5: received
function DoneStep({ result, onClose }) {
  return (
    <div className="dm-done" role="status">
      <span className="icon-badge"><CircleCheck aria-hidden="true" /></span>
      <StepHeading>Thank you{result.donorName ? `, ${result.donorName.split(' ')[0]}` : ''}!</StepHeading>
      <p>Your donation details have been received. Our team will verify the payment with our account records and confirm it.</p>
      <div className="dm-ref">
        <span>Donation reference ID</span>
        <strong className="ref-id" data-testid="donation-ref">{result.donationReferenceId}</strong>
        <CopyButton value={result.donationReferenceId} label="reference ID" />
      </div>
      <dl className="dm-details dm-details--summary">
        <div><dt>Amount</dt><dd>{formatINR(result.amount)}</dd></div>
        <div><dt>Payment method</dt><dd>{result.paymentMethod}</dd></div>
        <div><dt>UTR / reference</dt><dd className="dm-mono">{result.transactionReference}</dd></div>
        <div><dt>Payment status</dt><dd><span className="dm-badge"><Hourglass aria-hidden="true" /> Awaiting Verification</span></dd></div>
      </dl>
      <p className="dm-small">Please keep your reference ID for any communication with the Foundation. Your payment is confirmed only after our team has verified it.</p>
      <div className="dm-actions dm-actions--center">
        <button type="button" className="btn dm-primary" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Shell
export default function DonationModal({ onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const [settings, setSettings] = useState({ data: null, error: null });
  const [step, setStep] = useState('amount');
  const [preset, setPreset] = useState(null);
  const [custom, setCustom] = useState('');
  const [amount, setAmount] = useState(null);
  const [method, setMethod] = useState(null);
  const [result, setResult] = useState(null);
  // Set by "Change amount" on a payment screen, so Continue returns straight to it.
  const [returnTo, setReturnTo] = useState(null);

  const load = useCallback(() => {
    setSettings({ data: null, error: null });
    api.get('/donation-settings').then((r) => setSettings({ data: r.data, error: null })).catch((error) => setSettings({ data: null, error }));
  }, []);
  useEffect(load, [load]);

  // Lock background scroll (compensating for the scrollbar so the page doesn't jump).
  useEffect(() => {
    const html = document.documentElement;
    html.style.setProperty('--dm-scrollbar', `${window.innerWidth - html.clientWidth}px`);
    html.classList.add('dm-lock');
    return () => html.classList.remove('dm-lock');
  }, []);

  // Escape closes; Tab stays inside the dialog.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab') {
        const el = dialogRef.current;
        const f = [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || !el.contains(document.activeElement))) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Each step starts at the top of the dialog.
  useEffect(() => { if (dialogRef.current) dialogRef.current.scrollTop = 0; }, [step]);

  const s = settings.data;
  const stepIdx = STEP_INDEX[step];

  let body;
  if (settings.error) {
    body = (
      <div className="alert alert--error" role="alert">
        <CircleAlert aria-hidden="true" />
        <div>
          <strong>We could not load the donation details.</strong>
          <p>{settings.error.message}</p>
          <button type="button" className="btn btn--outline btn--sm" style={{ marginTop: '0.75rem' }} onClick={load}>Try again</button>
        </div>
      </div>
    );
  } else if (!s) {
    body = <p className="inline-loading dm-loading"><Loader2 className="spinner" aria-hidden="true" /> Loading…</p>;
  } else if (step === 'amount') {
    body = <AmountStep settings={s} preset={preset} setPreset={setPreset} custom={custom} setCustom={setCustom} onContinue={(a) => {
      setAmount(a);
      // Reset a method that is no longer valid for the new amount.
      const upiStillOk = !(method === 'UPI' && a > s.upiMaxAmount);
      if (!upiStillOk) setMethod(null);
      setStep(returnTo && upiStillOk ? returnTo : 'method');
      setReturnTo(null);
    }} />;
  } else if (step === 'method') {
    body = <MethodStep settings={s} amount={amount} method={method} setMethod={setMethod} onBack={() => setStep('amount')} onContinue={(m) => setStep(m === 'UPI' ? 'upi' : 'bank')} />;
  } else if (step === 'upi') {
    body = <UpiStep upi={s.upi} amount={amount} onBack={() => setStep('method')} onContinue={() => setStep('details')} onChangeAmount={() => { setReturnTo('upi'); setStep('amount'); }} />;
  } else if (step === 'bank') {
    body = <BankStep bank={s.bank} amount={amount} onBack={() => setStep('method')} onContinue={() => setStep('details')} onChangeAmount={() => { setReturnTo('bank'); setStep('amount'); }} />;
  } else if (step === 'details') {
    body = <DetailsStep amount={amount} method={method} onBack={() => setStep(method === 'UPI' ? 'upi' : 'bank')} onDone={(r) => { setResult(r); setStep('done'); }} />;
  } else {
    body = <DoneStep result={result} onClose={onClose} />;
  }

  return (
    <div className="dm-backdrop">
      <div ref={dialogRef} className="dm" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className="dm-head">
          <span className="dm-head__icon" aria-hidden="true"><HandHeart /></span>
          <div>
            <h2 id={titleId}>Support Our Mission</h2>
            <p>Your contribution can help us provide care, dignity and support to elderly people.</p>
          </div>
          <button type="button" className="dm-close" onClick={onClose} aria-label="Close donation dialog"><X aria-hidden="true" /></button>
        </header>

        {stepIdx !== undefined && (
          <ol className="dm-progress" aria-label="Donation steps">
            {STEPS.map((label, i) => (
              <li key={label} className={i < stepIdx ? 'is-done' : i === stepIdx ? 'is-current' : ''} aria-current={i === stepIdx ? 'step' : undefined}>
                <span className="dm-progress__dot" aria-hidden="true">{i < stepIdx ? <Check /> : i + 1}</span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="dm-body" key={step}>{body}</div>

        <footer className="dm-foot">
          <ShieldCheck aria-hidden="true" />
          <span>Payments go directly to the Foundation’s official account. This website never asks for your card details, UPI PIN or OTP.</span>
        </footer>
      </div>
    </div>
  );
}
