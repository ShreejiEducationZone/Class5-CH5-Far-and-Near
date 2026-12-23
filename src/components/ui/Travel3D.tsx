import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createRendererRig(el: HTMLDivElement, camPos: [number, number, number], lookAt: [number, number, number]) {
  const getDims = () => ({
    w: Math.max(300, el.clientWidth || 560),
    h: Math.max(260, el.clientHeight || 400),
  });
  const init = getDims();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setSize(init.w, init.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.innerHTML = '';
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, init.w / init.h, 0.1, 60);
  camera.position.set(...camPos);
  camera.lookAt(...lookAt);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
  sun.position.set(4, 7, 5);
  scene.add(sun);

  const ro = new ResizeObserver(() => {
    const { w, h } = getDims();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  ro.observe(el);

  return { renderer, scene, camera, ro };
}

/** 1. Three.js 3D Brass Balance Scale with physically tipping pans & glowing weights (Page 1) */
export const ThreeBalanceScale: React.FC<{ sumL: number; sumR: number }> = ({ sumL, sumR }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const diffRef = useRef(sumR - sumL);
  const countsRef = useRef({ sumL, sumR });
  diffRef.current = sumR - sumL;
  countsRef.current = { sumL, sumR };

  const meshesRef = useRef<{
    beam: THREE.Group;
    panL: THREE.Group;
    panR: THREE.Group;
    stackL: THREE.Group;
    stackR: THREE.Group;
    pillarMat: THREE.MeshStandardMaterial;
  } | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const rig = createRendererRig(el, [0, 1.9, 6.2], [0, 0.9, 0]);
    if (!rig) return;
    const { renderer, scene, camera, ro } = rig;

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.45, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });

    // Wooden base & center pillar
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.22, 32), darkMat);
    base.position.y = -0.35;
    scene.add(base);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.2, 24), pillarMat);
    pillar.position.y = 0.72;
    scene.add(pillar);

    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), brassMat);
    pivot.position.y = 1.82;
    scene.add(pivot);

    // Beam group
    const beam = new THREE.Group();
    beam.position.y = 1.82;
    scene.add(beam);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.1, 16), brassMat);
    bar.rotation.z = Math.PI / 2;
    beam.add(bar);

    const makePan = (x: number, tint: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, 0);
      const cordMat = new THREE.MeshBasicMaterial({ color: 0x64748b });
      [-0.36, 0.36].forEach((ox) => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.25, 8), cordMat);
        cord.position.set(ox * 0.5, -0.6, 0);
        cord.rotation.z = ox > 0 ? 0.28 : -0.28;
        g.add(cord);
      });
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.52, 0.14, 28),
        new THREE.MeshStandardMaterial({ color: tint, metalness: 0.25, roughness: 0.4 })
      );
      dish.position.y = -1.2;
      g.add(dish);

      const stack = new THREE.Group();
      stack.position.y = -1.12;
      g.add(stack);
      beam.add(g);
      return { g, stack };
    };

    const leftPan = makePan(-1.92, 0xf43f5e);
    const rightPan = makePan(1.92, 0xf59e0b);

    meshesRef.current = {
      beam,
      panL: leftPan.g,
      panR: rightPan.g,
      stackL: leftPan.stack,
      stackR: rightPan.stack,
      pillarMat,
    };

    let curTilt = 0;
    let raf = 0;
    let t = 0;
    const animate = () => {
      t += 0.025;
      const targetTilt = -Math.max(-0.32, Math.min(0.32, diffRef.current * 0.028));
      curTilt += (targetTilt - curTilt) * 0.12;
      beam.rotation.z = curTilt;
      leftPan.g.rotation.z = -curTilt;
      rightPan.g.rotation.z = -curTilt;

      const balanced = diffRef.current === 0;
      pillarMat.color.setHex(balanced ? 0x059669 : 0x334155);
      beam.position.y = balanced ? 1.82 + Math.sin(t * 2) * 0.025 : 1.82;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  // Update stacked glowing weight blocks inside each pan when sums change
  useEffect(() => {
    const m = meshesRef.current;
    if (!m) return;
    const fillStack = (group: THREE.Group, sumVal: number, hex: number) => {
      while (group.children.length) group.remove(group.children[0]);
      const tiers = Math.max(1, Math.min(6, Math.round(sumVal / 15) + 1));
      const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35 });
      for (let i = 0; i < tiers; i++) {
        const w = 0.56 - i * 0.05;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, w), mat);
        box.position.y = 0.08 + i * 0.155;
        group.add(box);
      }
    };
    const balanced = sumL === sumR;
    fillStack(m.stackL, sumL, balanced ? 0x10b981 : 0xfb7185);
    fillStack(m.stackR, sumR, balanced ? 0x10b981 : 0xfbbf24);
  }, [sumL, sumR]);

  return <div ref={mountRef} data-no-tap="true" className="w-full h-[260px] sm:h-[310px]" />;
};

