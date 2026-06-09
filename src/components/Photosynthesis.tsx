import { useEffect, useRef, useState } from "react";

export function Photosynthesis() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [light, setLight] = useState(70);
  const [co2, setCo2] = useState(60);
  const [water, setWater] = useState(80);
  const stateRef = useRef({ light, co2, water });
  stateRef.current = { light, co2, water };

  // Rate is limited by the lowest input (Liebig's law of the minimum)
  const rate = Math.min(light, co2, water);
  const oxygenPerSec = (rate / 10).toFixed(1);
  const glucosePerSec = (rate / 60).toFixed(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    type P = { x: number; y: number; vx: number; vy: number; type: "light" | "co2" | "h2o" | "o2" | "glu"; life: number };
    let particles: P[] = [];
    let frame = 0;
    let raf = 0;

    const draw = () => {
      frame++;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      ctx.clearRect(0, 0, W, H);

      // background gradient sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0c4a6e");
      grad.addColorStop(1, "#064e3b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // sun
      const sun = { x: W - 70, y: 60, r: 30 + (stateRef.current.light / 100) * 15 };
      const sunGrad = ctx.createRadialGradient(sun.x, sun.y, 5, sun.x, sun.y, sun.r * 2);
      sunGrad.addColorStop(0, `rgba(253, 224, 71, ${stateRef.current.light / 100})`);
      sunGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(sun.x - sun.r * 2, sun.y - sun.r * 2, sun.r * 4, sun.r * 4);
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2); ctx.fill();

      // leaf (chloroplast)
      const cx = W / 2, cy = H / 2 + 20;
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 120, 70, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#166534";
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(cx + i * 35, cy, 12, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // spawn particles based on inputs
      if (frame % Math.max(2, Math.floor(20 - stateRef.current.light / 6)) === 0) {
        particles.push({ x: sun.x, y: sun.y, vx: (cx - sun.x) / 100, vy: (cy - sun.y) / 100, type: "light", life: 100 });
      }
      if (frame % Math.max(2, Math.floor(20 - stateRef.current.co2 / 6)) === 0) {
        const fromLeft = Math.random() < 0.5;
        particles.push({ x: fromLeft ? 0 : W, y: Math.random() * H, vx: fromLeft ? 1.5 : -1.5, vy: 0, type: "co2", life: 200 });
      }
      if (frame % Math.max(2, Math.floor(20 - stateRef.current.water / 6)) === 0) {
        particles.push({ x: cx + (Math.random() - 0.5) * 40, y: H - 10, vx: 0, vy: -1.2, type: "h2o", life: 200 });
      }

      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.life--;
        // particles entering leaf get converted
        const dx = p.x - cx, dy = p.y - cy;
        if ((p.type === "light" || p.type === "co2" || p.type === "h2o") && Math.abs(dx) < 110 && Math.abs(dy) < 60) {
          if (Math.random() < 0.08) {
            p.type = Math.random() < 0.85 ? "o2" : "glu";
            p.vx = (Math.random() - 0.5) * 2;
            p.vy = -2;
            p.life = 120;
          }
        }
        const colors = { light: "#facc15", co2: "#94a3b8", h2o: "#60a5fa", o2: "#22d3ee", glu: "#fb923c" };
        const labels = { light: "☀", co2: "CO₂", h2o: "H₂O", o2: "O₂", glu: "C₆H₁₂O₆" };
        ctx.fillStyle = colors[p.type];
        ctx.font = `${p.type === "glu" ? 10 : 12}px ui-sans-serif`;
        ctx.fillText(labels[p.type], p.x, p.y);
      });
      particles = particles.filter(p => p.life > 0 && p.x > -20 && p.x < W + 60 && p.y > -20 && p.y < H + 20);

      // equation overlay
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = "bold 13px ui-sans-serif";
      ctx.fillText("6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂", 12, H - 14);

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  const Slider = ({ label, value, onChange, color }: { label: string; value: number; onChange: (n: number) => void; color: string }) => (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium">{label}</span>
        <span className="font-mono" style={{ color }}>{value}%</span>
      </div>
      <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-emerald-500" />
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 h-[600px]">
      <div className="rounded-2xl overflow-hidden shadow-elevated">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl bg-card p-5 shadow-card space-y-4">
          <h3 className="font-bold text-lg">Inputs</h3>
          <Slider label="☀ Sunlight" value={light} onChange={setLight} color="#facc15" />
          <Slider label="CO₂ in air" value={co2} onChange={setCo2} color="#94a3b8" />
          <Slider label="H₂O from roots" value={water} onChange={setWater} color="#60a5fa" />
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Output rate</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span>O₂ released</span><span className="font-mono text-cyan-500">{oxygenPerSec}/s</span></div>
            <div className="flex justify-between"><span>Glucose produced</span><span className="font-mono text-orange-500">{glucosePerSec}/s</span></div>
            <div className="flex justify-between border-t pt-1.5 mt-1.5"><span>Limiting factor</span>
              <span className="font-medium">{rate === light ? "Light" : rate === co2 ? "CO₂" : "Water"}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            Photosynthesis rate is capped by whichever input is in shortest supply — <em>Liebig's law of the minimum</em>.
          </p>
        </div>
      </div>
    </div>
  );
}
