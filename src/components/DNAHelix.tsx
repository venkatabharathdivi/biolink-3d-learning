import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const BASE_PAIRS: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const COLORS: Record<string, number> = { A: 0xef4444, T: 0x3b82f6, G: 0x10b981, C: 0xf59e0b };

export function DNAHelix() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [sequence, setSequence] = useState("ATGCGTACGTAGCTAGCATCGTAGC");
  const [spin, setSpin] = useState(true);
  const spinRef = useRef(spin);
  spinRef.current = spin;
  const seqRef = useRef(sequence);
  seqRef.current = sequence;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const w = mount.clientWidth, h = mount.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.1);
    dl.position.set(5, 5, 5);
    scene.add(dl);

    const helix = new THREE.Group();
    scene.add(helix);

    const build = (seq: string) => {
      while (helix.children.length) helix.remove(helix.children[0]);
      const radius = 1.6;
      const step = 0.55;
      const turn = Math.PI / 5;
      seq.toUpperCase().split("").forEach((base, i) => {
        if (!BASE_PAIRS[base]) return;
        const pair = BASE_PAIRS[base];
        const angle = i * turn;
        const y = i * step - (seq.length * step) / 2;

        const ax = Math.cos(angle) * radius;
        const az = Math.sin(angle) * radius;
        const bx = Math.cos(angle + Math.PI) * radius;
        const bz = Math.sin(angle + Math.PI) * radius;

        // backbones (phosphate sugars)
        const sa = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 16, 16),
          new THREE.MeshPhongMaterial({ color: 0xa3a3a3, shininess: 80 })
        );
        sa.position.set(ax, y, az);
        const sb = sa.clone();
        sb.position.set(bx, y, bz);
        helix.add(sa, sb);

        // bases
        const ba = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.18, 0.32),
          new THREE.MeshPhongMaterial({ color: COLORS[base], emissive: COLORS[base], emissiveIntensity: 0.25 })
        );
        ba.position.set(ax * 0.55, y, az * 0.55);
        ba.lookAt(0, y, 0);
        const bb = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.18, 0.32),
          new THREE.MeshPhongMaterial({ color: COLORS[pair], emissive: COLORS[pair], emissiveIntensity: 0.25 })
        );
        bb.position.set(bx * 0.55, y, bz * 0.55);
        bb.lookAt(0, y, 0);
        helix.add(ba, bb);

        // hydrogen bond
        const bond = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, radius * 2 * 0.9, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })
        );
        bond.position.set(0, y, 0);
        bond.rotation.z = Math.PI / 2;
        bond.rotation.y = -angle;
        helix.add(bond);
      });
    };

    build(seqRef.current);

    let raf = 0;
    let frame = 0;
    let lastSeq = seqRef.current;
    const animate = () => {
      frame++;
      if (lastSeq !== seqRef.current) { build(seqRef.current); lastSeq = seqRef.current; }
      if (spinRef.current) helix.rotation.y += 0.01;
      helix.rotation.x = Math.sin(frame * 0.005) * 0.1;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      const w2 = mount.clientWidth, h2 = mount.clientHeight;
      camera.aspect = w2 / h2;
      camera.updateProjectionMatrix();
      renderer.setSize(w2, h2);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 h-[600px]">
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-fuchsia-950 shadow-elevated">
        <div ref={mountRef} className="w-full h-full" />
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <h3 className="font-bold text-lg mb-1">DNA Double Helix</h3>
          <p className="text-sm text-muted-foreground">
            Edit the sequence below — complementary bases pair automatically (A↔T, G↔C).
          </p>
        </div>
        <div className="rounded-2xl bg-card p-4 shadow-card space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sequence</label>
          <textarea
            value={sequence}
            maxLength={40}
            onChange={(e) => setSequence(e.target.value.replace(/[^ATGCatgc]/g, "").toUpperCase())}
            className="w-full font-mono text-sm p-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
          />
          <button
            onClick={() => setSpin(s => !s)}
            className="w-full px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
          >
            {spin ? "Pause" : "Resume"} rotation
          </button>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {Object.entries(COLORS).map(([b, c]) => (
              <div key={b} className="flex items-center gap-1 p-2 rounded-lg bg-muted">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: `#${c.toString(16).padStart(6, "0")}` }} />
                <span className="font-mono font-bold">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
