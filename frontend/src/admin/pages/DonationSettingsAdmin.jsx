import { useEffect, useState } from 'react';
import { Loader2, QrCode, Landmark, TriangleAlert } from 'lucide-react';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';
import { buildUpiUri, upiQrDataUrl, UPI_ID_RE } from '../../utils/donation.js';
import { fmtDate } from '../format.js';

const FIELDS = [
  'upiEnabled', 'upiId', 'payeeName', 'transactionNote',
  'bankTransferEnabled', 'accountHolderName', 'bankName', 'accountNumber', 'ifscCode', 'branchName', 'accountType', 'showUpiOnBankTransfer',
];
// Mirrors backend/validators/donationValidators.js
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

function validate(v, confirmAccount, accountChanged) {
  const e = {};
  const req = (k, label) => { if (!String(v[k] || '').trim()) e[k] = `${label} is required while this payment method is enabled.`; };
  if (v.upiId && !UPI_ID_RE.test(v.upiId.trim())) e.upiId = 'Please enter a valid UPI ID, e.g. name@bankhandle.';
  if (v.ifscCode && !IFSC_RE.test(v.ifscCode.trim().toUpperCase())) e.ifscCode = 'Please enter a valid 11-character IFSC code, e.g. ABCD0123456.';
  if (v.accountNumber && !/^\d{9,18}$/.test(v.accountNumber.replace(/\s/g, ''))) e.accountNumber = 'Account number must be 9–18 digits.';
  if (accountChanged && v.accountNumber && confirmAccount.replace(/\s/g, '') !== v.accountNumber.replace(/\s/g, '')) e.confirmAccountNumber = 'Account numbers do not match.';
  if (v.upiEnabled) { req('upiId', 'UPI ID'); req('payeeName', 'Payee / organisation name'); }
  if (v.bankTransferEnabled) {
    req('accountHolderName', 'Account holder name'); req('bankName', 'Bank name'); req('accountNumber', 'Account number');
    req('ifscCode', 'IFSC code'); req('branchName', 'Branch name'); req('accountType', 'Account type');
  }
  return e;
}

function Toggle({ name, checked, onChange, title, desc }) {
  return (
    <label className="settings-toggle">
      <input type="checkbox" id={`a-${name}`} name={name} checked={checked} onChange={(e) => onChange(name, e.target.checked)} />
      <span><strong>{title}</strong><small>{desc}</small></span>
    </label>
  );
}

function QrPreview({ upiId, payeeName, note }) {
  const [src, setSrc] = useState('');
  const valid = UPI_ID_RE.test(upiId || '') && payeeName;
  useEffect(() => {
    if (!valid) { setSrc(''); return undefined; }
    let alive = true;
    upiQrDataUrl(buildUpiUri({ upiId, payeeName, amount: null, note }), 220).then((s) => alive && setSrc(s)).catch(() => alive && setSrc(''));
    return () => { alive = false; };
  }, [upiId, payeeName, note, valid]);
  if (!valid) return null;
  return (
    <div className="settings-qr">
      {src ? <img src={src} alt="Preview of the donation QR code" /> : <Loader2 className="spinner" aria-hidden="true" />}
      <p><strong>Preview.</strong> Scan with your phone and check that your UPI app shows the correct registered name before saving. Do not complete a payment. On the website the donor’s chosen amount is added to the QR code automatically.</p>
    </div>
  );
}

