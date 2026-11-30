import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, ImagePlus, X } from 'lucide-react';
import { api } from '../../services/api.js';
import Modal from './Modal.jsx';
import MediaPicker from './MediaPicker.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';

// Field set per layout. Items reuse generic fields (title/subtitle/text/value/image/link) with layout-specific labels.
const ITEM_FIELDS = {
  cards: { noun: 'Card', fields: { title: 'Title', subtitle: 'Small label (optional)', text: 'Text', image: 'Image', link: 'Link' } },
  stats: { noun: 'Statistic', fields: { value: 'Number / value (e.g. 500+)', title: 'Label', text: 'Short note (optional)' } },
  testimonials: { noun: 'Testimonial', fields: { text: 'Quote', title: 'Name', subtitle: 'Role / relation', image: 'Photo (optional)' } },
  team: { noun: 'Team member', fields: { title: 'Name', subtitle: 'Designation', text: 'Short bio', image: 'Photo' } },
  timeline: { noun: 'Milestone', fields: { subtitle: 'Year / date', title: 'Milestone', text: 'Details' } },
};
const HAS_BUTTONS = ['image-text', 'banner', 'gallery', 'cards', 'stats', 'cta', 'video'];
const BRAND_COLOURS = [
  { label: 'Page default', value: '' },
  { label: 'White', value: '#ffffff' },
  { label: 'Cream', value: '#faf7f0' },
  { label: 'Beige', value: '#f5f0e5' },
  { label: 'SWF green', value: '#163528' },
  { label: 'Dark green', value: '#0f241c' },
];
const TEXT_COLOURS = [
  { label: 'Automatic', value: '' },
  { label: 'Dark green', value: '#163528' },
  { label: 'Cream', value: '#faf7f0' },
];

const media = (m) => (m ? { _id: m._id || m.id, url: m.url, alt: m.alt, title: m.title } : null);
const emptyItem = () => ({ title: '', subtitle: '', text: '', value: '', image: null, link: { text: '', url: '' } });

function fromSection(section) {
  if (!section) return { layout: 'image-text', title: '', subtitle: '', description: '', images: [], imagePosition: 'right', items: [], buttons: [], videoUrl: '', backgroundColor: '', textColor: '', backgroundImage: null };
  const c = section.draftResolved;
  return {
    ...c,
    images: (c.images || []).map(media),
    items: (c.items || []).map((i) => ({ ...emptyItem(), ...i, image: media(i.image), link: i.link || { text: '', url: '' } })),
    buttons: c.buttons || [],
    backgroundImage: media(c.backgroundImage),
  };
}

function toContent(v) {
  const itemFields = ITEM_FIELDS[v.layout]?.fields || {};
  return {
    layout: v.layout, title: v.title, subtitle: v.subtitle, description: v.description,
    images: ['image-text', 'gallery'].includes(v.layout) ? v.images.map((m) => m._id) : [],
    imagePosition: v.imagePosition,
    items: ITEM_FIELDS[v.layout] ? v.items.map((i) => ({
      title: i.title || '', subtitle: i.subtitle || '', text: i.text || '', value: i.value || '',
      image: itemFields.image ? i.image?._id || null : null,
      link: itemFields.link && i.link?.url ? { text: i.link.text || '', url: i.link.url } : null,
    })) : [],
    buttons: HAS_BUTTONS.includes(v.layout) ? v.buttons.filter((b) => b.text || b.url) : [],
    videoUrl: v.layout === 'video' ? v.videoUrl : '',
    backgroundColor: v.backgroundColor, textColor: v.textColor,
    backgroundImage: v.backgroundImage?._id || null,
  };
}

const readable = (field = '') => field.replace(/^content\./, '').replace(/^items\.(\d+)\./, (_, n) => `Item ${Number(n) + 1} – `).replace(/^buttons\.(\d+)\./, (_, n) => `Button ${Number(n) + 1} – `).replace(/\./g, ' ');

function ImageSlot({ label, value, onChange, onPick }) {
  return (
    <div className="field">
      <span className="field-label" style={{ fontWeight: 600, color: 'var(--green-900)' }}>{label}</span>
      <div className="pb-images">
        {value ? (
          <figure><img src={value.url} alt={value.alt || ''} /><figcaption><small className="muted">{value.title}</small><button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => onChange(null)} aria-label={`Remove ${label}`}><X /></button></figcaption></figure>
        ) : null}
        <button type="button" className="btn btn--outline btn--sm" onClick={onPick}><ImagePlus aria-hidden="true" /> {value ? 'Change' : 'Choose image'}</button>
      </div>
    </div>
  );
}

