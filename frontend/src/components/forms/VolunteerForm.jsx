import { api } from '../../services/api.js';
import { useForm, rules } from '../../hooks/useForm.js';
import { TextInput, TextArea, SelectInput, CheckboxGroup, ConsentField, Honeypot } from './Fields.jsx';
import { ServerError, SubmitButton, SuccessPanel } from './FormStatus.jsx';
import OptionsGate from './OptionsGate.jsx';

const initial = { fullName: '', mobile: '', email: '', location: '', areasOfInterest: [], skills: '', availability: '', message: '', consent: false, website: '' };

const validate = (v) => ({
  fullName: rules.name(v.fullName),
  mobile: rules.phone(v.mobile),
  email: rules.email(v.email),
  location: rules.minLen('Location', 2)(v.location),
  areasOfInterest: v.areasOfInterest.length ? undefined : 'Please choose at least one area of interest.',
  availability: rules.select('your availability')(v.availability),
  consent: rules.consent(v.consent),
});

const CONSENT =
  'By submitting this form, you agree that Shuleen Welfare Foundation may use the information provided to contact you about volunteering opportunities, in accordance with its privacy policy.';

function Form({ options }) {
  const form = useForm({ initial, validate, onSubmit: (values) => api.post('/volunteers', values) });

  if (form.status === 'success') {
    return <SuccessPanel title="Thank you for volunteering" message={form.result?.message} refId={form.result?.data?.volunteerId} onReset={form.reset} resetLabel="Register another volunteer" />;
  }
  return (
    <form ref={form.formRef} className="form" onSubmit={form.handleSubmit} noValidate aria-label="Volunteer registration form">
      <ServerError error={form.serverError} />
      <TextInput form={form} name="fullName" label="Full Name" autoComplete="name" maxLength={100} />
      <div className="form-row form-row--2">
        <TextInput form={form} name="mobile" label="Contact Number" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} />
        <TextInput form={form} name="email" label="Email Address" type="email" autoComplete="email" maxLength={160} />
      </div>
      <div className="form-row form-row--2">
        <TextInput form={form} name="location" label="Location (City, State)" autoComplete="address-level2" maxLength={150} />
        <SelectInput form={form} name="availability" label="Availability" options={options.volunteerAvailability} />
      </div>
      <CheckboxGroup form={form} name="areasOfInterest" label="Areas of Interest" options={options.volunteerInterests} />
      <TextInput form={form} name="skills" label="Skills" required={false} maxLength={500} hint="For example: nursing, counselling, teaching, event coordination, languages spoken." />
      <TextArea form={form} name="message" label="Message" required={false} maxLength={2000} rows={4} />
      <ConsentField form={form} text={CONSENT} />
      <Honeypot form={form} />
      <SubmitButton submitting={form.status === 'submitting'} label="Register as a Volunteer" />
    </form>
  );
}

export default function VolunteerForm() {
  return <OptionsGate>{(options) => <Form options={options} />}</OptionsGate>;
}
