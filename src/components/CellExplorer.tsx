import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Organelle = {
  name: string;
  color: number;
  desc: string;
  build: () => THREE.Object3D;
  pos: [number, number, number];
};

const ORGANELLES: Organelle[] = [
  {
    name: "Nucleus",
    color: 0x6366f1,
    pos: [0, 0, 0],
    desc: "Control center of the cell. Houses DNA inside a double-membrane envelope and contains the nucleolus where ribosomes are assembled.",
    build: () => {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 48, 48),
        new THREE.MeshPhongMaterial({ color: 0x6366f1, transparent: true, opacity: 0.55, shininess: 100 })
      );
      const nucleolus = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0x4338ca, emissive: 0x4338ca, emissiveIntensity: 0.4 })
      );
      g.add(outer, nucleolus);
      return g;
    },
  },
  {
    name: "Mitochondria",
    color: 0xef4444,
    pos: [1.7, 0.5, 0.4],
    desc: "Powerhouse of the cell. Bean-shaped with inner folded membranes (cristae) where ATP is produced through cellular respiration.",
    build: () => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.28, 0.55, 16, 32),
        new THREE.MeshPhongMaterial({ color: 0xef4444, shininess: 80, emissive: 0xef4444, emissiveIntensity: 0.15 })
      );
      body.rotation.z = Math.PI / 2;
      g.add(body);
      // cristae (inner folds shown as rings)
      for (let i = -2; i <= 2; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.22, 0.025, 8, 24),
          new THREE.MeshPhongMaterial({ color: 0xb91c1c })
        );
        ring.position.x = i * 0.12;
        ring.rotation.y = Math.PI / 2;
        g.add(ring);
      }
      return g;
    },
  },
  {
    name: "Ribosomes",
    color: 0xf59e0b,
    pos: [-1.4, 0.9, 0.6],
    desc: "Protein factories. Tiny two-subunit particles that translate mRNA into proteins. Found free in cytoplasm or on the rough ER.",
    build: () => {
      const g = new THREE.Group();
      const mat = new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.3 });
      for (let i = 0; i < 6; i++) {
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mat);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), mat);
        const offset = new THREE.Vector3(
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5
        );
        a.position.copy(offset);
        b.position.copy(offset).add(new THREE.Vector3(0.15, 0.05, 0));
        g.add(a, b);
      }
      return g;
    },
  },
  {
    name: "Golgi Apparatus",
    color: 0x10b981,
    pos: [-1.3, -0.95, 0.3],
    desc: "Packaging and shipping center. Stack of flattened sacs (cisternae) that modify, sort, and package proteins into vesicles.",
    build: () => {
      const g = new THREE.Group();
      const mat = new THREE.MeshPhongMaterial({ color: 0x10b981, side: THREE.DoubleSide, shininess: 60 });
      for (let i = 0; i < 5; i++) {
        const disc = new THREE.Mesh(
          new THREE.TorusGeometry(0.32 - i * 0.02, 0.07, 12, 48, Math.PI * 1.6),
          mat
        );
        disc.position.y = i * 0.13 - 0.26;
        disc.rotation.x = Math.PI / 2;
        g.add(disc);
      }
      return g;
    },
  },
  {
    name: "Endoplasmic Reticulum",
    color: 0x8b5cf6,
    pos: [1.3, -1.0, 0.2],
    desc: "Membrane highway for synthesis. Rough ER (with ribosomes) builds proteins; Smooth ER synthesizes lipids and detoxifies.",
    build: () => {
      const g = new THREE.Group();
      const mat = new THREE.MeshPhongMaterial({ color: 0x8b5cf6, shininess: 70 });
      for (let i = 0; i < 4; i++) {
        const tube = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.25, 0.06, 64, 8, 2, 3),
          mat
        );
        tube.position.set((i - 1.5) * 0.15, i * 0.1 - 0.15, 0);
        tube.scale.setScalar(0.7);
        g.add(tube);
      }
      return g;
    },
  },
  {
    name: "Lysosome",
    color: 0xec4899,
    pos: [0.5, 1.6, 0.4],
    desc: "Cellular recycling center. Membrane-bound sacs filled with digestive enzymes that break down waste and worn-out parts.",
    build: () => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 24, 24),
        new THREE.MeshPhongMaterial({ color: 0xec4899, shininess: 90, emissive: 0xec4899, emissiveIntensity: 0.2 })
      );
      g.add(body);
      // enzymes inside
      for (let i = 0; i < 5; i++) {
        const e = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfce7f3 })
        );
        e.position.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3);
        g.add(e);
      }
      return g;
    },
  },
  {
    name: "Chloroplast",
    color: 0x22c55e,
    pos: [-0.4, -1.6, 0.5],
    desc: "Site of photosynthesis (in plant cells). Contains stacks of thylakoids (grana) where chlorophyll captures light energy.",
    build: () => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0x22c55e, transparent: true, opacity: 0.5 })
      );
      body.scale.set(1.4, 1, 1);
      g.add(body);
      // grana stacks
      for (let s = 0; s < 3; s++) {
        for (let i = 0; i < 4; i++) {
          const d = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16),
            new THREE.MeshPhongMaterial({ color: 0x166534 })
          );
          d.position.set((s - 1) * 0.22, i * 0.05 - 0.075, 0);
          g.add(d);
        }
      }
      return g;
    },
  },
];