function Colour({ label, value, presets, onChange, id }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pb-colour">
        <select className="select" id={id} value={presets.some((p) => p.value === value) ? value : 'custom'} onChange={(e) => onChange(e.target.value === 'custom' ? value || '#163528' : e.target.value)}>
          {presets.map((p) => <option key={p.label} value={p.value}>{p.label}</option>)}
          <option value="custom">Custom colour…</option>
        </select>
        {value && <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label} – custom colour`} />}
      </div>
    </div>
  );
}

export default function SectionEditor({ page, section, layouts, onClose, onSaved }) {
  const isNew = !section;
  const [v, setV] = useState(() => fromSection(section));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(null); // { multiple, value, onSelect, title }
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const setItem = (i, patch) => setV((s) => ({ ...s, items: s.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  const moveItem = (i, d) => setV((s) => { const items = [...s.items]; const [x] = items.splice(i, 1); items.splice(i + d, 0, x); return { ...s, items }; });
  const itemCfg = ITEM_FIELDS[v.layout];

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const content = toContent(v);
      const res = isNew ? await api.post('/cms/sections', { page, content }) : await api.patch(`/cms/sections/${section.id}`, { content });
      onSaved(res.message);
    } catch (err) { setError(err); setBusy(false); }
  };

  const ta = (props) => <textarea className="textarea" style={{ minHeight: 70 }} {...props} />;

  return (
    <>
      <Modal title={isNew ? 'Add a new section' : `Edit section: ${section.draft.title || 'Untitled'}`} onClose={onClose} wide
        footer={<><span className="hint" style={{ marginRight: 'auto' }}>Saved as a draft – publish the page to make it live.</span><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="section-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button></>}>
        <form id="section-form" className="form" onSubmit={submit} noValidate>
          <ServerError error={error} />
          {error?.details?.length > 0 && (
            <ul className="field-error" role="alert" style={{ margin: 0 }}>{error.details.map((d, i) => <li key={i}>{d.field ? `${readable(d.field)}: ` : ''}{d.message}</li>)}</ul>
          )}

          <fieldset className="pb-fieldset">
            <legend>Layout</legend>
            <div className="pb-layouts" role="radiogroup" aria-label="Section layout">
              {layouts.map((l) => (
                <label key={l.key} className="pb-layout"><input type="radio" name="layout" value={l.key} checked={v.layout === l.key} onChange={() => set('layout', l.key)} /> {l.label}</label>
              ))}
            </div>
          </fieldset>

          <fieldset className="pb-fieldset">
            <legend>Content</legend>
            <div className="form-row form-row--2">
              <div className="field"><label htmlFor="s-subtitle">Subtitle / small heading</label><input id="s-subtitle" className="input" value={v.subtitle} onChange={(e) => set('subtitle', e.target.value)} maxLength={160} placeholder="e.g. Our Impact" /></div>
              <div className="field"><label htmlFor="s-title">Section title</label><input id="s-title" className="input" value={v.title} onChange={(e) => set('title', e.target.value)} maxLength={160} /></div>
            </div>
            <div className="field"><label htmlFor="s-description">Description</label>{ta({ id: 's-description', value: v.description, onChange: (e) => set('description', e.target.value), maxLength: 4000 })}<span className="hint">Leave an empty line between paragraphs.</span></div>
            {v.layout === 'image-text' && (
              <div className="form-row form-row--2">
                <ImageSlot label="Image" value={v.images[0] || null} onChange={(m) => set('images', m ? [m] : [])} onPick={() => setPicker({ value: v.images.map((m) => m._id).slice(0, 1), onSelect: (ms) => set('images', ms.slice(0, 1).map(media)) })} />
                <div className="field"><label htmlFor="s-pos">Image position</label><select id="s-pos" className="select" value={v.imagePosition} onChange={(e) => set('imagePosition', e.target.value)}><option value="right">Image on the right</option><option value="left">Image on the left</option></select></div>
              </div>
            )}
            {v.layout === 'gallery' && (
              <div className="field">
                <span style={{ fontWeight: 600, color: 'var(--green-900)' }}>Gallery images ({v.images.length})</span>
                <div className="pb-images">
                  {v.images.map((m, i) => (
                    <figure key={m._id}><img src={m.url} alt={m.alt || ''} /><figcaption><small className="muted">{i + 1}</small><button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => set('images', v.images.filter((x) => x._id !== m._id))} aria-label={`Remove ${m.title}`}><X /></button></figcaption></figure>
                  ))}
                  <button type="button" className="btn btn--outline btn--sm" onClick={() => setPicker({ multiple: true, value: v.images.map((m) => m._id), onSelect: (ms) => set('images', ms.map(media)) })}><ImagePlus aria-hidden="true" /> Choose images</button>
                </div>
              </div>
            )}
            {v.layout === 'video' && (
              <div className="field"><label htmlFor="s-video">YouTube or Vimeo link</label><input id="s-video" className="input" value={v.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} placeholder="https://www.youtube.com/watch?v=…" maxLength={300} /></div>
            )}
          </fieldset>

          {itemCfg && (
            <fieldset className="pb-fieldset">
              <legend>{itemCfg.noun}s ({v.items.length})</legend>
              {v.items.map((it, i) => (
                <div key={i} className="pb-item">
                  <div className="pb-item__head">
                    <span>{itemCfg.noun} {i + 1}</span>
                    <span>
                      <button type="button" className="icon-btn" onClick={() => moveItem(i, -1)} disabled={i === 0} aria-label={`Move ${itemCfg.noun} ${i + 1} up`}><ArrowUp /></button>{' '}
                      <button type="button" className="icon-btn" onClick={() => moveItem(i, 1)} disabled={i === v.items.length - 1} aria-label={`Move ${itemCfg.noun} ${i + 1} down`}><ArrowDown /></button>{' '}
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => set('items', v.items.filter((_, j) => j !== i))} aria-label={`Remove ${itemCfg.noun} ${i + 1}`}><Trash2 /></button>
                    </span>
                  </div>
                  <div className="form-row form-row--2">
                    {['value', 'title', 'subtitle'].filter((f) => itemCfg.fields[f]).map((f) => (
                      <div className="field" key={f}><label htmlFor={`it-${i}-${f}`}>{itemCfg.fields[f]}</label><input id={`it-${i}-${f}`} className="input" value={it[f] || ''} onChange={(e) => setItem(i, { [f]: e.target.value })} maxLength={f === 'value' ? 30 : 120} /></div>
                    ))}
                  </div>
                  {itemCfg.fields.text && <div className="field"><label htmlFor={`it-${i}-text`}>{itemCfg.fields.text}</label>{ta({ id: `it-${i}-text`, value: it.text || '', onChange: (e) => setItem(i, { text: e.target.value }), maxLength: 1200 })}</div>}
                  {itemCfg.fields.image && <ImageSlot label={itemCfg.fields.image} value={it.image} onChange={(m) => setItem(i, { image: m })} onPick={() => setPicker({ value: it.image ? [it.image._id] : [], onSelect: (ms) => setItem(i, { image: media(ms[0]) }) })} />}
                  {itemCfg.fields.link && (
                    <div className="form-row form-row--2">
                      <div className="field"><label htmlFor={`it-${i}-lt`}>Link text</label><input id={`it-${i}-lt`} className="input" value={it.link?.text || ''} onChange={(e) => setItem(i, { link: { ...it.link, text: e.target.value } })} maxLength={60} placeholder="Learn more" /></div>
                      <div className="field"><label htmlFor={`it-${i}-lu`}>Link URL</label><input id={`it-${i}-lu`} className="input" value={it.link?.url || ''} onChange={(e) => setItem(i, { link: { ...it.link, url: e.target.value } })} maxLength={500} placeholder="/get-involved or https://…" /></div>
                    </div>
                  )}
                </div>
              ))}
              {v.items.length < 24 && <button type="button" className="btn btn--outline btn--sm" onClick={() => set('items', [...v.items, emptyItem()])}><Plus aria-hidden="true" /> Add {itemCfg.noun.toLowerCase()}</button>}
            </fieldset>
          )}

          {HAS_BUTTONS.includes(v.layout) && (
            <fieldset className="pb-fieldset">
              <legend>Buttons ({v.buttons.length}/3)</legend>
              {v.buttons.map((b, i) => (
                <div key={i} className="form-row form-row--2" style={{ alignItems: 'end' }}>
                  <div className="field"><label htmlFor={`b-${i}-t`}>Button {i + 1} text</label><input id={`b-${i}-t`} className="input" value={b.text} onChange={(e) => set('buttons', v.buttons.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} maxLength={60} /></div>
                  <div className="field"><label htmlFor={`b-${i}-u`}>Button {i + 1} link</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input id={`b-${i}-u`} className="input" value={b.url} onChange={(e) => set('buttons', v.buttons.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} maxLength={500} placeholder="/get-involved or https://…" />
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => set('buttons', v.buttons.filter((_, j) => j !== i))} aria-label={`Remove button ${i + 1}`}><Trash2 /></button>
                    </div>
                  </div>
                </div>
              ))}
              {v.buttons.length < 3 && <button type="button" className="btn btn--outline btn--sm" onClick={() => set('buttons', [...v.buttons, { text: '', url: '' }])}><Plus aria-hidden="true" /> Add button</button>}
              <span className="hint">Links can be a page on this site (e.g. <code>/get-involved#donate</code>), an https:// address, mailto: or tel:.</span>
            </fieldset>
          )}

          <fieldset className="pb-fieldset">
            <legend>Appearance</legend>
            <div className="form-row form-row--2">
              <Colour id="s-bg" label="Background colour" value={v.backgroundColor} presets={BRAND_COLOURS} onChange={(val) => set('backgroundColor', val)} />
              <Colour id="s-fg" label="Text colour" value={v.textColor} presets={TEXT_COLOURS} onChange={(val) => set('textColor', val)} />
            </div>
            <ImageSlot label={v.layout === 'banner' ? 'Banner image' : 'Background image (optional, shown with a dark overlay)'} value={v.backgroundImage} onChange={(m) => set('backgroundImage', m)} onPick={() => setPicker({ value: v.backgroundImage ? [v.backgroundImage._id] : [], onSelect: (ms) => set('backgroundImage', media(ms[0])) })} />
            <span className="hint">“Automatic” text colour picks light text on dark backgrounds. Check the preview for readability.</span>
          </fieldset>
        </form>
      </Modal>
      {picker && <MediaPicker multiple={picker.multiple} value={picker.value} title={picker.title} onClose={() => setPicker(null)} onSelect={(ms) => { picker.onSelect(ms); setPicker(null); }} />}
    </>
  );
}
