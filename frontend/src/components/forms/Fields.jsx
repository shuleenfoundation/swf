import { CircleAlert } from 'lucide-react';

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p className="field-error" id={id}>
      <CircleAlert aria-hidden="true" /> {message}
    </p>
  );
}

export function Field({ label, name, error, required, hint, children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={`f-${name}`}>
        {label}
        {required && <span className="req" aria-hidden="true">*</span>}
        {!required && <span className="hint"> (optional)</span>}
      </label>
      {hint && <span className="hint" id={`f-${name}-hint`}>{hint}</span>}
      {children}
      <FieldError id={`f-${name}-error`} message={error} />
    </div>
  );
}

export function TextInput({ form, name, label, required = true, type = 'text', hint, ...rest }) {
  return (
    <Field label={label} name={name} error={form.errors[name]} required={required} hint={hint}>
      <input className="input" type={type} required={required} {...form.bind(name)} {...rest} />
    </Field>
  );
}

export function TextArea({ form, name, label, required = true, hint, maxLength, ...rest }) {
  const len = (form.values[name] || '').length;
  return (
    <Field label={label} name={name} error={form.errors[name]} required={required} hint={hint}>
      <textarea className="textarea" required={required} maxLength={maxLength} {...form.bind(name)} {...rest} />
      {maxLength && <span className="hint" aria-live="polite">{len} / {maxLength}</span>}
    </Field>
  );
}

export function SelectInput({ form, name, label, options, required = true, placeholder = 'Please select' }) {
  return (
    <Field label={label} name={name} error={form.errors[name]} required={required}>
      <select className="select" required={required} {...form.bind(name)}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field>
  );
}

export function RadioGroup({ form, name, label, options, required = true }) {
  const error = form.errors[name];
  return (
    <fieldset className={`field ${error ? 'field--error' : ''}`} aria-describedby={error ? `f-${name}-error` : undefined}>
      <legend>{label}{required && <span className="req" aria-hidden="true">*</span>}</legend>
      <div className="choice-group">
        {options.map((o, i) => (
          <label key={o} className="choice">
            <input
              type="radio"
              name={name}
              value={o}
              checked={form.values[name] === o}
              onChange={() => form.setField(name, o)}
              {...(i === 0 ? { id: `f-${name}` } : {})}
            />
            {o}
          </label>
        ))}
      </div>
      <FieldError id={`f-${name}-error`} message={error} />
    </fieldset>
  );
}

export function CheckboxGroup({ form, name, label, options, required = true }) {
  const error = form.errors[name];
  const selected = form.values[name] || [];
  const toggle = (o) => form.setField(name, selected.includes(o) ? selected.filter((x) => x !== o) : [...selected, o]);
  return (
    <fieldset className={`field ${error ? 'field--error' : ''}`} aria-describedby={error ? `f-${name}-error` : undefined}>
      <legend>{label}{required && <span className="req" aria-hidden="true">*</span>}</legend>
      <div className="choice-group choice-group--stack">
        {options.map((o, i) => (
          <label key={o} className="choice">
            <input type="checkbox" name={name} value={o} checked={selected.includes(o)} onChange={() => toggle(o)} {...(i === 0 ? { id: `f-${name}` } : {})} />
            {o}
          </label>
        ))}
      </div>
      <FieldError id={`f-${name}-error`} message={error} />
    </fieldset>
  );
}

export function ConsentField({ form, text }) {
  const error = form.errors.consent;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          id="f-consent"
          checked={form.values.consent === true}
          onChange={(e) => form.setField('consent', e.target.checked)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'f-consent-error' : undefined}
        />
        <span>{text}</span>
      </label>
      <FieldError id="f-consent-error" message={error} />
    </div>
  );
}

/** Hidden anti-spam field. Real users never see or fill it. */
export function Honeypot({ form }) {
  return (
    <div className="hp-field" aria-hidden="true">
      <label htmlFor="f-website">Leave this field empty</label>
      <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={form.values.website || ''} onChange={(e) => form.setField('website', e.target.value)} />
    </div>
  );
}
