// Shared helpers for the donation flow (public modal + admin settings preview).

// Mirrors backend/validators/donationValidators.js – a QR code is never drawn for an invalid UPI ID.
export const UPI_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

const inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
/** 1000 -> "₹1,000" (Indian digit grouping: ₹1,00,000). */
export const formatINR = (n) => `₹${inrFmt.format(Number(n) || 0)}`;

// RFC 3986 encoding; "@" is legal in a query value and some UPI apps fail on "%40".
const enc = (v) => encodeURIComponent(String(v)).replace(/%40/g, '@');

/**
 * Standard UPI deep link (NPCI "upi://pay"). Every value comes from admin settings or the donor's choice.
 * upi://pay?pa=<UPI ID>&pn=<payee name>&am=<amount>&cu=INR&tn=<note>
 */
export function buildUpiUri({ upiId, payeeName, amount, note = 'Donation' }) {
  const params = [
    ['pa', upiId],
    ['pn', payeeName],
    // amount === null → open amount (used only for the admin preview).
    ...(amount === null ? [] : [['am', Number(amount).toFixed(2)]]),
    ['cu', 'INR'],
    ['tn', note || 'Donation'],
  ];
  return `upi://pay?${params.map(([k, v]) => `${k}=${enc(v)}`).join('&')}`;
}

/** Lazily loads the QR library (keeps it out of the main bundle) and renders a PNG data URL. */
export async function upiQrDataUrl(uri, width = 280) {
  const { default: QRCode } = await import('qrcode');
  return QRCode.toDataURL(uri, { width, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0f241c', light: '#ffffff' } });
}

/** Validates a donor-typed amount. Returns { amount } or { error }. */
export function parseAmount(raw, { min = 1, max = 1000000 } = {}) {
  const s = String(raw ?? '').trim();
  if (!s) return { error: 'Please enter an amount.' };
  if (/^-/.test(s)) return { error: 'The amount cannot be negative.' };
  if (/[.]/.test(s)) return { error: 'Please enter the amount in whole rupees (no paise).' };
  if (!/^\d[\d,]*$/.test(s)) return { error: 'Please enter numbers only, e.g. 2500.' };
  const n = Number(s.replace(/,/g, ''));
  if (!Number.isSafeInteger(n) || n <= 0) return { error: 'Please enter an amount greater than ₹0.' };
  if (n < min) return { error: `The minimum donation is ${formatINR(min)}.` };
  if (n > max) return { error: `For donations above ${formatINR(max)}, please contact the Foundation directly.` };
  return { amount: n };
}

/** Copies text with a fallback for browsers/contexts without the async Clipboard API. */
export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
