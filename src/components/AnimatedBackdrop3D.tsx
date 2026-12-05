import { useEffect, useRef } from 'react';
import { FpsExpanderTier } from '../utils/sensitivityEngine';

interface AnimatedBackdrop3DProps {
  active: boolean;
  diabloMode: boolean;
  fpsTier: FpsExpanderTier;
}

interface CompanionPet {
  baseX: number; // normalized 0..1
  baseY: number; // normalized 0..1
  scale: number;
  phase: number;
  accent: [number, number, number];
  blush: [number, number, number];
}

const CRYSTAL_VERTS: [number, number, number][] = [
  [0, -1.05, 0], // top
  [0.95, -0.25, 0.55],
  [-0.95, -0.25, 0.55],
  [0.95, 0.45, -0.45],
  [-0.95, 0.45, -0.45],
  [0, 1.0, 0.25], // chin
  [0.72, 0.42, 0.68],
  [-0.72, 0.42, 0.68],
  [0, -0.25, -0.92],
  // Left & right cute cat/fox crystal ears
  [-0.68, -1.55, 0.15],
  [0.68, -1.55, 0.15],
];

const CRYSTAL_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 8],
  [1, 6], [6, 5], [5, 7], [7, 2], [2, 1],
  [1, 3], [3, 5], [5, 4], [4, 2],
  [3, 8], [4, 8], [6, 7],
  // Ears
  [2, 9], [0, 9], [9, 4],
  [1, 10], [0, 10], [10, 3],
];