export default function DonationSettingsAdmin() {
  const toast = useToast();
  const meta = useAdminMeta();
  const [state, setState] = useState({ loading: true, error: null });
  const [values, setValues] = useState({});
  const [saved, setSaved] = useState({});
  const [confirmAccount, setConfirmAccount] = useState('');
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setState({ loading: true, error: null });
    api.get('/admin/donation-settings')
      .then((res) => { setValues(res.data); setSaved(res.data); setState({ loading: false, error: null }); })
      .catch((error) => setState({ loading: false, error }));
  };
  useEffect(load, []);

  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const accountChanged = (values.accountNumber || '') !== (saved.accountNumber || '');

  const submit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    const errs = validate(values, confirmAccount, accountChanged);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`a-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const body = Object.fromEntries(FIELDS.map((k) => [k, typeof values[k] === 'string' ? values[k].trim() : values[k]]));
      const res = await api.put('/admin/donation-settings', body);
      setValues(res.data);
      setSaved(res.data);
      setConfirmAccount('');
      toast('Donation settings saved. The website now uses these details.');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setSaveError(err);
    } finally {
      setBusy(false);
    }
  };

  if (state.loading) return <Loading />;
  if (state.error) return <ErrorState error={state.error} onRetry={load} />;

  const nothingLive = !saved.upiEnabled && !saved.bankTransferEnabled;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Donation Settings</h1>
          <p>Payment details shown to donors in the “Support Our Mission” window.</p>
        </div>
      </div>

      <div className="alert alert--error" style={{ marginBottom: '1.5rem', background: 'var(--warning-bg)', borderColor: '#ecd9a7', color: '#5e4510' }}>
        <TriangleAlert aria-hidden="true" />
        <div>
          <strong>Changes go live on the website immediately.</strong>
          <p>Copy every detail from the Foundation’s official bank documents (cheque leaf, passbook or bank letter). An incorrect UPI ID or account number would send donations to the wrong account.</p>
        </div>
      </div>
      {nothingLive && (
        <div className="alert alert--info" style={{ marginBottom: '1.5rem' }}>
          <QrCode aria-hidden="true" />
          <p>No payment method is enabled yet, so donors currently see “Payment details will be updated by the foundation”.</p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="form">
        <ServerError error={saveError} />
        <div className="settings-grid">
          <section className="panel" aria-labelledby="upi-h">
            <div className="panel__head"><h2 id="upi-h"><QrCode aria-hidden="true" style={{ width: 18, verticalAlign: '-3px' }} /> UPI settings</h2></div>
            <div className="panel__body form">
              <Toggle name="upiEnabled" checked={Boolean(values.upiEnabled)} onChange={set} title="Enable UPI / QR code payments" desc="Donors see a QR code with their chosen amount." />
              <AField label="Foundation UPI ID" name="upiId" errors={errors} hint="e.g. organisation@bankhandle – as registered with the bank">
                <input className="input mono" autoComplete="off" spellCheck="false" {...aProps('upiId', values.upiId, set, errors)} />
              </AField>
              <AField label="Payee / organisation name" name="payeeName" errors={errors} hint="Shown in the donor’s UPI app. Use the name registered with the UPI ID.">
                <input className="input" maxLength={100} {...aProps('payeeName', values.payeeName, set, errors)} />
              </AField>
              <AField label="UPI description (optional)" name="transactionNote" errors={errors} hint="Shown in the donor’s UPI app as the payment description, e.g. Donation. Max. 50 characters.">
                <input className="input" maxLength={50} {...aProps('transactionNote', values.transactionNote, set, errors)} />
              </AField>
              <QrPreview upiId={values.upiId} payeeName={values.payeeName} note={values.transactionNote} />
            </div>
          </section>

          <section className="panel" aria-labelledby="bank-h">
            <div className="panel__head"><h2 id="bank-h"><Landmark aria-hidden="true" style={{ width: 18, verticalAlign: '-3px' }} /> Bank settings</h2></div>
            <div className="panel__body form">
              <Toggle name="bankTransferEnabled" checked={Boolean(values.bankTransferEnabled)} onChange={set} title="Enable bank transfer" desc="Donors see the account details below (NEFT / IMPS / RTGS)." />
              <AField label="Account holder name" name="accountHolderName" errors={errors}>
                <input className="input" maxLength={120} {...aProps('accountHolderName', values.accountHolderName, set, errors)} />
              </AField>
              <AField label="Bank name" name="bankName" errors={errors}>
                <input className="input" maxLength={120} {...aProps('bankName', values.bankName, set, errors)} />
              </AField>
              <div className="form-row form-row--2">
                <AField label="Account number" name="accountNumber" errors={errors}>
                  <input className="input mono" inputMode="numeric" autoComplete="off" maxLength={20} {...aProps('accountNumber', values.accountNumber, set, errors)} />
                </AField>
                {accountChanged && values.accountNumber ? (
                  <AField label="Re-enter account number" name="confirmAccountNumber" errors={errors}>
                    <input className="input mono" inputMode="numeric" autoComplete="off" maxLength={20} onPaste={(e) => e.preventDefault()} {...aProps('confirmAccountNumber', confirmAccount, (_k, v) => setConfirmAccount(v), errors)} />
                  </AField>
                ) : <div />}
              </div>
              <div className="form-row form-row--2">
                <AField label="IFSC code" name="ifscCode" errors={errors}>
                  <input className="input mono" autoComplete="off" maxLength={11} style={{ textTransform: 'uppercase' }} {...aProps('ifscCode', values.ifscCode, set, errors)} />
                </AField>
                <AField label="Account type" name="accountType" errors={errors}>
                  <select className="select" {...aProps('accountType', values.accountType, set, errors)}>
                    <option value="">Please select</option>
                    {(meta?.bankAccountTypes || ['Savings', 'Current']).map((t) => <option key={t}>{t}</option>)}
                  </select>
                </AField>
              </div>
              <AField label="Branch name" name="branchName" errors={errors}>
                <input className="input" maxLength={150} {...aProps('branchName', values.branchName, set, errors)} />
              </AField>
              <label className="switch">
                <input type="checkbox" checked={Boolean(values.showUpiOnBankTransfer)} onChange={(e) => set('showUpiOnBankTransfer', e.target.checked)} />
                Also show the UPI ID with the bank details (only when UPI is enabled)
              </label>
            </div>
          </section>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--sm" disabled={busy}>{busy && <Loader2 className="spinner" aria-hidden="true" />} {busy ? 'Saving…' : 'Save Settings'}</button>
          {saved.updatedAt && <span className="form-footnote">Last saved {fmtDate(saved.updatedAt)}{saved.updatedByName ? ` by ${saved.updatedByName}` : ''}</span>}
        </div>
      </form>
    </>
  );
}
