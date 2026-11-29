import { useEffect } from 'react';
import { api } from '../../services/api.js';
import { useForm, rules } from '../../hooks/useForm.js';
import { TextInput, TextArea, SelectInput, RadioGroup, ConsentField, Honeypot } from './Fields.jsx';
import { ServerError, SubmitButton, SuccessPanel } from './FormStatus.jsx';
import OptionsGate from './OptionsGate.jsx';
import { contactPage, INDIAN_STATES } from '../../content/pages.js';

const initial = { fullName: '', mobile: '', email: '', city: '', state: '', enquiryType: '', subject: '', message: '', preferredContact: '', consent: false, website: '' };

const validate = (v) => ({
  fullName: rules.name(v.fullName),
  mobile: rules.phone(v.mobile),
  email: rules.email(v.email),
  city: rules.minLen('City / District', 2)(v.city),
  state: rules.minLen('State', 2)(v.state),
  enquiryType: rules.select('an enquiry type')(v.enquiryType),
  subject: rules.minLen('Subject', 3)(v.subject),
  message: rules.minLen('Message', 10)(v.message),
  preferredContact: rules.select('a preferred contact method')(v.preferredContact),
  consent: rules.consent(v.consent),
});

function Form({ options, presetType }) {
  const form = useForm({
    initial: { ...initial, enquiryType: options.enquiryTypes.includes(presetType) ? presetType : '' },
    validate,
    onSubmit: (values) => api.post('/enquiries', values),
  });

  useEffect(() => {
    if (presetType && options.enquiryTypes.includes(presetType)) form.setField('enquiryType', presetType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetType]);

  if (form.status === 'success') {
    return (
      <SuccessPanel
        title="Thank you for contacting us"
        message={form.result?.message}
        refId={form.result?.data?.enquiryId}
        onReset={form.reset}
        resetLabel="Send another enquiry"
      />
    );
  }

  const submitting = form.status === 'submitting';
  return (
    <form ref={form.formRef} className="form" onSubmit={form.handleSubmit} noValidate aria-label="Enquiry form">
      <ServerError error={form.serverError} />
      <TextInput form={form} name="fullName" label="Full Name" autoComplete="name" maxLength={100} />
      <div className="form-row form-row--2">
        <TextInput form={form} name="mobile" label="Mobile Number" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="e.g. +91 98765 43210" />
        <TextInput form={form} name="email" label="Email Address" type="email" autoComplete="email" maxLength={160} />
      </div>
      <div className="form-row form-row--2">
        <TextInput form={form} name="city" label="City / District" autoComplete="address-level2" maxLength={100} />
        <TextInput form={form} name="state" label="State" autoComplete="address-level1" list="state-list" maxLength={100} />
        <datalist id="state-list">{INDIAN_STATES.map((s) => <option key={s} value={s} />)}</datalist>
      </div>
      <SelectInput form={form} name="enquiryType" label="Enquiry Type" options={options.enquiryTypes} />
      <TextInput form={form} name="subject" label="Subject" maxLength={150} />
      <TextArea form={form} name="message" label="Message / Description of Enquiry" maxLength={3000} rows={6} />
      <RadioGroup form={form} name="preferredContact" label="Preferred Contact Method" options={options.contactMethods} />
      <ConsentField form={form} text={contactPage.consent} />
      <Honeypot form={form} />
      <SubmitButton submitting={submitting} label="Submit Enquiry" />
    </form>
  );
}

export default function EnquiryForm({ presetType }) {
  return <OptionsGate>{(options) => <Form options={options} presetType={presetType} />}</OptionsGate>;
}
