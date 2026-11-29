import mongoose from 'mongoose';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../config/constants.js';
import { noteSchema, statusChangeSchema, submissionMeta, toJSONOptions } from './shared.js';

// A donor's report of a manual UPI / bank transfer. Submitting it does NOT prove payment:
// every record starts as "Awaiting Verification" until an administrator reconciles it.
const donationSchema = new mongoose.Schema(
  {
    donationReferenceId: { type: String, required: true, unique: true },
    donorName: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' }, // required for new submissions (validator)
    city: { type: String, trim: true, maxlength: 100, default: '' },
    state: { type: String, trim: true, maxlength: 100, default: '' },
    amount: { type: Number, required: true, min: 1, validate: Number.isInteger },
    currency: { type: String, default: 'INR', enum: ['INR'] },
    paymentMethod: { type: String, required: true, enum: PAYMENT_METHODS },
    transactionReference: { type: String, required: true, trim: true, uppercase: true, maxlength: 40 },
    paymentDate: { type: Date, required: true },
    message: { type: String, trim: true, maxlength: 1000, default: '' },
    consent: { type: Boolean, required: true, validate: (v) => v === true },
    consentAt: { type: Date, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'Awaiting Verification' },
    // How the payment is confirmed. Only "manual" exists today; a gateway (e.g. Razorpay) would add its own value + ids.
    verificationSource: { type: String, enum: ['manual'], default: 'manual' },
    // The payee details shown to the donor at submission time, for reconciliation if settings change later.
    paidTo: {
      upiId: String,
      payeeName: String,
      bankName: String,
      accountLast4: String,
      ifscCode: String,
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    verifiedByName: { type: String, default: '' },
    verifiedAt: { type: Date, default: null },
    notes: [noteSchema],
    statusHistory: [statusChangeSchema],
    ...submissionMeta,
  },
  { timestamps: true, toJSON: toJSONOptions }
);

// One UTR / reference number can only be reported once (race-safe duplicate protection).
donationSchema.index({ transactionReference: 1 }, { unique: true });
donationSchema.index({ createdAt: -1 });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ paymentMethod: 1, createdAt: -1 });

export const Donation = mongoose.model('Donation', donationSchema);
