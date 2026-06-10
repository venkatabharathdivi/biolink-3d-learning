import { useState } from "react";
import { CellExplorer } from "../components/CellExplorer";
import { DNAHelix } from "../components/DNAHelix";
import { Photosynthesis } from "../components/Photosynthesis";
import { Quiz } from "../components/Quiz";

type ModuleId = "home" | "cell" | "dna" | "photo" | "quiz";

const MODULES = [
  {
    id: "cell" as const,
    title: "3D Cell Explorer",
    icon: "🔬",
    desc: "Rotate a live animal cell. Click mitochondria, nucleus, golgi, chloroplast and more to study each organelle.",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: "dna" as const,
    title: "DNA Double Helix",
    icon: "🧬",
    desc: "Edit a nucleotide sequence and watch the complementary 3D helix rebuild in real time.",
    color: "from-fuchsia-500 to-violet-600",
  },
  {
    id: "photo" as const,
    title: "Photosynthesis Lab",
    icon: "🌿",
    desc: "Adjust light, CO₂ and water — see the limiting factor change O₂ and glucose output.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "quiz" as const,
    title: "Biology Quiz",
    icon: "🎯",
    desc: "Test what you've learned with instant feedback and explanations for every answer.",
    color: "from-orange-500 to-rose-600",
  },
];

export default function Home() {
  const [view, setView] = useState<ModuleId>("home");

  const current = MODULES.find((m) => m.id === view);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setView("home")}
            className="flex items-center gap-2"
          >
            <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center text-primary-foreground font-bold shadow-glow">
              🧬
            </div>

            <span className="font-bold text-lg">BioLab</span>
          </button>

          <nav className="hidden md:flex gap-1 text-sm">
            {MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => setView(m.id)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  view === m.id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {m.title.split(" ")[0]}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {view === "home" && (
          <>
            {/* Hero Section */}
            <section className="relative text-center py-16 mb-8 rounded-3xl overflow-hidden gradient-card shadow-card">
              <div className="absolute inset-0 gradient-glow pointer-events-none" />

              <div className="relative">
                <div className="inline-block px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-semibold mb-4">
                  BIOLOGY · 3D · INTERACTIVE
                </div>

                <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
                  See biology{" "}
                  <span className="text-gradient">
                    come alive
                  </span>.
                </h1>

                <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                  An interactive biology lab in your browser. Explore real 3D
                  models of organelles, edit a DNA helix, simulate
                  photosynthesis, and test yourself with a biology quiz.
                </p>

                <button
                  onClick={() => setView("cell")}
                  className="px-7 py-3 rounded-xl gradient-hero text-primary-foreground font-medium shadow-glow hover:scale-105 transition"
                >
                  Open the Cell →
                </button>
              </div>
            </section>

            {/* Modules */}
            <section>
              <h2 className="text-2xl font-bold mb-1">
                Learning Modules
              </h2>

              <p className="text-muted-foreground mb-6">
                Four hands-on biology experiences.
              </p>

              <div className="grid md:grid-cols-2 gap-5">
                {MODULES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setView(m.id)}
                    className="group text-left rounded-2xl bg-card p-6 shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all border border-border"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-3xl mb-4 shadow-glow`}
                    >
                      {m.icon}
                    </div>

                    <h3 className="font-bold text-lg mb-1">
                      {m.title}
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      {m.desc}
                    </p>

                    <div className="mt-4 text-sm font-medium text-primary group-hover:translate-x-1 transition">
                      Open →
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {view !== "home" && current && (
          <div>
            <button
              onClick={() => setView("home")}
              className="text-sm text-muted-foreground hover:text-foreground mb-4"
            >
              ← All modules
            </button>

            <h1 className="text-3xl font-bold mb-1">
              {current.title}
            </h1>

            <p className="text-muted-foreground mb-6">
              {current.desc}
            </p>

            {view === "cell" && <CellExplorer />}
            {view === "dna" && <DNAHelix />}
            {view === "photo" && <Photosynthesis />}
            {view === "quiz" && <Quiz />}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6 text-center text-xs text-muted-foreground">
        BioLab · Built with Three.js + React · Interactive biology for visual learners
      </footer>
    </div>
  );
}