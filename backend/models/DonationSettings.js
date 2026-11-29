import mongoose from 'mongoose';
import { BANK_ACCOUNT_TYPES } from '../config/constants.js';

// Singleton document (key "default") holding the payee details administrators configure.
// No secrets live here: everything is information a donor needs to see in order to pay.
const donationSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default', enum: ['default'] },
    upiEnabled: { type: Boolean, default: false },
    upiId: { type: String, trim: true, maxlength: 100, default: '' },
    payeeName: { type: String, trim: true, maxlength: 100, default: '' },
    transactionNote: { type: String, trim: true, maxlength: 50, default: 'Donation' },
    bankTransferEnabled: { type: Boolean, default: false },
    accountHolderName: { type: String, trim: true, maxlength: 120, default: '' },
    bankName: { type: String, trim: true, maxlength: 120, default: '' },
    accountNumber: { type: String, trim: true, maxlength: 20, default: '' },
    ifscCode: { type: String, trim: true, uppercase: true, maxlength: 11, default: '' },
    branchName: { type: String, trim: true, maxlength: 150, default: '' },
    accountType: { type: String, enum: [...BANK_ACCOUNT_TYPES, ''], default: '' },
    showUpiOnBankTransfer: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedByName: String,
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

export const DonationSettings = mongoose.model('DonationSettings', donationSettingsSchema);
