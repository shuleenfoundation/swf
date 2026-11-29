import { z } from 'zod';
import {
  PAYMENT_METHODS, PAYMENT_STATUSES, BANK_ACCOUNT_TYPES,
  DONATION_MIN_AMOUNT, DONATION_MAX_AMOUNT, UPI_MAX_AMOUNT,
} from '../config/constants.js';
import { optionalText, personName, email, phone, consent, honeypot, listQuery } from './common.js';
import { cleanText } from '../utils/sanitize.js';

const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

/** Whole rupees only. Accepts 1000, "1000", "1,000" – rejects 0, negatives, decimals and junk. */
export const donationAmount = z.preprocess(
  (v) => (typeof v === 'string' && /^\s*[\d,]+\s*$/.test(v) ? Number(v.replace(/[\s,]/g, '')) : v),
  z
    .number({ error: 'Please enter a valid donation amount.' })
    .int({ error: 'Please enter the amount in whole rupees.' })
    .min(DONATION_MIN_AMOUNT, { error: `The minimum donation is ${inr(DONATION_MIN_AMOUNT)}.` })
    .max(DONATION_MAX_AMOUNT, { error: `For donations above ${inr(DONATION_MAX_AMOUNT)}, please contact the Foundation directly.` })
);

/** UPI UTR (12 digits) or bank NEFT/IMPS/RTGS reference: letters and digits only, spaces/dashes removed. */
const transactionReference = z.preprocess(
  (v) => (typeof v === 'string' ? v.replace(/[\s-]/g, '').toUpperCase() : v),
  z
    .string({ error: 'UTR / transaction reference number is required.' })
    .min(1, { error: 'UTR / transaction reference number is required.' })
    .regex(/^[A-Z0-9]{6,35}$/, { error: 'Please enter a valid UTR / reference number (6–35 letters and digits).' })
);

const paymentDate = z.iso
  .date({ error: 'Please enter the payment date.' })
  .refine((d) => {
    // Allow one day of slack for time-zone differences between the donor and the server.
    const max = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    return d <= max;
  }, { error: 'The payment date cannot be in the future.' })
  .refine((d) => d >= new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), {
    error: 'The payment date must be within the last 12 months.',
  })
  .transform((d) => new Date(`${d}T00:00:00.000Z`));

export const createDonationPaymentSchema = z
  .object({
    donorName: personName,
    mobile: phone,
    email,
    city: optionalText(100, 'City'),
    state: optionalText(100, 'State'),
    amount: donationAmount,
    paymentMethod: z.enum(PAYMENT_METHODS, { error: 'Please select a valid payment method.' }),
    transactionReference,
    paymentDate,
    message: optionalText(1000, 'Message'),
    consent: z.literal(true, { error: 'Please confirm that you have transferred the donation amount.' }),
    website: honeypot,
  })
  .refine((d) => d.paymentMethod !== 'UPI' || d.amount <= UPI_MAX_AMOUNT, {
    path: ['amount'],
    error: `UPI payments are limited to ${inr(UPI_MAX_AMOUNT)} per transaction. Please use bank transfer for larger amounts.`,
  });

export const updateDonationPaymentSchema = z
  .object({
    status: z.enum(PAYMENT_STATUSES).optional(),
    note: optionalText(2000, 'Note').optional(),
  })
  .refine((d) => d.status || (d.note && d.note.length > 0), { error: 'Provide a status or a note to update.' });

export const donationPaymentListSchema = listQuery(PAYMENT_STATUSES, {
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
});

// ---- Settings ----
const clean = (max, label) =>
  z.preprocess((v) => (v === undefined || v === null ? '' : typeof v === 'string' ? cleanText(v) : v), z.string().max(max, { error: `${label} must be at most ${max} characters.` }));
const orEmpty = (schema) => z.union([z.literal(''), schema]);

export const UPI_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;
export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export const donationSettingsSchema = z
  .object({
    upiEnabled: z.boolean().default(false),
    upiId: z.preprocess(
      (v) => (typeof v === 'string' ? v.trim() : v ?? ''),
      orEmpty(z.string().regex(UPI_ID_RE, { error: 'Please enter a valid UPI ID, e.g. name@bankhandle.' }))
    ),
    payeeName: clean(100, 'Payee name'),
    // Optional UPI description (the "tn" note shown in the donor's UPI app).
    transactionNote: z.preprocess(
      (v) => (typeof v === 'string' ? cleanText(v) : v ?? ''),
      z.string().max(50, { error: 'Payment note must be at most 50 characters.' }).regex(/^[\p{L}\p{N} .,'&/-]*$/u, { error: 'Payment note may contain letters, numbers, spaces and . , \' & / - only.' })
    ),
    bankTransferEnabled: z.boolean().default(false),
    accountHolderName: clean(120, 'Account holder name'),
    bankName: clean(120, 'Bank name'),
    accountNumber: z.preprocess(
      (v) => (typeof v === 'string' ? v.replace(/\s/g, '') : v ?? ''),
      orEmpty(z.string().regex(/^\d{9,18}$/, { error: 'Account number must be 9–18 digits.' }))
    ),
    ifscCode: z.preprocess(
      (v) => (typeof v === 'string' ? v.trim().toUpperCase() : v ?? ''),
      orEmpty(z.string().regex(IFSC_RE, { error: 'Please enter a valid 11-character IFSC code, e.g. ABCD0123456.' }))
    ),
    branchName: clean(150, 'Branch name'),
    accountType: z.union([z.literal(''), z.enum(BANK_ACCOUNT_TYPES, { error: 'Please choose Savings or Current.' })]).default(''),
    showUpiOnBankTransfer: z.boolean().default(true),
  })
  .superRefine((d, ctx) => {
    const need = (field, label) => !d[field] && ctx.addIssue({ code: 'custom', path: [field], message: `${label} is required while this payment method is enabled.` });
    if (d.upiEnabled) {
      need('upiId', 'UPI ID');
      need('payeeName', 'Payee / organisation name');
    }
    if (d.bankTransferEnabled) {
      need('accountHolderName', 'Account holder name');
      need('bankName', 'Bank name');
      need('accountNumber', 'Account number');
      need('ifscCode', 'IFSC code');
      need('branchName', 'Branch name');
      need('accountType', 'Account type');
    }
  });

