import { useEffect, useRef, useState } from "react";

export function PhysicsLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gravity, setGravity] = useState(9.8);
  const [angle, setAngle] = useState(45);
  const [velocity, setVelocity] = useState(30);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ range: 0, maxH: 0, time: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();

    const W = () => canvas.getBoundingClientRect().width;
    const H = () => canvas.getBoundingClientRect().height;

    const rad = (angle * Math.PI) / 180;
    const vx = velocity * Math.cos(rad);
    const vy = velocity * Math.sin(rad);
    const scale = 6;
    const groundY = H() - 40;

    let t = 0;
    const trail: { x: number; y: number }[] = [];
    let raf = 0;

    const totalTime = (2 * vy) / gravity;
    const range = (vx * 2 * vy) / gravity;
    const maxH = (vy * vy) / (2 * gravity);
    setStats({ range, maxH, time: totalTime });

    const draw = () => {
      ctx.clearRect(0, 0, W(), H());
      // ground
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, groundY, W(), 40);
      // grid
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < W(); i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, groundY); ctx.stroke();
      }
      for (let i = groundY; i > 0; i -= 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W(), i); ctx.stroke();
      }

      if (running) {
        t += 0.05;
        const x = 60 + vx * t * scale;
        const y = groundY - (vy * t - 0.5 * gravity * t * t) * scale;
        trail.push({ x, y });
        if (y > groundY || t > totalTime + 0.5) {
          setRunning(false);
          return;
        }
      }

      // trail
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      trail.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();

      // launcher
      ctx.save();
      ctx.translate(60, groundY);
      ctx.rotate(-rad);
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, -8, 40, 16);
      ctx.restore();

      // ball
      const last = trail[trail.length - 1] || { x: 60, y: groundY };
      ctx.beginPath();
      ctx.fillStyle = "#ef4444";
      ctx.arc(last.x, last.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#991b1b";
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => cancelAnimationFrame(raf);
  }, [gravity, angle, velocity, running]);

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-6">
      <div className="rounded-2xl bg-card shadow-elevated overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-[500px]" />
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl bg-card p-5 shadow-card space-y-4">
          <h3 className="font-bold">Projectile Motion</h3>
          <Slider label="Angle" value={angle} setValue={setAngle} min={10} max={85} unit="°" />
          <Slider label="Velocity" value={velocity} setValue={setVelocity} min={10} max={60} unit=" m/s" />
          <Slider label="Gravity" value={gravity} setValue={setGravity} min={1} max={25} unit=" m/s²" step={0.1} />
          <button
            onClick={() => setRunning(true)}
            className="w-full py-2.5 rounded-lg gradient-hero text-primary-foreground font-medium hover:opacity-90 transition shadow-glow"
          >
            Launch →
          </button>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-card space-y-2 text-sm">
          <p className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">Calculated</p>
          <Row label="Range" value={`${stats.range.toFixed(1)} m`} />
          <Row label="Max height" value={`${stats.maxH.toFixed(1)} m`} />
          <Row label="Flight time" value={`${stats.time.toFixed(2)} s`} />
        </div>
      </div>
    </div>
  );
}

function Slider({ label, value, setValue, min, max, unit, step = 1 }: { label: string; value: number; setValue: (v: number) => void; min: number; max: number; unit: string; step?: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-full accent-primary" />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-medium">{value}</span>
    </div>
  );
}