export function AnimatedBackdrop3D({
  active,
  diabloMode,
  fpsTier,
}: AnimatedBackdrop3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current = {
        nx: (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        ny: (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2,
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      z: 0.4 + ((i * 31) % 100) / 120,
      speed: 0.0005 + (i % 5) * 0.00025,
      size: 1 + (i % 3) * 0.7,
    }));

    const companions: CompanionPet[] = [
      {
        baseX: 0.14,
        baseY: 0.3,
        scale: 34,
        phase: 0,
        accent: [255, 68, 128], // Cute cyber rose-crimson
        blush: [255, 132, 178],
      },
      {
        baseX: 0.87,
        baseY: 0.68,
        scale: 28,
        phase: 2.1,
        accent: [56, 189, 248], // Cute cyber sky-cyan
        blush: [244, 114, 182],
      },
    ];

    let rafId = 0;
    let time = 0;

    const project3D = (
      x: number,
      y: number,
      z: number,
      ax: number,
      ay: number,
      cx: number,
      cy: number,
      scale: number,
    ) => {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const perspective = 3.8 / (3.8 - z2);
      return {
        sx: cx + x1 * scale * perspective,
        sy: cy + y2 * scale * perspective,
        z: z2,
      };
    };

    const drawFrame = () => {
      const speedMul = diabloMode ? 1.85 : fpsTier === '90to120' ? 1.45 : active ? 1.15 : 0.6;
      if (!reducedMotion) {
        time += 0.016 * speedMul;
      }

      ctx.clearRect(0, 0, width, height);

      // Deep obsidian base atmospheric wash
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        30,
        width * 0.5,
        height * 0.6,
        Math.max(width, height) * 0.85,
      );
      if (diabloMode) {
        bgGrad.addColorStop(0, 'rgba(255, 46, 76, 0.14)');
        bgGrad.addColorStop(0.45, 'rgba(88, 28, 135, 0.08)');
        bgGrad.addColorStop(1, 'rgba(7, 7, 10, 0)');
      } else {
        bgGrad.addColorStop(0, active ? 'rgba(255, 46, 76, 0.09)' : 'rgba(56, 189, 248, 0.06)');
        bgGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.05)');
        bgGrad.addColorStop(1, 'rgba(7, 7, 10, 0)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Perspective 3D cyber floor grid scrolling forward cleanly
      const horizonY = height * 0.64 + pointerRef.current.ny * 12;
      const centerX = width * 0.5 + pointerRef.current.nx * 24;
      const gridAlpha = diabloMode ? 0.18 : active ? 0.12 : 0.07;

      ctx.save();
      ctx.strokeStyle = diabloMode
        ? `rgba(255, 72, 102, ${gridAlpha})`
        : `rgba(148, 163, 184, ${gridAlpha})`;
      ctx.lineWidth = 1;

      const cols = 12;
      for (let i = -cols; i <= cols; i++) {
        const bottomX = centerX + i * (width / 9);
        const topX = centerX + i * 26;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      const zScroll = (time * 0.55) % 1;
      for (let r = 0; r < 9; r++) {
        const t = (r + zScroll) / 9;
        const easedY = horizonY + Math.pow(t, 2.15) * (height - horizonY);
        ctx.globalAlpha = t * 0.85;
        ctx.beginPath();
        ctx.moveTo(0, easedY);
        ctx.lineTo(width, easedY);
        ctx.stroke();
      }
      ctx.restore();

      // Floating 3D depth sparkles (diamond star shapes)
      stars.forEach((st, idx) => {
        const driftY = (st.y - time * st.speed * 14) % 1;
        const sy = (driftY < 0 ? driftY + 1 : driftY) * height;
        const sx =
          ((st.x + Math.sin(time * 0.6 + idx) * 0.008) * width) +
          pointerRef.current.nx * 14 * st.z;
        const pulse = 0.35 + 0.5 * Math.abs(Math.sin(time * 1.6 + idx));
        const r = st.size * (diabloMode ? 1.25 : 1);

        ctx.fillStyle =
          idx % 3 === 0
            ? `rgba(255, 92, 141, ${pulse * 0.55})`
            : idx % 3 === 1
              ? `rgba(56, 189, 248, ${pulse * 0.45})`
              : `rgba(244, 244, 245, ${pulse * 0.4})`;

        ctx.beginPath();
        ctx.moveTo(sx, sy - r * 1.8);
        ctx.lineTo(sx + r * 1.4, sy);
        ctx.lineTo(sx, sy + r * 1.8);
        ctx.lineTo(sx - r * 1.4, sy);
        ctx.closePath();
        ctx.fill();
      });

      // Cute 3D Faceted Crystal Pookie Companions (floating in perimeter, low opacity behind cards)
      companions.forEach((pet, idx) => {
        const px =
          pet.baseX * width +
          Math.sin(time * 0.85 + pet.phase) * 14 +
          pointerRef.current.nx * (idx === 0 ? -18 : 18);
        const py =
          pet.baseY * height +
          Math.cos(time * 1.25 + pet.phase) * 16 +
          pointerRef.current.ny * (idx === 0 ? -12 : 12);

        const ay = Math.sin(time * 0.9 + pet.phase) * 0.42 + pointerRef.current.nx * 0.28;
        const ax = 0.14 + Math.cos(time * 0.7 + pet.phase) * 0.1 + pointerRef.current.ny * 0.18;
        const [r, g, b] = diabloMode && idx === 1 ? [255, 92, 46] : pet.accent;

        // Soft halo aura around 3D pet
        const aura = ctx.createRadialGradient(px, py, 2, px, py, pet.scale * 2.5);
        aura.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
        aura.addColorStop(1, 'rgba(7, 7, 10, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(px, py, pet.scale * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting cute halo ring
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.35)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const ang = (i / 28) * Math.PI * 2;
          const ox = Math.cos(ang) * 1.55;
          const oz = Math.sin(ang) * 1.55;
          const oy = 0.75 + Math.sin(ang * 2 + time * 2) * 0.08;
          const pt = project3D(ox, oy, oz, ax + 0.3, ay * 0.6, px, py, pet.scale);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        // Faceted 3D crystal ears + head wireframe
        const projVerts = CRYSTAL_VERTS.map(([vx, vy, vz]) =>
          project3D(vx, vy, vz, ax, ay, px, py, pet.scale),
        );

        // Front translucent polygonal face fill for 3D crystal volume
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.12)`;
        ctx.beginPath();
        ctx.moveTo(projVerts[0].sx, projVerts[0].sy);
        ctx.lineTo(projVerts[1].sx, projVerts[1].sy);
        ctx.lineTo(projVerts[6].sx, projVerts[6].sy);
        ctx.lineTo(projVerts[5].sx, projVerts[5].sy);
        ctx.lineTo(projVerts[7].sx, projVerts[7].sy);
        ctx.lineTo(projVerts[2].sx, projVerts[2].sy);
        ctx.closePath();
        ctx.fill();

        for (const [ea, eb] of CRYSTAL_EDGES) {
          const pa = projVerts[ea];
          const pb = projVerts[eb];
          const depth = (pa.z + pb.z) * 0.5;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${depth > 0 ? 0.68 : 0.25})`;
          ctx.lineWidth = depth > 0 ? 1.6 : 0.9;
          ctx.beginPath();
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
          ctx.stroke();
        }

        // Expressive cute geometric eyes + soft blush marks projected on front face
        const blink = (time + idx * 1.7) % 4.2 > 4.02;
        const leftEye = project3D(-0.34, 0.02, 0.72, ax, ay, px, py, pet.scale);
        const rightEye = project3D(0.34, 0.02, 0.72, ax, ay, px, py, pet.scale);
        const leftCheek = project3D(-0.56, 0.28, 0.68, ax, ay, px, py, pet.scale);
        const rightCheek = project3D(0.56, 0.28, 0.68, ax, ay, px, py, pet.scale);

        ctx.fillStyle = `rgba(${pet.blush[0]}, ${pet.blush[1]}, ${pet.blush[2]}, 0.55)`;
        ctx.beginPath();
        ctx.ellipse(leftCheek.sx, leftCheek.sy, 4.5, 2.5, 0, 0, Math.PI * 2);
        ctx.ellipse(rightCheek.sx, rightCheek.sy, 4.5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(244, 244, 245, 0.9)';
        ctx.fillStyle = 'rgba(244, 244, 245, 0.92)';
        ctx.lineWidth = 1.8;
        if (blink) {
          [leftEye, rightEye].forEach((eye) => {
            ctx.beginPath();
            ctx.moveTo(eye.sx - 4, eye.sy);
            ctx.quadraticCurveTo(eye.sx, eye.sy - 3, eye.sx + 4, eye.sy);
            ctx.stroke();
          });
        } else {
          // Cute ^ ^ / sparkling dot eyes
          [leftEye, rightEye].forEach((eye) => {
            ctx.beginPath();
            ctx.arc(eye.sx, eye.sy, 3.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.95)`;
            ctx.beginPath();
            ctx.arc(eye.sx + 1, eye.sy - 1, 1.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(244, 244, 245, 0.92)';
          });
        }
      });

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, diabloMode, fpsTier]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
