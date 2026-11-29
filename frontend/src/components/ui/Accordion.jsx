import { ChevronDown } from 'lucide-react';

export default function Accordion({ items }) {
  return (
    <div className="accordion">
      {items.map((item, i) => (
        <details key={item._id || i}>
          <summary>
            <span>{item.question}</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className="answer"><p>{item.answer}</p></div>
        </details>
      ))}
    </div>
  );
}
