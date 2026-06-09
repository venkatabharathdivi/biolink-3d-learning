import { useState } from "react";

const QUESTIONS = [
  { q: "Which organelle is known as the powerhouse of the cell?", opts: ["Nucleus", "Mitochondria", "Ribosome", "Golgi"], a: 1, exp: "Mitochondria produce ATP via cellular respiration — the cell's energy currency." },
  { q: "If a projectile is launched at 45°, what's special about its trajectory?", opts: ["Highest peak", "Maximum range (no air resistance)", "Longest flight time", "Slowest speed"], a: 1, exp: "45° maximizes range when launched and landing at the same height, since sin(2θ) peaks at θ=45°." },
  { q: "What does DNA stand for?", opts: ["Deoxyribonucleic Acid", "Dinitro Acid", "Dynamic Nucleic Atom", "Double Nuclear Acid"], a: 0, exp: "DNA = Deoxyribonucleic Acid, the molecule carrying genetic instructions." },
  { q: "Which data structure uses LIFO order?", opts: ["Queue", "Stack", "Tree", "Graph"], a: 1, exp: "A Stack is Last-In-First-Out — like a stack of plates." },
  { q: "What is the derivative of x²?", opts: ["x", "2x", "x²/2", "2"], a: 1, exp: "Using the power rule: d/dx(xⁿ) = n·xⁿ⁻¹, so d/dx(x²) = 2x." },
];

export function Quiz() {
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="rounded-2xl bg-card p-10 shadow-elevated text-center max-w-xl mx-auto">
        <div className="text-6xl mb-4">{score === QUESTIONS.length ? "🏆" : score >= 3 ? "🎉" : "📚"}</div>
        <h3 className="text-3xl font-bold mb-2">Quiz Complete!</h3>
        <p className="text-muted-foreground mb-6">You scored</p>
        <div className="text-6xl font-bold text-gradient mb-6">{score}/{QUESTIONS.length}</div>
        <button onClick={() => { setI(0); setScore(0); setDone(false); setChosen(null); }} className="px-6 py-3 rounded-lg gradient-hero text-primary-foreground font-medium shadow-glow">
          Try Again
        </button>
      </div>
    );
  }

  const q = QUESTIONS[i];
  const submit = () => {
    if (chosen === null) return;
    if (chosen === q.a) setScore(s => s + 1);
  };
  const next = () => {
    if (i + 1 >= QUESTIONS.length) setDone(true);
    else { setI(i + 1); setChosen(null); }
  };

  const answered = chosen !== null;
  const correct = answered && chosen === q.a;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4 text-sm">
        <span className="text-muted-foreground">Question {i + 1} of {QUESTIONS.length}</span>
        <span className="font-medium">Score: {score}</span>
      </div>
      <div className="h-2 bg-muted rounded-full mb-6 overflow-hidden">
        <div className="h-full gradient-hero transition-all" style={{ width: `${((i) / QUESTIONS.length) * 100}%` }} />
      </div>
      <div className="rounded-2xl bg-card p-8 shadow-elevated">
        <h3 className="text-xl font-semibold mb-6">{q.q}</h3>
        <div className="space-y-3">
          {q.opts.map((opt, idx) => {
            const isChosen = chosen === idx;
            const showCorrect = answered && idx === q.a;
            const showWrong = answered && isChosen && idx !== q.a;
            return (
              <button
                key={idx}
                disabled={answered}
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
        {answered && (
          <div className={`mt-5 p-4 rounded-xl ${correct ? "bg-success/10" : "bg-destructive/10"}`}>
            <p className={`font-semibold mb-1 ${correct ? "text-success" : "text-destructive"}`}>
              {correct ? "✓ Correct!" : "✗ Not quite"}
            </p>
            <p className="text-sm text-foreground/80">{q.exp}</p>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          {!answered ? (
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
