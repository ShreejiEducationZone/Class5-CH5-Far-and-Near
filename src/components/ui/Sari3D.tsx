import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface SariDesign {
  baseColor: string;
  borderColor: string;
  accentColor: string;
  pattern: 'diamonds' | 'dots' | 'stripes' | 'checks' | 'waves';
}

export const SARI_DESIGNS: SariDesign[] = [
  { baseColor: '#BE123C', borderColor: '#F59E0B', accentColor: '#FDE68A', pattern: 'diamonds' },
  { baseColor: '#0369A1', borderColor: '#EAB308', accentColor: '#BAE6FD', pattern: 'dots' },
  { baseColor: '#047857', borderColor: '#FBBF24', accentColor: '#A7F3D0', pattern: 'checks' },
  { baseColor: '#C2410C', borderColor: '#DB2777', accentColor: '#FEF08A', pattern: 'stripes' },
  { baseColor: '#6D28D9', borderColor: '#F59E0B', accentColor: '#DDD6FE', pattern: 'waves' },
];

function createSariTexture(cmValue: number, design: SariDesign): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Base silk gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, design.baseColor);
  grad.addColorStop(1, design.baseColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  // Subtle vertical silk sheen bands
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 0, 16, 768);
  }

  // Pattern motifs across the sari body
  ctx.strokeStyle = design.accentColor;
  ctx.fillStyle = design.accentColor;
  ctx.globalAlpha = 0.45;

  if (design.pattern === 'diamonds') {
    for (let y = 70; y < 580; y += 64) {
      for (let x = 64; x < 450; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x + 14, y);
        ctx.lineTo(x, y + 14);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (design.pattern === 'dots') {
    for (let y = 70; y < 580; y += 54) {
      for (let x = 64; x < 450; x += 54) {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 27, y + 27, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (design.pattern === 'checks') {
    ctx.lineWidth = 3;
    for (let x = 48; x < 464; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x, 600);
      ctx.stroke();
    }
    for (let y = 48; y < 600; y += 48) {
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(476, y);
      ctx.stroke();
    }
  } else if (design.pattern === 'stripes') {
    for (let y = 60; y < 580; y += 48) {
      ctx.fillRect(40, y, 432, 10);
    }
  } else {
    ctx.lineWidth = 5;
    for (let y = 70; y < 580; y += 56) {
      ctx.beginPath();
      for (let x = 40; x <= 472; x += 24) {
        const wy = y + Math.sin(x * 0.05) * 10;
        if (x === 40) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;

  // Golden Zari Left & Right Borders
  ctx.fillStyle = design.borderColor;
  ctx.fillRect(0, 0, 36, 768);
  ctx.fillRect(476, 0, 36, 768);

  // Decorative Pallu at the bottom
  ctx.fillStyle = design.borderColor;
  ctx.fillRect(0, 610, 512, 158);
  ctx.fillStyle = design.baseColor;
  ctx.fillRect(36, 628, 440, 12);
  ctx.fillRect(36, 730, 440, 12);

  // Fringe tassels at very bottom
  ctx.fillStyle = '#FEF3C7';
  for (let x = 12; x < 504; x += 18) {
    ctx.fillRect(x, 748, 8, 20);
  }

  // Crisp Woven Measurement Tag in the center of the sari
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  const tagX = 116;
  const tagY = 260;
  const tagW = 280;
  const tagH = 124;
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, tagH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SARI LENGTH', 256, 304);

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 56px sans-serif';
  ctx.fillText(`${cmValue} cm`, 256, 362);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export const Sari3D: React.FC<{
  cmValue: number;
  designIndex: number;
}> = ({ cmValue, designIndex }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm boutique lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.45);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.7);
    rimLight.position.set(-3, -1, 3);
    scene.add(rimLight);

    // Brass Hanger Rod at top
    const rodGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.85, 20);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.25 });
    const rod = new THREE.Mesh(rodGeo, rodMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 1.78, 0);
    scene.add(rod);

    const knobGeo = new THREE.SphereGeometry(0.095, 16, 16);
    const leftKnob = new THREE.Mesh(knobGeo, rodMat);
    leftKnob.position.set(-1.45, 1.78, 0);
    const rightKnob = new THREE.Mesh(knobGeo, rodMat);
    rightKnob.position.set(1.45, 1.78, 0);
    scene.add(leftKnob, rightKnob);

    // Hanging Waving Sari Cloth
    const design = SARI_DESIGNS[designIndex % SARI_DESIGNS.length];
    const texture = createSariTexture(cmValue, design);
    const clothGeo = new THREE.PlaneGeometry(2.4, 3.55, 28, 38);
    const basePos = Float32Array.from(clothGeo.attributes.position.array as Float32Array);

    const clothMat = new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: 0.55,
      metalness: 0.08,
    });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.set(0, -0.02, 0);
    scene.add(cloth);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const pos = clothGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1];
        // Pin top edge (by ≈ +1.775), wave increases smoothly downward
        const pinFactor = Math.max(0, (1.775 - by) / 3.55);
        const waveZ =
          Math.sin(bx * 2.2 + t * 2.3) * 0.14 * pinFactor +
          Math.cos(by * 1.6 - t * 1.9) * 0.09 * pinFactor;
        const swayX = Math.sin(t * 1.4) * 0.06 * pinFactor;
        pos.setXYZ(i, bx + swayX, by, waveZ);
      }
      pos.needsUpdate = true;
      clothGeo.computeVertexNormals();
      cloth.rotation.y = Math.sin(t * 0.9) * 0.14;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      clothGeo.dispose();
      clothMat.dispose();
      texture.dispose();
      rodGeo.dispose();
      knobGeo.dispose();
      rodMat.dispose();
      renderer.dispose();
    };
  }, [cmValue, designIndex]);

  return <div ref={containerRef} className="w-full h-full min-h-[320px] sm:min-h-[410px]" />;
};
