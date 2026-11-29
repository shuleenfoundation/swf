import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { AField, aProps } from '../components/FormBits.jsx';

const SECTIONS = [
  {
    key: 'contact', label: 'Contact details', intro: 'Shown on the Contact Us page and in the footer. Leave a field empty to show a “to be added” placeholder.',
    fields: [
      ['organisationName', 'Organisation name'], ['address', 'Registered office address', 'textarea'], ['phone', 'Phone number'], ['whatsapp', 'WhatsApp number (optional)'],
      ['email', 'Email address'], ['workingHours', 'Working days and timings'], ['website', 'Website URL (https://…)'],
      ['mapEmbedUrl', 'Google Maps embed URL', 'textarea', 'In Google Maps: Share → Embed a map → copy only the URL inside src="…" (starts with https://www.google.com/maps/embed?).'],
    ],
  },
  { key: 'social', label: 'Social media', intro: 'Full https:// links to the official profiles. Empty links are shown as “to be added”.', fields: [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube']] },
  { key: 'home', label: 'Home page hero', intro: 'The main heading and introduction at the top of the home page.', fields: [['heroTitle', 'Hero title'], ['heroLead', 'Introduction', 'textarea'], ['heroText', 'Supporting text', 'textarea'], ['heroClosing', 'Closing line', 'textarea']] },
  { key: 'about', label: 'Vision & mission', intro: 'Shown on the Home and About Us pages.', fields: [['vision', 'Our Vision', 'textarea'], ['mission', 'Our Mission', 'textarea']] },
  { key: 'footer', label: 'Footer', intro: 'Footer tagline and description.', fields: [['tagline', 'Tagline'], ['description', 'Description', 'textarea']] },
];

function SectionForm({ section }) {
  const toast = useToast();
  const { refresh } = useSiteContent();
  const [state, setState] = useState({ loading: true, error: null });
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = () => {
    setState({ loading: true, error: null });
    api.get(`/content/${section.key}`)
      .then((res) => { setValues(res.data.value); setUpdatedAt(res.data.updatedAt); setState({ loading: false, error: null }); })
      .catch((error) => setState({ loading: false, error }));
  };
  useEffect(load, [section.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaveError(null);
    setErrors({});
    try {
      const body = Object.fromEntries(section.fields.map(([k]) => [k, (values[k] || '').trim()]));
      const res = await api.put(`/content/${section.key}`, body);
      setValues(res.data.value);
      setUpdatedAt(res.data.updatedAt);
      refresh();
      toast(`${section.label} saved.`);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setSaveError(err);
    } finally { setBusy(false); }
  };

  if (state.loading) return <Loading />;
  if (state.error) return <ErrorState error={state.error} onRetry={load} />;
  return (
    <form className="form" onSubmit={submit} noValidate>
      <p className="muted" style={{ margin: 0 }}>{section.intro}</p>
      <ServerError error={saveError} />
      {section.fields.map(([k, label, kind, hint]) => (
        <AField key={k} label={label} name={k} errors={errors} hint={hint}>
          {kind === 'textarea'
            ? <textarea className="textarea" style={{ minHeight: 96 }} {...aProps(k, values[k], set, errors)} />
            : <input className="input" {...aProps(k, values[k], set, errors)} />}
        </AField>
      ))}
      <div className="form-actions">
        <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        {updatedAt && <span className="form-footnote">Last saved {new Date(updatedAt).toLocaleString('en-IN')}</span>}
      </div>
    </form>
  );
}

export default function ContentAdmin() {
  const [tab, setTab] = useState(SECTIONS[0].key);
  const section = SECTIONS.find((s) => s.key === tab);
  return (
    <>
      <div className="page-head"><div><h1>Site Content &amp; Contact</h1><p>Edit contact details, social links and key text blocks without code changes.</p></div></div>
      <section className="panel">
        <div className="tabs" role="tablist" aria-label="Content sections">
          {SECTIONS.map((s) => (
            <button key={s.key} type="button" role="tab" id={`tab-${s.key}`} aria-selected={tab === s.key} aria-controls={`panel-${s.key}`} onClick={() => setTab(s.key)}>{s.label}</button>
          ))}
        </div>
        <div className="panel__body" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} style={{ maxWidth: 760 }}>
          <SectionForm key={tab} section={section} />
        </div>
      </section>
    </>
  );
}
