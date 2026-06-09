import { useState } from "react";

type Item = { id: number; value: number };

export function DataStructures() {
  const [type, setType] = useState<"stack" | "queue">("stack");
  const [items, setItems] = useState<Item[]>([{ id: 1, value: 12 }, { id: 2, value: 34 }, { id: 3, value: 7 }]);
  const [input, setInput] = useState("");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>(["Initialized with 3 items"]);

  const push = () => {
    const v = parseInt(input) || Math.floor(Math.random() * 99);
    const newItem = { id: Date.now(), value: v };
    setItems(i => [...i, newItem]);
    setLog(l => [`PUSH ${v}`, ...l].slice(0, 6));
    setInput("");
  };
  const pop = () => {
    if (!items.length) return;
    if (type === "stack") {
      const top = items[items.length - 1];
      setItems(i => i.slice(0, -1));
      setLog(l => [`POP ${top.value} (LIFO)`, ...l].slice(0, 6));
    } else {
      const front = items[0];
      setItems(i => i.slice(1));
      setLog(l => [`DEQUEUE ${front.value} (FIFO)`, ...l].slice(0, 6));
    }
  };

  const onDragStart = (id: number) => setDraggedId(id);
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDrop = (targetId: number) => {
    if (draggedId === null || draggedId === targetId) return;
    const fromIdx = items.findIndex(i => i.id === draggedId);
    const toIdx = items.findIndex(i => i.id === targetId);
    const next = [...items];
    const [m] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, m);
    setItems(next);
    setLog(l => [`REORDER ${m.value}`, ...l].slice(0, 6));
    setDraggedId(null);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-6">
      <div className="rounded-2xl bg-card p-6 shadow-elevated min-h-[500px]">
        <div className="flex gap-2 mb-6">
          {(["stack", "queue"] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${type === t ? "gradient-hero text-primary-foreground shadow-glow" : "bg-muted hover:bg-accent"}`}>
              {t === "stack" ? "Stack (LIFO)" : "Queue (FIFO)"}
            </button>
          ))}
        </div>

        <div className="text-xs text-muted-foreground mb-3">
          {type === "stack" ? "↑ Top of stack — push/pop from here" : "← Front (dequeue) ··· Back (enqueue) →"}
        </div>

        <div className={`flex gap-3 ${type === "stack" ? "flex-col-reverse items-center" : "flex-row flex-wrap"}`}>
          {items.length === 0 && <p className="text-muted-foreground italic">Empty</p>}
          {items.map((it, idx) => (
            <div
              key={it.id}
              draggable
              onDragStart={() => onDragStart(it.id)}
              onDragOver={onDragOver}
              onDrop={() => onDrop(it.id)}
              className={`cursor-grab active:cursor-grabbing select-none rounded-xl px-6 py-4 font-mono font-bold text-lg shadow-card transition hover:scale-105
                ${idx === (type === "stack" ? items.length - 1 : 0) ? "gradient-hero text-primary-foreground" : "bg-accent text-accent-foreground"}`}
              style={{ minWidth: type === "stack" ? "180px" : "auto", textAlign: "center" }}
            >
              {it.value}
              <div className="text-[10px] font-normal opacity-70 mt-1">
                {type === "stack" && idx === items.length - 1 ? "TOP" : type === "queue" && idx === 0 ? "FRONT" : ""}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-6">💡 Drag items to reorder them</p>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl bg-card p-5 shadow-card space-y-3">
          <h3 className="font-bold">Operations</h3>
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} type="number" placeholder="Value"
              className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" />
            <button onClick={push} className="px-4 py-2 rounded-lg gradient-hero text-primary-foreground text-sm font-medium">
              {type === "stack" ? "Push" : "Enqueue"}
            </button>
          </div>
          <button onClick={pop} className="w-full px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90">
            {type === "stack" ? "Pop (remove top)" : "Dequeue (remove front)"}
          </button>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Log</p>
          <div className="space-y-1 text-xs font-mono">
            {log.map((l, i) => <div key={i} className="text-foreground/70">› {l}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
