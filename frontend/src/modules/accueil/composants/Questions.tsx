// Questions fréquentes de la page d'accueil (accordéon).
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

type Props = { questions: { question: string; reponse: string }[] };

export default function Questions({ questions }: Props) {
  const [ouverte, setOuverte] = useState<number | null>(0);
  return (
    <div className="accordion">
      {questions.map(({ question, reponse }, i) => (
        <div key={i} className={`acc-item${ouverte === i ? ' open' : ''}`}>
          <h3>
            <button
              className="acc-btn"
              type="button"
              id={`question-${i}`}
              aria-expanded={ouverte === i}
              aria-controls={`reponse-${i}`}
              onClick={() => setOuverte(ouverte === i ? null : i)}
            >
              {question} <ChevronDown size={18} aria-hidden="true" />
            </button>
          </h3>
          <div className="acc-panel" id={`reponse-${i}`} role="region" aria-labelledby={`question-${i}`}>{reponse}</div>
        </div>
      ))}
    </div>
  );
}
