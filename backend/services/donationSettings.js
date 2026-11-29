import { DonationSettings } from '../models/index.js';
import { UPI_ID_RE, IFSC_RE } from '../validators/donationValidators.js';
import {
  DONATION_PRESET_AMOUNTS, DONATION_MIN_AMOUNT, DONATION_MAX_AMOUNT, UPI_MAX_AMOUNT,
} from '../config/constants.js';

const EMPTY = {
  upiEnabled: false, upiId: '', payeeName: '', transactionNote: 'Donation',
  bankTransferEnabled: false, accountHolderName: '', bankName: '', accountNumber: '', ifscCode: '', branchName: '', accountType: '',
  showUpiOnBankTransfer: true,
};

/** Full settings for administrators (defaults when nothing has been saved yet). */
export async function getSettings() {
  const doc = await DonationSettings.findOne({ key: 'default' }).lean();
  return { ...EMPTY, ...(doc || {}), updatedAt: doc?.updatedAt || null, updatedByName: doc?.updatedByName || '' };
}

export async function saveSettings(values, admin) {
  const doc = await DonationSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { ...values, updatedBy: admin._id, updatedByName: admin.name } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  return { ...EMPTY, ...doc };
}

// A method is offered only when it is switched on AND fully, validly configured
// (re-checked here so a malformed stored value can never reach a donor or a QR code).
const upiReady = (s) => Boolean(s.upiEnabled && UPI_ID_RE.test(s.upiId || '') && s.payeeName);
const bankReady = (s) =>
  Boolean(s.bankTransferEnabled && s.accountHolderName && s.bankName && /^\d{9,18}$/.test(s.accountNumber || '') && IFSC_RE.test(s.ifscCode || ''));

/** Only what a donor needs to pay. Disabled or incomplete methods are omitted entirely. */
export function toPublic(s) {
  const upi = upiReady(s) ? { upiId: s.upiId, payeeName: s.payeeName, transactionNote: s.transactionNote || 'Donation' } : null;
  const bank = bankReady(s)
    ? {
        accountHolderName: s.accountHolderName,
        bankName: s.bankName,
        accountNumber: s.accountNumber,
        ifscCode: s.ifscCode,
        branchName: s.branchName,
        accountType: s.accountType,
        // Optional UPI ID shown alongside bank details only if UPI is also configured.
        upiId: s.showUpiOnBankTransfer && s.upiId && upiReady(s) ? s.upiId : '',
      }
    : null;
  return {
    presets: DONATION_PRESET_AMOUNTS,
    minAmount: DONATION_MIN_AMOUNT,
    maxAmount: DONATION_MAX_AMOUNT,
    upiMaxAmount: UPI_MAX_AMOUNT,
    upi,
    bank,
    configured: Boolean(upi || bank),
  };
}

export const getPublicSettings = async () => toPublic(await getSettings());
