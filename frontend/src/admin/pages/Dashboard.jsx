import { Link } from 'react-router-dom';
import { Inbox, Sparkles, Hourglass, CircleCheck, UserCheck, HandCoins, CalendarDays, IndianRupee, BadgeCheck } from 'lucide-react';
import { formatINR } from '../../utils/donation.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { fmtDate } from '../format.js';

function Stat({ icon: I, label, value, to, accent }) {
  return (
    <Link to={to} className={`stat ${accent ? 'stat--accent' : ''}`}>
      <span className="stat__label"><I aria-hidden="true" /> {label}</span>
      <span className="stat__value">{value}</span>
    </Link>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/admin/dashboard');
  if (loading && !data) return <Loading label="Loading dashboard…" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const { enquiries: e, volunteers: v, donations: d, payments: p } = data;
  const types = Object.entries(e.byType).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...types.map(([, n]) => n));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of enquiries, volunteer registrations and support enquiries.</p>
        </div>
        <button type="button" className="btn btn--outline btn--sm" onClick={reload}>Refresh</button>
      </div>

      <div className="stats">
        <Stat icon={Inbox} label="Total enquiries" value={e.total} to="/admin/enquiries" accent />
        <Stat icon={Sparkles} label="New enquiries" value={e.new} to="/admin/enquiries?status=New" />
        <Stat icon={Hourglass} label="Pending" value={e.pending} to="/admin/enquiries?status=In%20Progress" />
        <Stat icon={CircleCheck} label="Resolved enquiries" value={e.resolved} to="/admin/enquiries?status=Resolved" />
        <Stat icon={CalendarDays} label="Enquiries – last 30 days" value={e.last30Days} to="/admin/enquiries" />
        <Stat icon={UserCheck} label={`Volunteers (${v.new} new)`} value={v.total} to="/admin/volunteers" />
        <Stat icon={HandCoins} label={`Donation enquiries (${d.new} new)`} value={d.total} to="/admin/donations" />
        <Stat icon={IndianRupee} label="Donations awaiting verification" value={p.awaiting} to="/admin/donation-payments?status=Awaiting%20Verification" />
        <Stat icon={BadgeCheck} label={`Verified donations (${p.verified})`} value={formatINR(p.verifiedAmount)} to="/admin/donation-payments?status=Verified" />
      </div>

      <div className="dash-grid">
        <section className="panel" aria-labelledby="recent-enq">
          <div className="panel__head">
            <h2 id="recent-enq">Recent enquiries</h2>
            <Link to="/admin/enquiries" className="link-arrow">View all</Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <div className="panel__body"><EmptyState title="No enquiries yet" message="New enquiries from the website contact form will appear here." /></div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th scope="col">Enquiry</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Received</th></tr></thead>
                <tbody>
                  {data.recentEnquiries.map((r) => (
                    <tr key={r._id}>
                      <td><Link className="row-link" to={`/admin/enquiries/${r.enquiryId}`}>{r.fullName}</Link><small className="mono">{r.enquiryId}</small></td>
                      <td>{r.enquiryType}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td className="nowrap">{fmtDate(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div style={{ display: 'grid', gap: '1.5rem', alignContent: 'start' }}>
          <section className="panel" aria-labelledby="by-type">
            <div className="panel__head"><h2 id="by-type">Enquiries by type</h2></div>
            <div className="panel__body">
              {types.length === 0 ? <p className="muted" style={{ margin: 0 }}>No data yet.</p> : (
                <div className="bars">
                  {types.map(([t, n]) => (
                    <div key={t} className="bar-row">
                      <div className="bar-row__top"><span>{t}</span><strong>{n}</strong></div>
                      <div className="bar-row__track"><div className="bar-row__fill" style={{ width: `${(n / max) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="panel" aria-labelledby="recent-vol">
            <div className="panel__head"><h2 id="recent-vol">Recent volunteers</h2><Link to="/admin/volunteers" className="link-arrow">View all</Link></div>
            <div className="panel__body">
              {data.recentVolunteers.length === 0 ? <p className="muted" style={{ margin: 0 }}>No volunteer registrations yet.</p> : (
                <ul className="timeline">
                  {data.recentVolunteers.map((r) => (
                    <li key={r._id}>
                      <Link className="row-link" to={`/admin/volunteers/${r.volunteerId}`}>{r.fullName}</Link> · {r.location}
                      <small style={{ display: 'block' }}>{r.availability} · {fmtDate(r.createdAt)} · {r.status}</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