/** 2. Three.js 3D Fuel Station & Vehicles (Motorbike, Car, Lorry, Train, EV) */
export const ThreeFuelShowcase: React.FC<{
  vehicle: 'bike' | 'car' | 'lorry' | 'train';
  fillRatio: number; // 0..1
  evMode?: boolean;
}> = ({ vehicle, fillRatio, evMode = false }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ vehicle, fillRatio, evMode });
  stateRef.current = { vehicle, fillRatio, evMode };

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const rig = createRendererRig(el, [1.8, 2.0, 5.4], [0, 0.45, 0]);
    if (!rig) return;
    const { renderer, scene, camera, ro } = rig;

    // Road plinth
    const road = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.35, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
    );
    road.position.y = -0.15;
    scene.add(road);

    // Transparent graduated 3D Fuel Gauge Column on side
    const gaugeFrame = new THREE.Group();
    gaugeFrame.position.set(1.72, 0.85, 0);
    scene.add(gaugeFrame);

    const glassCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 1.8, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.1 })
    );
    gaugeFrame.add(glassCyl);

    const liquidMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 24), liquidMat);
    gaugeFrame.add(liquid);

    // Vehicle Group
    const vehGroup = new THREE.Group();
    scene.add(vehGroup);

    const buildVehicle = (kind: 'bike' | 'car' | 'lorry' | 'train', isEv: boolean) => {
      while (vehGroup.children.length) vehGroup.remove(vehGroup.children[0]);
      const bodyColor = isEv ? 0x10b981 : kind === 'lorry' ? 0xf59e0b : kind === 'train' ? 0x4f46e5 : 0x2563eb;
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.2 });

      const addWheel = (x: number, z: number, r = 0.26) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16, 20), darkMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, r - 0.08, z);
        vehGroup.add(w);
      };

      if (kind === 'bike') {
        addWheel(-0.65, 0, 0.28);
        addWheel(0.65, 0, 0.28);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.28), bodyMat);
        frame.position.y = 0.42;
        vehGroup.add(frame);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 12), darkMat);
        handle.position.set(0.45, 0.72, 0);
        handle.rotation.z = 0.3;
        vehGroup.add(handle);
      } else if (kind === 'car') {
        [-0.5, 0.5].forEach((z) => {
          addWheel(-0.72, z, 0.25);
          addWheel(0.72, z, 0.25);
        });
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 1.05), bodyMat);
        base.position.y = 0.42;
        vehGroup.add(base);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.94), glassMat);
        cabin.position.set(-0.08, 0.84, 0);
        vehGroup.add(cabin);
      } else if (kind === 'lorry') {
        [-0.56, 0.56].forEach((z) => {
          addWheel(-0.95, z, 0.27);
          addWheel(0.1, z, 0.27);
          addWheel(0.95, z, 0.27);
        });
        const tank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 1.15), bodyMat);
        tank.position.set(-0.45, 0.72, 0);
        vehGroup.add(tank);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 1.08), glassMat);
        cab.position.set(0.82, 0.62, 0);
        vehGroup.add(cab);
      } else {
        [-0.55, 0.55].forEach((z) => {
          [-1.05, -0.35, 0.35, 1.05].forEach((x) => addWheel(x, z, 0.22));
        });
        const loco = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.95, 1.12), bodyMat);
        loco.position.y = 0.65;
        vehGroup.add(loco);
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(2.78, 0.2, 1.15),
          new THREE.MeshStandardMaterial({ color: 0xfde047 })
        );
        stripe.position.y = 0.68;
        vehGroup.add(stripe);
      }
    };

    let lastVeh = '';
    let lastEv = false;
    let t = 0;
    let raf = 0;
    const animate = () => {
      t += 0.015;
      const { vehicle: v, fillRatio: fr, evMode: ev } = stateRef.current;
      if (v !== lastVeh || ev !== lastEv) {
        buildVehicle(v, ev);
        lastVeh = v;
        lastEv = ev;
      }
      vehGroup.rotation.y = Math.sin(t * 0.7) * 0.42 - 0.35;
      const h = Math.max(0.06, Math.min(1.68, fr * 1.68));
      liquid.scale.y = h;
      liquid.position.y = -0.85 + h / 2;
      liquidMat.color.setHex(ev ? 0x10b981 : 0xf59e0b);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} data-no-tap="true" className="w-full h-[260px] sm:h-[310px]" />;
};

