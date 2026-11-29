export default function SectionHead({ eyebrow, title, children, center = false, as: H = 'h2', id }) {
  return (
    <div className={`section-head reveal ${center ? 'section-head--center' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <H id={id}>{title}</H>
      {children}
    </div>
  );
}
