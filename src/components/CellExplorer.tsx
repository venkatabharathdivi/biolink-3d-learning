import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const ORGANELLES = [
  { name: "Nucleus", color: 0x6366f1, pos: [0, 0, 0] as const, size: 0.8, desc: "Control center of the cell. Contains DNA and regulates gene expression." },
  { name: "Mitochondria", color: 0xef4444, pos: [1.6, 0.4, 0.5] as const, size: 0.35, desc: "Powerhouse of the cell. Produces ATP through cellular respiration." },
  { name: "Ribosome", color: 0xf59e0b, pos: [-1.3, 0.8, 0.6] as const, size: 0.18, desc: "Protein factory. Translates mRNA into proteins." },
  { name: "Golgi Apparatus", color: 0x10b981, pos: [-1.2, -0.9, 0.4] as const, size: 0.4, desc: "Packages and modifies proteins for transport." },
  { name: "Endoplasmic Reticulum", color: 0x8b5cf6, pos: [1.2, -1.0, 0.3] as const, size: 0.45, desc: "Network for protein and lipid synthesis." },
  { name: "Lysosome", color: 0xec4899, pos: [0.4, 1.5, 0.5] as const, size: 0.22, desc: "Digestive sac that breaks down waste materials." },
];

export function CellExplorer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(ORGANELLES[0]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    scene.add(light);
    const pLight = new THREE.PointLight(0x8b5cf6, 0.8, 10);
    pLight.position.set(-3, -3, 3);
    scene.add(pLight);

    // membrane
    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 64, 64),
      new THREE.MeshPhongMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.12, wireframe: false })
    );
    scene.add(membrane);
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, wireframe: true, transparent: true, opacity: 0.15 })
    );
    scene.add(wire);

    const meshes: { mesh: THREE.Mesh; data: typeof ORGANELLES[0] }[] = [];
    ORGANELLES.forEach((o) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(o.size, 32, 32),
        new THREE.MeshPhongMaterial({ color: o.color, shininess: 80, emissive: o.color, emissiveIntensity: 0.2 })
      );
      mesh.position.set(o.pos[0], o.pos[1], o.pos[2]);
      mesh.userData = { name: o.name };
      scene.add(mesh);
      meshes.push({ mesh, data: o });
    });

    // interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isDragging = false;
    let prev = { x: 0, y: 0 };
    let rotX = 0, rotY = 0;
    const group = new THREE.Group();
    [membrane, wire, ...meshes.map(m => m.mesh)].forEach(m => group.add(m));
    scene.add(group);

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
      const hits = raycaster.intersectObjects(meshes.map(m => m.mesh));
      if (hits.length) {
        const hit = meshes.find(m => m.mesh === hits[0].object);
        if (hit) setSelected(hit.data);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(3, Math.min(10, camera.position.z + e.deltaY * 0.005));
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
      group.rotation.y = rotY + frame * 0.002;
      group.rotation.x = rotX;
      meshes.forEach((m, i) => {
        m.mesh.position.y = m.data.pos[1] + Math.sin(frame * 0.02 + i) * 0.05;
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
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 shadow-elevated">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-4 left-4 text-xs text-white/70 bg-black/30 backdrop-blur px-3 py-1.5 rounded-full">
          Drag to rotate · Scroll to zoom · Click organelles
        </div>
      </div>
      <div className="space-y-3">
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