export function CellExplorer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(ORGANELLES[0]);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 7);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    scene.add(light);
    const pLight = new THREE.PointLight(0x8b5cf6, 1, 12);
    pLight.position.set(-3, -3, 3);
    scene.add(pLight);
    const pLight2 = new THREE.PointLight(0x22d3ee, 0.6, 10);
    pLight2.position.set(4, 2, -3);
    scene.add(pLight2);

    const group = new THREE.Group();
    scene.add(group);

    // cell membrane
    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 64, 64),
      new THREE.MeshPhongMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.1 })
    );
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, wireframe: true, transparent: true, opacity: 0.18 })
    );
    group.add(membrane, wire);

    const built: { root: THREE.Object3D; data: Organelle; hitMeshes: THREE.Object3D[] }[] = [];
    ORGANELLES.forEach((o) => {
      const root = o.build();
      root.position.set(o.pos[0], o.pos[1], o.pos[2]);
      const hitMeshes: THREE.Object3D[] = [];
      root.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).userData.organelle = o.name;
          hitMeshes.push(c);
        }
      });
      group.add(root);
      built.push({ root, data: o, hitMeshes });
    });

    // interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isDragging = false;
    let prev = { x: 0, y: 0 };
    let rotX = 0.2, rotY = 0;

    const onDown = (e: MouseEvent) => { isDragging = true; prev = { x: e.clientX, y: e.clientY }; };
    const onUp = () => { isDragging = false; };
    const onMove = (e: MouseEvent) => {
      if (!isDragging) return;
      rotY += (e.clientX - prev.x) * 0.01;
      rotX += (e.clientY - prev.y) * 0.01;
      prev = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const all = built.flatMap(b => b.hitMeshes);
      const hits = raycaster.intersectObjects(all, false);
      if (hits.length) {
        const name = hits[0].object.userData.organelle;
        const hit = built.find(b => b.data.name === name);
        if (hit) setSelected(hit.data);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(3.5, Math.min(11, camera.position.z + e.deltaY * 0.005));
    };

    renderer.domElement.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mousemove", onMove);
    renderer.domElement.addEventListener("click", onClick);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    let frame = 0;
    let raf = 0;
    const animate = () => {
      frame++;
      group.rotation.y = rotY + frame * 0.0018;
      group.rotation.x = rotX;
      built.forEach((b, i) => {
        b.root.position.y = b.data.pos[1] + Math.sin(frame * 0.02 + i) * 0.04;
        b.root.rotation.y += 0.004;
        const isSel = selectedRef.current.name === b.data.name;
        b.root.scale.setScalar(isSel ? 1.25 : 1);
      });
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
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
      renderer.domElement.removeEventListener("mousedown", onDown);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.removeEventListener("wheel", onWheel);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 h-[600px]">
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 shadow-elevated">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-4 left-4 text-xs text-white/80 bg-black/40 backdrop-blur px-3 py-1.5 rounded-full">
          Drag to rotate · Scroll to zoom · Click organelles
        </div>
      </div>
      <div className="space-y-3 overflow-y-auto">
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full" style={{ background: `#${selected.color.toString(16).padStart(6, "0")}` }} />
            <h3 className="font-bold text-lg">{selected.name}</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{selected.desc}</p>
        </div>
        <div className="rounded-2xl bg-card p-4 shadow-card">
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Organelles</p>
          <div className="grid grid-cols-2 gap-2">
            {ORGANELLES.map(o => (
              <button
                key={o.name}
                onClick={() => setSelected(o)}
                className={`text-left text-xs p-2 rounded-lg transition ${selected.name === o.name ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"}`}
              >
                <div className="w-2 h-2 rounded-full inline-block mr-1.5" style={{ background: `#${o.color.toString(16).padStart(6, "0")}` }} />
                {o.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
