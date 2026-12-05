import { CalendarDays } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import Icon from '../components/ui/Icon.jsx';
import { Loading, SkeletonGrid, ErrorState, EmptyState } from '../components/ui/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { teamPage } from '../content/pages.js';

/** Photo URL of a team member: their Media Library image, else the photo supplied with the website. */
const memberPhoto = (m) => m.image?.url || (m.photoUrl ? encodeURI(m.photoUrl) : null);
// Dates are stored as UTC midnight: format in UTC so the day never shifts.
const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Designed placeholder (same style as other photo positions) when no photo is available. */
function PhotoPlaceholder({ icon, label, className = '' }) {
  return (
    <div className={`photo photo--art tone-sand ${className}`} role="img" aria-label={label}>
      <div className="photo-art__body"><span className="photo-art__icon"><Icon name={icon} /></span></div>
    </div>
  );
}

export default function OurTeam() {
  const { eyebrow, title, intro, activitiesEyebrow, activitiesTitle } = teamPage;
  const team = useFetch('/team');
  const activities = useFetch('/activities');

  return (
    <>
      <Seo title={eyebrow} description={intro.slice(0, 160)} />
      <PageHero eyebrow={eyebrow} title={title} intro={[intro]} crumbs={[{ label: 'About Us', to: '/about-us' }, { label: eyebrow }]} />

      <section className="section section--white" aria-label="Leadership team">
        <div className="container">
          {team.loading && !team.data && <Loading label="Loading our team…" />}
          {team.error && <ErrorState title="We could not load our team" error={team.error} onRetry={team.reload} />}
          {team.data && team.data.length === 0 && <EmptyState title="Team details coming soon" message="Please check back shortly." />}
          {team.data?.length > 0 && (
            <ul className="team-grid">
              {team.data.map((m, i) => {
                const src = memberPhoto(m);
                return (
                  <li key={m._id} className="team-member reveal">
                    {src ? (
                      <figure className="photo team-member__photo">
                        <img src={src} alt={`Portrait of ${m.name}, ${m.role}`} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" />
                      </figure>
                    ) : <PhotoPlaceholder icon="users" label={`${m.name} – photo coming soon`} className="team-member__photo" />}
                    <h2 className="team-member__name">{m.name}</h2>
                    <p className="team-member__role">{m.role}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="activities-title">
        <div className="container">
          <SectionHead eyebrow={activitiesEyebrow} title={activitiesTitle} id="activities-title" />
          {activities.loading && !activities.data && <SkeletonGrid count={3} />}
          {activities.error && <ErrorState title="We could not load our activities" error={activities.error} onRetry={activities.reload} />}
          {activities.data && activities.data.length === 0 && (
            <EmptyState title="No activities to show yet" message="Photos and updates from our activities and events will appear here soon." />
          )}
          {activities.data?.length > 0 && (
            <div className="grid activity-grid">
              {activities.data.map((a) => (
                <article key={a._id} className="card activity-card reveal">
                  {a.image ? (
                    <figure className="photo activity-card__photo">
                      <img src={a.image.url} alt={a.image.alt || a.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                    </figure>
                  ) : <PhotoPlaceholder icon="sparkles" label={a.title} className="activity-card__photo" />}
                  <div className="activity-card__body">
                    {a.date && <p className="activity-card__date"><CalendarDays aria-hidden="true" /><time dateTime={a.date.slice(0, 10)}>{formatDate(a.date)}</time></p>}
                    <h3>{a.title}</h3>
                    {a.description && <p className="muted">{a.description}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
