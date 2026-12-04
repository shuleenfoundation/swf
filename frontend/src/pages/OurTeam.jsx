import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import { teamPage } from '../content/pages.js';

export default function OurTeam() {
  const { eyebrow, title, intro, members } = teamPage;
  return (
    <>
      <Seo title={eyebrow} description={intro.slice(0, 160)} />
      <PageHero eyebrow={eyebrow} title={title} intro={[intro]} crumbs={[{ label: 'About Us', to: '/about-us' }, { label: eyebrow }]} />
      <section className="section section--white" aria-label="Leadership team">
        <div className="container">
          <ul className="team-grid">
            {members.map((m, i) => (
              <li key={m.name} className="team-member reveal">
                <figure className="photo team-member__photo">
                  <img src={m.photo} alt={`Portrait of ${m.name}, ${m.role}`} width={m.width} height={m.height} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                </figure>
                <h2 className="team-member__name">{m.name}</h2>
                <p className="team-member__role">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
