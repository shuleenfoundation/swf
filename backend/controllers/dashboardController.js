import mongoose from 'mongoose';
import { Enquiry, Volunteer, DonationEnquiry, Donation } from '../models/index.js';
import { ENQUIRY_STATUSES } from '../config/constants.js';
import { ok } from '../utils/respond.js';

const countBy = async (Model, field) => {
  const rows = await Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
};

export async function getDashboard(_req, res) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [enqStatus, enqType, volStatus, donStatus, recentEnquiries, recentVolunteers, last30, payStatus, verifiedSum] = await Promise.all([
    countBy(Enquiry, 'status'),
    countBy(Enquiry, 'enquiryType'),
    countBy(Volunteer, 'status'),
    countBy(DonationEnquiry, 'status'),
    Enquiry.find().sort({ createdAt: -1 }).limit(6).select('enquiryId fullName enquiryType subject status createdAt').lean(),
    Volunteer.find().sort({ createdAt: -1 }).limit(5).select('volunteerId fullName location availability status createdAt').lean(),
    Enquiry.countDocuments({ createdAt: mongoose.trusted({ $gte: since }) }),
    countBy(Donation, 'status'),
    Donation.aggregate([{ $match: { status: 'Verified' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);

  const byStatus = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, enqStatus[s] || 0]));
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

  ok(res, {
    enquiries: {
      total: sum(byStatus),
      new: byStatus.New,
      // "Pending" = being worked on but not yet closed.
      pending: byStatus['In Progress'] + byStatus.Contacted,
      resolved: byStatus.Resolved,
      rejected: byStatus.Rejected,
      last30Days: last30,
      byStatus,
      byType: enqType,
    },
    volunteers: { total: sum(volStatus), new: volStatus.New || 0, byStatus: volStatus },
    donations: { total: sum(donStatus), new: donStatus.New || 0, byStatus: donStatus },
    payments: {
      total: sum(payStatus),
      awaiting: payStatus['Awaiting Verification'] || 0,
      verified: payStatus.Verified || 0,
      verifiedAmount: verifiedSum[0]?.total || 0,
    },
    recentEnquiries,
    recentVolunteers,
  });
}
