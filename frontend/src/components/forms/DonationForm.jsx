import { Info } from 'lucide-react';
import { api } from '../../services/api.js';
import { useForm, rules } from '../../hooks/useForm.js';
import { TextInput, TextArea, SelectInput, RadioGroup, ConsentField, Honeypot } from './Fields.jsx';
import { ServerError, SubmitButton, SuccessPanel } from './FormStatus.jsx';
import OptionsGate from './OptionsGate.jsx';

const initial = { donorName: '', organisation: '', email: '', phone: '', contributionInterest: '', programmePreference: '', preferredContact: 'Email', message: '', consent: false, website: '' };

const validate = (v) => ({
  donorName: rules.name(v.donorName),
  email: rules.email(v.email),
  phone: rules.phone(v.phone),
  contributionInterest: rules.select('your contribution interest')(v.contributionInterest),
  programmePreference: rules.select('a programme preference')(v.programmePreference),
  consent: rules.consent(v.consent),
});

const CONSENT =
  'By submitting this form, you agree that Shuleen Welfare Foundation may use the information provided to respond to your enquiry about supporting its programmes, in accordance with its privacy policy.';

function Form({ options }) {
  const form = useForm({ initial, validate, onSubmit: (values) => api.post('/donations', values) });

  if (form.status === 'success') {
    return <SuccessPanel title="Thank you for your support" message={form.result?.message} refId={form.result?.data?.donationId} onReset={form.reset} resetLabel="Send another enquiry" />;
  }
  return (
    <form ref={form.formRef} className="form" onSubmit={form.handleSubmit} noValidate aria-label="Donation and sponsorship enquiry form">
      <div className="notice notice--info">
        <Info aria-hidden="true" />
        <p>
          This is an enquiry form only — <strong>no payment is collected on this website.</strong> Our team will contact you with
          official contribution details, subject to the Foundation&apos;s applicable legal and financial requirements.
        </p>
      </div>
      <ServerError error={form.serverError} />
      <div className="form-row form-row--2">
        <TextInput form={form} name="donorName" label="Your Name" autoComplete="name" maxLength={100} />
        <TextInput form={form} name="organisation" label="Organisation" required={false} autoComplete="organization" maxLength={150} />
      </div>
      <div className="form-row form-row--2">
        <TextInput form={form} name="email" label="Email Address" type="email" autoComplete="email" maxLength={160} />
        <TextInput form={form} name="phone" label="Phone Number" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} />
      </div>
      <div className="form-row form-row--2">
        <SelectInput form={form} name="contributionInterest" label="Contribution Interest" options={options.contributionInterests} />
        <SelectInput form={form} name="programmePreference" label="Programme Preference" options={options.programmePreferences} />
      </div>
      <RadioGroup form={form} name="preferredContact" label="Preferred Contact Method" options={options.contactMethods} />
      <TextArea form={form} name="message" label="Message" required={false} maxLength={2000} rows={4} />
      <ConsentField form={form} text={CONSENT} />
      <Honeypot form={form} />
      <SubmitButton submitting={form.status === 'submitting'} label="Submit Support Enquiry" />
    </form>
  );
}

export default function DonationForm() {
  return <OptionsGate>{(options) => <Form options={options} />}</OptionsGate>;
}
