const TONE = {
  New: 'new',
  'In Progress': 'progress',
  'In Discussion': 'progress',
  Contacted: 'contacted',
  Resolved: 'done',
  Approved: 'done',
  Closed: 'muted',
  Inactive: 'muted',
  Rejected: 'rejected',
  'Awaiting Verification': 'progress',
  Verified: 'done',
};
export default function StatusBadge({ status }) {
  return <span className={`badge badge--${TONE[status] || 'muted'}`}>{status}</span>;
}
