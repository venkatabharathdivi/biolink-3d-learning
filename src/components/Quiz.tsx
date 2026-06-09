import { useState } from "react";

const QUESTIONS = [
  { q: "Which organelle is known as the powerhouse of the cell?", opts: ["Nucleus", "Mitochondria", "Ribosome", "Golgi"], a: 1, exp: "Mitochondria produce ATP via cellular respiration — the cell's energy currency." },
  { q: "Which base pairs with Adenine (A) in DNA?", opts: ["Cytosine", "Guanine", "Thymine", "Uracil"], a: 2, exp: "A pairs with T in DNA (A pairs with U in RNA). G always pairs with C." },
  { q: "Where does photosynthesis primarily occur in plant cells?", opts: ["Mitochondria", "Nucleus", "Chloroplast", "Lysosome"], a: 2, exp: "Chloroplasts contain chlorophyll and the thylakoid stacks where light reactions occur." },
  { q: "What is the function of ribosomes?", opts: ["Energy production", "Protein synthesis", "Waste digestion", "DNA storage"], a: 1, exp: "Ribosomes translate mRNA into proteins by linking amino acids together." },
  { q: "The Golgi apparatus is best described as the cell's...", opts: ["Power plant", "Library", "Shipping & packaging center", "Recycling bin"], a: 2, exp: "The Golgi modifies, sorts, and packages proteins into vesicles for transport." },
  { q: "Which process produces glucose from CO₂ and water?", opts: ["Respiration", "Photosynthesis", "Fermentation", "Mitosis"], a: 1, exp: "Photosynthesis: 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂." },
  { q: "What does DNA stand for?", opts: ["Deoxyribonucleic Acid", "Dinitro Acid", "Dynamic Nucleic Atom", "Double Nuclear Acid"], a: 0, exp: "DNA = Deoxyribonucleic Acid, the molecule carrying genetic instructions." },
  { q: "Lysosomes are filled with what?", opts: ["DNA", "Digestive enzymes", "Chlorophyll", "Lipids"], a: 1, exp: "Lysosomes contain hydrolytic enzymes that break down waste, debris, and worn organelles." },
];

export function Quiz() {
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useState(false);

  if (done) {
    const pct = Math.round((score / QUESTIONS.length) * 100);
    return (
      <div className="rounded-2xl bg-card p-10 shadow-elevated text-center max-w-xl mx-auto">
        <div className="text-6xl mb-4">{score === QUESTIONS.length ? "🏆" : score >= QUESTIONS.length / 2 ? "🎉" : "📚"}</div>
        <h3 className="text-3xl font-bold mb-2">Quiz Complete!</h3>
        <p className="text-muted-foreground mb-6">You scored</p>
        <div className="text-6xl font-bold text-gradient mb-2">{score}/{QUESTIONS.length}</div>
        <div className="text-lg text-muted-foreground mb-6">{pct}%</div>
        <button onClick={() => { setI(0); setScore(0); setDone(false); setChosen(null); setSubmitted(false); }} className="px-6 py-3 rounded-lg gradient-hero text-primary-foreground font-medium shadow-glow">
          Try Again
        </button>
      </div>
    );
  }

  const q = QUESTIONS[i];

  const submit = () => {
    if (chosen === null || submitted) return;
    setSubmitted(true);
    if (chosen === q.a) {
      setScore(s => s + 1);
      setFlash(true);
      setTimeout(() => setFlash(false), 700);
    }
  };
  const next = () => {
    if (i + 1 >= QUESTIONS.length) setDone(true);
    else { setI(i + 1); setChosen(null); setSubmitted(false); }
  };

  const correct = submitted && chosen === q.a;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4 text-sm">
        <span className="text-muted-foreground">Question {i + 1} of {QUESTIONS.length}</span>
        <span className={`font-bold px-3 py-1 rounded-full transition-all ${flash ? "bg-success text-success-foreground scale-110" : "bg-muted"}`}>
          Score: {score}
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full mb-6 overflow-hidden">
        <div className="h-full gradient-hero transition-all" style={{ width: `${(i / QUESTIONS.length) * 100}%` }} />
      </div>
      <div className="rounded-2xl bg-card p-8 shadow-elevated">
        <h3 className="text-xl font-semibold mb-6">{q.q}</h3>
        <div className="space-y-3">
          {q.opts.map((opt, idx) => {
            const isChosen = chosen === idx;
            const showCorrect = submitted && idx === q.a;
            const showWrong = submitted && isChosen && idx !== q.a;
            return (
              <button
                key={idx}
                disabled={submitted}
                onClick={() => setChosen(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition ${
                  showCorrect ? "border-success bg-success/10" :
                  showWrong ? "border-destructive bg-destructive/10" :
                  isChosen ? "border-primary bg-primary/5" :
                  "border-border hover:border-primary/50"
                }`}
              >
                <span className="font-medium mr-3 text-muted-foreground">{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
        {submitted && (
          <div className={`mt-5 p-4 rounded-xl ${correct ? "bg-success/10" : "bg-destructive/10"}`}>
            <p className={`font-semibold mb-1 ${correct ? "text-success" : "text-destructive"}`}>
              {correct ? "✓ Correct! +1 point" : "✗ Not quite"}
            </p>
            <p className="text-sm text-foreground/80">{q.exp}</p>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          {!submitted ? (
            <button onClick={submit} disabled={chosen === null} className="px-6 py-2.5 rounded-lg gradient-hero text-primary-foreground font-medium disabled:opacity-40 disabled:cursor-not-allowed shadow-glow">
              Submit
            </button>
          ) : (
            <button onClick={next} className="px-6 py-2.5 rounded-lg gradient-hero text-primary-foreground font-medium shadow-glow">
              {i + 1 >= QUESTIONS.length ? "See Results" : "Next →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
