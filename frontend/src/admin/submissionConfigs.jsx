import { formatINR } from '../utils/donation.js';
import { fmtDay, fmtDate } from './format.js';

// Declarative config for the submission types handled by the generic list/detail pages.
// Optional keys: allowDelete (default true), decisions (quick status buttons), receivedLabel.
export const SUBMISSIONS = {
  enquiries: {
    resource: 'enquiries',
    idField: 'enquiryId',
    title: 'Enquiries',
    singular: 'Enquiry',
    intro: 'Enquiries submitted through the website contact form.',
    statusesKey: 'enquiryStatuses',
    nameField: 'fullName',
    searchPlaceholder: 'Search name, email, phone or enquiry ID',
    filters: [{ name: 'enquiryType', label: 'Enquiry type', optionsKey: 'enquiryTypes' }],
    columns: [
      { label: 'Type', render: (r) => r.enquiryType },
      { label: 'Subject', render: (r) => r.subject, className: 'truncate' },
      { label: 'Location', render: (r) => `${r.city}, ${r.state}` },
    ],
    fields: [
      ['Full name', 'fullName'], ['Mobile number', 'mobile', 'tel'], ['Email address', 'email', 'mail'], ['City / District', 'city'], ['State', 'state'],
      ['Enquiry type', 'enquiryType'], ['Subject', 'subject'], ['Message', 'message'], ['Preferred contact method', 'preferredContact'],
    ],
  },
  volunteers: {
    resource: 'volunteers',
    idField: 'volunteerId',
    title: 'Volunteers',
    singular: 'Volunteer registration',
    intro: 'Volunteer registrations from the Get Involved page.',
    statusesKey: 'volunteerStatuses',
    nameField: 'fullName',
    searchPlaceholder: 'Search name, email, phone, location, skills or ID',
    filters: [
      { name: 'interest', label: 'Area of interest', optionsKey: 'volunteerInterests' },
      { name: 'availability', label: 'Availability', optionsKey: 'volunteerAvailability' },
    ],
    columns: [
      { label: 'Location', render: (r) => r.location },
      { label: 'Availability', render: (r) => r.availability },
      { label: 'Interests', render: (r) => r.areasOfInterest.join('; '), className: 'truncate' },
    ],
    fields: [
      ['Full name', 'fullName'], ['Contact number', 'mobile', 'tel'], ['Email', 'email', 'mail'], ['Location', 'location'],
      ['Areas of interest', 'areasOfInterest', 'list'], ['Skills', 'skills'], ['Availability', 'availability'], ['Message', 'message'],
    ],
  },
  donations: {
    resource: 'donations',
    idField: 'donationId',
    title: 'Donation & Sponsorship Enquiries',
    singular: 'Donation enquiry',
    intro: 'Expressions of interest in donating or sponsoring. No payments are processed by the website.',
    statusesKey: 'donationStatuses',
    nameField: 'donorName',
    searchPlaceholder: 'Search name, organisation, email, phone or ID',
    filters: [
      { name: 'contributionInterest', label: 'Contribution interest', optionsKey: 'contributionInterests' },
      { name: 'programmePreference', label: 'Programme', optionsKey: 'programmePreferences' },
    ],
    columns: [
      { label: 'Interest', render: (r) => r.contributionInterest },
      { label: 'Programme', render: (r) => r.programmePreference, className: 'truncate' },
      { label: 'Organisation', render: (r) => r.organisation || '—' },
    ],
    fields: [
      ['Name', 'donorName'], ['Organisation', 'organisation'], ['Email', 'email', 'mail'], ['Phone', 'phone', 'tel'],
      ['Contribution interest', 'contributionInterest'], ['Programme preference', 'programmePreference'], ['Preferred contact', 'preferredContact'], ['Message', 'message'],
    ],
  },
  payments: {
    resource: 'donation-payments',
    idField: 'donationReferenceId',
    title: 'Donations',
    singular: 'Donation',
    intro: 'Payments reported by donors after a UPI or bank transfer. Match each one with the bank statement before marking it Verified.',
    statusesKey: 'paymentStatuses',
    nameField: 'donorName',
    searchPlaceholder: 'Search name, email, mobile, UTR or reference ID',
    receivedLabel: 'Submitted',
    // Financial records are kept: wrong or fake submissions are marked Rejected instead of deleted.
    allowDelete: false,
    pendingStatus: 'Awaiting Verification',
    decisions: [
      { status: 'Verified', label: 'Verify payment', short: 'Verify', tone: 'success', help: 'Only verify after you have found this exact amount and UTR / reference number in the Foundation’s bank statement or UPI account.' },
      { status: 'Rejected', label: 'Reject payment', short: 'Reject', tone: 'danger', help: 'Reject if no matching payment was received. Consider adding a note explaining why.' },
    ],
    filters: [{ name: 'paymentMethod', label: 'Payment method', optionsKey: 'paymentMethods' }],
    columns: [
      { label: 'Amount', render: (r) => <strong className="nowrap">{formatINR(r.amount)}</strong> },
      { label: 'Method', render: (r) => <span className="nowrap">{r.paymentMethod}</span> },
      { label: 'UTR / Reference', render: (r) => <span className="mono">{r.transactionReference}</span> },
      { label: 'Payment date', render: (r) => <span className="nowrap">{fmtDay(r.paymentDate)}</span> },
    ],
    fields: [
      ['Donor name', 'donorName'], ['Mobile number', 'mobile', 'tel'], ['Email', 'email', 'mail'], ['City', 'city'], ['State', 'state'],
      ['Amount', (r) => formatINR(r.amount)], ['Payment method', 'paymentMethod'],
      ['UTR / reference number', 'transactionReference', 'mono'], ['Payment date', (r) => fmtDay(r.paymentDate)],
      ['Message', 'message'],
      ['Paid to (at submission)', (r) => r.paidTo?.upiId ? `${r.paidTo.payeeName} · ${r.paidTo.upiId}` : r.paidTo?.bankName ? `${r.paidTo.bankName} · A/c ending ${r.paidTo.accountLast4} · ${r.paidTo.ifscCode}` : ''],
      ['Verified by', (r) => (r.verifiedByName ? `${r.verifiedByName} – ${fmtDate(r.verifiedAt)}` : '')],
      ['Verification method', (r) => (r.verificationSource === 'manual' ? 'Manual (bank / UPI statement)' : r.verificationSource)],
    ],
  },
};
