import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CellExplorer } from "@/components/CellExplorer";
import { PhysicsLab } from "@/components/PhysicsLab";
import { Quiz } from "@/components/Quiz";
import { DataStructures } from "@/components/DataStructures";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LearnLab — Interactive AI Learning" },
      { name: "description", content: "Visual, practical, AI-powered learning with 3D models, simulations, and interactive quizzes." },
    ],
  }),
  component: Index,
});

type ModuleId = "home" | "cell" | "physics" | "data" | "quiz";

const MODULES = [
  { id: "cell" as const, title: "3D Cell Explorer", subject: "Biology", icon: "🧬", desc: "Rotate and explore a live 3D animal cell. Click organelles to learn their function.", color: "from-blue-500 to-indigo-600" },
  { id: "physics" as const, title: "Physics Simulation Lab", subject: "Physics", icon: "🚀", desc: "Simulate projectile motion in real time. Adjust gravity, angle, and velocity.", color: "from-orange-500 to-red-600" },
  { id: "data" as const, title: "Data Structures Visualizer", subject: "Computer Science", icon: "📊", desc: "Drag-and-drop interactive stacks and queues. See LIFO vs FIFO in action.", color: "from-emerald-500 to-teal-600" },
  { id: "quiz" as const, title: "Knowledge Quiz", subject: "Mixed", icon: "🎯", desc: "Test your understanding with instant feedback and AI explanations.", color: "from-violet-500 to-fuchsia-600" },
];

function Index() {
  const [view, setView] = useState<ModuleId>("home");
  const completed = view !== "home" ? 1 : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => setView("home")} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center text-primary-foreground font-bold shadow-glow">L</div>
            <span className="font-bold text-lg">LearnLab</span>
          </button>
          <nav className="hidden md:flex gap-1 text-sm">
            {MODULES.map(m => (
              <button key={m.id} onClick={() => setView(m.id)}
                className={`px-3 py-1.5 rounded-lg transition ${view === m.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                {m.title.split(" ")[0]}
              </button>
            ))}
          </nav>
        </div>
        <div className="h-1 bg-muted">
          <div className="h-full gradient-hero transition-all" style={{ width: view === "home" ? "0%" : "100%" }} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {view === "home" && (
          <>
            <section className="relative text-center py-16 mb-8 rounded-3xl overflow-hidden gradient-card shadow-card">
              <div className="absolute inset-0 gradient-glow pointer-events-none" />
              <div className="relative">
                <div className="inline-block px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-semibold mb-4">
                  EDUCATION · 3D · QUIZ
                </div>
                <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
                  Learn <span className="text-gradient">visually</span>,<br/>understand <span className="text-gradient">deeply</span>.
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                  An AI-powered interactive learning app. Explore 3D models, run simulations, and test yourself with instant feedback across Biology, Physics, and Computer Science.
                </p>
                <button onClick={() => setView("cell")}
                  className="px-7 py-3 rounded-xl gradient-hero text-primary-foreground font-medium shadow-glow hover:scale-105 transition">
                  Start Learning →
                </button>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-1">Learning Modules</h2>
              <p className="text-muted-foreground mb-6">Pick a module to dive in.</p>
              <div className="grid md:grid-cols-2 gap-5">
                {MODULES.map(m => (
                  <button key={m.id} onClick={() => setView(m.id)}
                    className="group text-left rounded-2xl bg-card p-6 shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all border border-border">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-3xl mb-4 shadow-glow`}>
                      {m.icon}
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{m.subject}</div>
                    <h3 className="font-bold text-lg mb-1">{m.title}</h3>
                    <p className="text-sm text-muted-foreground">{m.desc}</p>
                    <div className="mt-4 text-sm font-medium text-primary group-hover:translate-x-1 transition">Open →</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-12 rounded-2xl bg-card p-6 shadow-card">
              <h3 className="font-bold mb-3">How it works</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                {[
                  { n: "01", t: "Explore visually", d: "Real 3D rendering via WebGL/Three.js and interactive 2D canvas simulations." },
                  { n: "02", t: "Practice actively", d: "Drag, drop, launch, click — every concept has a hands-on interaction." },
                  { n: "03", t: "Test & learn", d: "Instant quiz feedback with concept explanations after each answer." },
                ].map(s => (
                  <div key={s.n} className="p-4 rounded-xl bg-muted/50">
                    <div className="text-xs font-mono text-primary font-bold mb-1">{s.n}</div>
                    <div className="font-semibold mb-1">{s.t}</div>
                    <div className="text-muted-foreground">{s.d}</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {view !== "home" && (
          <div>
            <button onClick={() => setView("home")} className="text-sm text-muted-foreground hover:text-foreground mb-4">← All modules</button>
            <h1 className="text-3xl font-bold mb-1">{MODULES.find(m => m.id === view)?.title}</h1>
            <p className="text-muted-foreground mb-6">{MODULES.find(m => m.id === view)?.desc}</p>
            {view === "cell" && <CellExplorer />}
            {view === "physics" && <PhysicsLab />}
            {view === "data" && <DataStructures />}
            {view === "quiz" && <Quiz />}
          </div>
        )}
      </main>

      <footer className="border-t border-border mt-12 py-6 text-center text-xs text-muted-foreground">
        Built with Three.js, Canvas, and React · Powered by interactive learning
      </footer>
    </div>
  );
}
