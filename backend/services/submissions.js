import { Enquiry, Volunteer, DonationEnquiry, Donation } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { getPublicSettings } from './donationSettings.js';
import { createSubmissionService } from './submissionService.js';

export const enquiryService = createSubmissionService({
  Model: Enquiry,
  idField: 'enquiryId',
  prefix: 'ENQ',
  label: 'Enquiry',
  searchFields: ['fullName', 'email', 'mobile', 'subject'],
  filterFields: ['enquiryType'],
  duplicateFilter: (d) => ({ email: d.email, subject: d.subject, message: d.message }),
  duplicateWindowMinutes: 30,
  duplicateMessage: 'We have already received this enquiry. Our team will get back to you.',
});

export const volunteerService = createSubmissionService({
  Model: Volunteer,
  idField: 'volunteerId',
  prefix: 'VOL',
  label: 'Volunteer registration',
  searchFields: ['fullName', 'email', 'mobile', 'location', 'skills'],
  filterFields: ['availability'],
  filterAliases: { interest: 'areasOfInterest' },
  duplicateFilter: (d) => ({ email: d.email }),
  duplicateWindowMinutes: 24 * 60,
  duplicateMessage: 'A volunteer registration with this email was received in the last 24 hours. Our team will contact you.',
});

export const donationService = createSubmissionService({
  Model: DonationEnquiry,
  idField: 'donationId',
  prefix: 'DON',
  label: 'Donation enquiry',
  searchFields: ['donorName', 'email', 'phone', 'organisation'],
  phoneField: 'phone',
  filterFields: ['contributionInterest', 'programmePreference'],
  duplicateFilter: (d) => ({ email: d.email, contributionInterest: d.contributionInterest, message: d.message }),
  duplicateWindowMinutes: 30,
  duplicateMessage: 'We have already received this enquiry. Our team will get back to you.',
});

// Donor-reported manual payments (UPI / bank transfer). Status changes are the verification trail.
export const donationPaymentService = createSubmissionService({
  Model: Donation,
  idField: 'donationReferenceId',
  prefix: 'DNT',
  label: 'Donation',
  searchFields: ['donorName', 'email', 'mobile', 'transactionReference', 'city'],
  filterFields: ['paymentMethod'],
  // A UTR identifies exactly one transfer, so it may only ever be reported once.
  duplicateFilter: (d) => ({ transactionReference: d.transactionReference }),
  duplicateWindowMinutes: 100 * 365 * 24 * 60,
  duplicateMessage: 'This UTR / reference number has already been submitted. If you believe this is a mistake, please contact the Foundation.',
  async beforeCreate(d) {
    const s = await getPublicSettings();
    const method = d.paymentMethod === 'UPI' ? s.upi : s.bank;
    if (!method) throw ApiError.badRequest('This payment method is not available at the moment. Please choose another method or contact the Foundation.', [{ field: 'paymentMethod', message: 'This payment method is currently unavailable.' }]);
    const paidTo = d.paymentMethod === 'UPI'
      ? { upiId: s.upi.upiId, payeeName: s.upi.payeeName }
      : { bankName: s.bank.bankName, accountLast4: s.bank.accountNumber.slice(-4), ifscCode: s.bank.ifscCode };
    return { status: 'Awaiting Verification', verificationSource: 'manual', paidTo };
  },
  onStatusChange(doc, _from, to, admin) {
    if (to === 'Verified') {
      doc.verifiedBy = admin._id;
      doc.verifiedByName = admin.name;
      doc.verifiedAt = new Date();
    } else {
      // The full trail (who rejected / reopened, and when) stays in statusHistory.
      doc.verifiedBy = null;
      doc.verifiedByName = '';
      doc.verifiedAt = null;
    }
  },
});
