import { FieldError } from '../../components/forms/Fields.jsx';

/** Compact labelled input for admin forms; `errors` is a field->message map. */
export function AField({ label, name, errors = {}, hint, children }) {
  return (
    <div className={`field ${errors[name] ? 'field--error' : ''}`}>
      <label htmlFor={`a-${name}`}>{label}</label>
      {hint && <span className="hint">{hint}</span>}
      {children}
      <FieldError id={`a-${name}-error`} message={errors[name]} />
    </div>
  );
}

export const aProps = (name, value, onChange, errors = {}) => ({
  id: `a-${name}`,
  name,
  value: value ?? '',
  onChange: (e) => onChange(name, e.target.value),
  'aria-invalid': errors[name] ? 'true' : undefined,
  'aria-describedby': errors[name] ? `a-${name}-error` : undefined,
});