/** 3. Three.js 3D Cargo Ship sailing across ocean ports (Page 10) */
export const ThreeCargoShip: React.FC<{ progress: 0 | 1 | 2 }> = ({ progress }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetXRef = useRef(-1.4);
  targetXRef.current = progress === 0 ? -1.45 : progress === 1 ? 0 : 1.45;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const rig = createRendererRig(el, [0, 2.35, 5.4], [0, 0.25, 0]);
    if (!rig) return;
    const { renderer, scene, camera, ro } = rig;

    // Animated Ocean Disc
    const sea = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.7, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
    );
    sea.position.y = -0.14;
    scene.add(sea);

    // Three Port Beacons (Mumbai, Cochin, Chennai)
    [-1.45, 0, 1.45].forEach((px, idx) => {
      const dock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 0.25, 16),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xdc2626 : idx === 1 ? 0xd97706 : 0x4f46e5 })
      );
      dock.position.set(px, -0.02, -0.9);
      scene.add(dock);
    });

    // 3D Cargo Ship
    const ship = new THREE.Group();
    scene.add(ship);

    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.34, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.4 })
    );
    hull.position.y = 0.12;
    ship.add(hull);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.42, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    bridge.position.set(-0.4, 0.48, 0);
    ship.add(bridge);

    const containerA = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.26, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x2563eb })
    );
    containerA.position.set(0.08, 0.42, 0);
    ship.add(containerA);

    const containerB = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.26, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    containerB.position.set(0.5, 0.42, 0);
    ship.add(containerB);

    let curX = -1.45;
    let t = 0;
    let raf = 0;
    const animate = () => {
      t += 0.03;
      curX += (targetXRef.current - curX) * 0.08;
      ship.position.set(curX, Math.sin(t) * 0.04, 0.25);
      ship.rotation.z = Math.cos(t * 0.9) * 0.035;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} data-no-tap="true" className="w-full h-[250px] sm:h-[290px]" />;
};

/** 4. Three.js 3D Flashlight with Glowing Beam (Page 15) */
export const ThreeTorch3D: React.FC<{ isOn: boolean }> = ({ isOn }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onRef = useRef(isOn);
  onRef.current = isOn;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const rig = createRendererRig(el, [0.4, 1.35, 4.4], [0.45, 0.1, 0]);
    if (!rig) return;
    const { renderer, scene, camera, ro } = rig;

    const torch = new THREE.Group();
    torch.position.x = -0.75;
    scene.add(torch);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 1.45, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 })
    );
    body.rotation.z = -Math.PI / 2;
    torch.add(body);

    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.28, 0.48, 28),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.3 })
    );
    head.rotation.z = -Math.PI / 2;
    head.position.x = 0.9;
    torch.add(head);

    const switchMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.18), switchMat);
    btn.position.set(0.15, 0.3, 0);
    torch.add(btn);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.75, 32, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 2.48;
    torch.add(beam);

    let t = 0;
    let raf = 0;
    const animate = () => {
      t += 0.02;
      const active = onRef.current;
      beam.visible = active;
      switchMat.color.setHex(active ? 0x22c55e : 0xef4444);
      btn.position.x = active ? 0.24 : 0.1;
      torch.rotation.y = Math.sin(t) * 0.12 - 0.15;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} data-no-tap="true" className="w-full h-[230px] sm:h-[260px]" />;
};

/** 5. Three.js 3D Mountain Peaks Relief for Priyanka Mohite (Page 15) */
export const ThreeMountainRange: React.FC<{ highlightIdx?: number }> = ({ highlightIdx = 1 }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hiRef = useRef(highlightIdx);
  hiRef.current = highlightIdx;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const rig = createRendererRig(el, [0, 1.9, 5.4], [0, 0.55, 0]);
    if (!rig) return;
    const { renderer, scene, camera, ro } = rig;

    const heights = [8586, 8848, 8485, 8516, 5895, 5642, 8091];
    const range = new THREE.Group();
    scene.add(range);

    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.18, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.9 })
    );
    ground.position.y = -0.1;
    range.add(ground);

    const peakMats: THREE.MeshStandardMaterial[] = [];
    heights.forEach((h, i) => {
      const normH = (h / 9000) * 1.9;
      const x = -2.04 + i * 0.68;
      const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65 });
      peakMats.push(mat);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, normH, 5), mat);
      cone.position.set(x, normH / 2, (i % 2 === 0 ? 0.15 : -0.15));
      range.add(cone);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, normH * 0.34, 5),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      cap.position.set(x, normH * 0.84, (i % 2 === 0 ? 0.15 : -0.15));
      range.add(cap);
    });

    let t = 0;
    let raf = 0;
    const animate = () => {
      t += 0.015;
      peakMats.forEach((m, i) => {
        m.color.setHex(i === hiRef.current ? 0x4f46e5 : 0x64748b);
      });
      range.rotation.y = Math.sin(t * 0.8) * 0.25;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} data-no-tap="true" className="w-full h-[240px] sm:h-[280px]" />;
};
