import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import MediaPicker from './MediaPicker.jsx';
import { FieldError } from '../../components/forms/Fields.jsx';

/**
 * One image for a record, chosen from (or uploaded to) the Media Library, with a live preview before saving.
 * `value` is { id, url, alt } or null; `fallbackUrl` is shown when no image is chosen (e.g. a photo shipped with the site).
 */
export default function ImageField({ label = 'Image', value, onChange, error, required = false, ratio = '4 / 3', fallbackUrl, fallbackNote, pickerTitle }) {
  const [picking, setPicking] = useState(false);
  const preview = value?.url || fallbackUrl;
  return (
    <fieldset className={`field image-field-set ${error ? 'field--error' : ''}`} aria-describedby={error ? 'image-error' : undefined}>
      <legend>{label}{required && <span aria-hidden="true"> *</span>}</legend>
      <div className="image-field">
        <div className="media-thumb image-field__preview" style={{ aspectRatio: ratio }}>
          {preview ? <img src={preview} alt={value?.alt || 'Current image'} referrerPolicy="no-referrer" /> : <span className="media-thumb__bad">No image chosen</span>}
        </div>
        <div className="image-field__actions">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setPicking(true)}>
            <ImagePlus aria-hidden="true" /> {value ? 'Change image' : 'Choose or upload image'}
          </button>
          {value && <button type="button" className="btn btn--outline btn--sm" onClick={() => onChange(null)}><X aria-hidden="true" /> Remove</button>}
          <p className="hint">{!value && fallbackUrl && fallbackNote ? fallbackNote : 'JPG, PNG or WebP up to 5 MB. Uploaded images are saved to the Media Library.'}</p>
        </div>
      </div>
      <FieldError id="image-error" message={error} />
      {picking && (
        <MediaPicker
          title={pickerTitle}
          value={value ? [value.id] : []}
          onClose={() => setPicking(false)}
          onSelect={([m]) => { if (m) onChange({ id: m._id, url: m.url, alt: m.alt }); setPicking(false); }}
        />
      )}
    </fieldset>
  );
}
