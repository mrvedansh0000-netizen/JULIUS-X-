import { useEffect, useRef } from 'react';

interface CyberCore3DProps {
  size?: number;
  active?: boolean;
  speedMultiplier?: number;
  variant?: 'cyber' | 'diablo' | 'plugin';
  className?: string;
}

const VERTICES: [number, number, number][] = [
  [0, -1.25, 0],
  [1.05, 0, 0],
  [0, 0, 1.05],
  [-1.05, 0, 0],
  [0, 0, -1.05],
  [0, 1.25, 0],
];

const EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

const MINI_CUBE_VERTS: [number, number, number][] = [
  [-0.22, -0.22, -0.22],
  [0.22, -0.22, -0.22],
  [0.22, 0.22, -0.22],
  [-0.22, 0.22, -0.22],
  [-0.22, -0.22, 0.22],
  [0.22, -0.22, 0.22],
  [0.22, 0.22, 0.22],
  [-0.22, 0.22, 0.22],
];

const MINI_CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export function CyberCore3D({
  size = 180,
  active = true,
  speedMultiplier = 1,
  variant = 'cyber',
  className = '',
}: CyberCore3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltRef = useRef<{ rx: number; ry: number }>({ rx: 0.35, ry: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let angleY = 0;
    let angleX = 0.38;
    let ringPhase = 0;

    const particles = Array.from({ length: 24 }, (_, i) => ({
      theta: (i / 24) * Math.PI * 2,
      phi: ((i * 7) % 11) * 0.28 - 1.4,
      r: 1.35 + (i % 3) * 0.22,
    }));

    const project = (x: number, y: number, z: number, ax: number, ay: number) => {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const dist = 3.5;
      const scale = (size * 0.4) / (dist - z2);
      return {
        sx: size / 2 + x1 * scale,
        sy: size / 2 + y2 * scale,
        z: z2,
      };
    };

    const rgb =
      variant === 'diablo'
        ? { r: 255, g: 92, b: 28, hex: '#FF5C1C' }
        : variant === 'plugin'
          ? { r: 16, g: 185, b: 129, hex: '#10B981' }
          : { r: 255, g: 46, b: 76, hex: '#FF2E4C' };

    const render = () => {
      const effectiveSpeed = variant === 'diablo' ? speedMultiplier * 1.45 : speedMultiplier;
      const speed = active ? 0.018 * effectiveSpeed : 0.005;
      angleY += speed;
      angleX = tiltRef.current.rx + Math.sin(angleY * 0.7) * 0.16;
      ringPhase += speed * 1.4;
      const floatBob = Math.sin(angleY * 1.4) * 0.08;

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;

      // Ambient 3D core glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.46);
      glow.addColorStop(
        0,
        active ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.38)` : 'rgba(161, 161, 170, 0.12)',
      );
      glow.addColorStop(1, 'rgba(7, 7, 10, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.46, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting 3D gyroscope ring 1
      ctx.strokeStyle = active
        ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.55)`
        : 'rgba(161, 161, 170, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * Math.PI * 2;
        const rx = Math.cos(t) * 1.42;
        const rz = Math.sin(t) * 1.42;
        const ry = Math.sin(t + ringPhase) * 0.24;
        const p = project(rx, ry, rz, angleX + 0.45, -ringPhase * 0.6);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();

      // Orbiting 3D gyroscope ring 2
      ctx.strokeStyle = active ? 'rgba(244, 244, 245, 0.3)' : 'rgba(161, 161, 170, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * Math.PI * 2;
        const rx = Math.cos(t) * 1.3;
        const ry = Math.sin(t) * 1.3;
        const p = project(rx, ry, 0, angleX - 0.5, angleY * 0.8);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();

      // Cute floating 3D mini-cubes orbiting the main core (when size >= 96)
      if (size >= 96) {
        const satellites = [0, Math.PI];
        satellites.forEach((offset, sIdx) => {
          const orbAngle = angleY * 1.15 + offset;
          const ox = Math.cos(orbAngle) * 1.48;
          const oz = Math.sin(orbAngle) * 1.48;
          const oy = Math.sin(orbAngle * 2 + sIdx) * 0.42 + floatBob;
          const cPts = MINI_CUBE_VERTS.map(([vx, vy, vz]) => {
            const c = Math.cos(angleY * 1.8);
            const s = Math.sin(angleY * 1.8);
            const rx = vx * c - vz * s;
            const rz = vx * s + vz * c;
            return project(ox + rx, oy + vy, oz + rz, angleX, angleY * 0.4);
          });
          ctx.strokeStyle = active
            ? sIdx === 0
              ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`
              : 'rgba(244, 244, 245, 0.65)'
            : 'rgba(161, 161, 170, 0.25)';
          ctx.lineWidth = 1.1;
          for (const [a, b] of MINI_CUBE_EDGES) {
            ctx.beginPath();
            ctx.moveTo(cPts[a].sx, cPts[a].sy);
            ctx.lineTo(cPts[b].sx, cPts[b].sy);
            ctx.stroke();
          }
        });
      }

      // Depth particles
      for (const pt of particles) {
        const px = Math.cos(pt.theta + angleY * 0.5) * Math.cos(pt.phi) * pt.r;
        const py = Math.sin(pt.phi) * pt.r + floatBob;
        const pz = Math.sin(pt.theta + angleY * 0.5) * Math.cos(pt.phi) * pt.r;
        const p = project(px, py, pz, angleX, angleY * 0.2);
        const alpha = Math.max(0.15, Math.min(0.85, (p.z + 1.5) / 3));
        ctx.fillStyle = active
          ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
          : `rgba(161, 161, 170, ${alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.z > 0 ? 1.9 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project octahedron vertices
      const projected = VERTICES.map(([x, y, z]) =>
        project(x, y + floatBob, z, angleX, angleY + tiltRef.current.ry),
      );

      // Draw wireframe edges with depth shading
      for (const [a, b] of EDGES) {
        const pa = projected[a];
        const pb = projected[b];
        const avgZ = (pa.z + pb.z) * 0.5;
        const bright = Math.max(0.28, Math.min(1, (avgZ + 1.2) / 2.2));
        ctx.strokeStyle = active
          ? `rgba(${rgb.r}, ${Math.min(255, rgb.g + Math.round(bright * 45))}, ${Math.min(255, rgb.b + Math.round(bright * 50))}, ${0.42 + bright * 0.58})`
          : `rgba(180, 180, 190, ${0.2 + bright * 0.35})`;
        ctx.lineWidth = avgZ > 0 ? 2.1 : 1.15;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // Draw glowing center core node
      ctx.fillStyle = active ? rgb.hex : '#71717A';
      ctx.beginPath();
      ctx.arc(cx, cy + floatBob * 12, active ? 4.4 : 3, 0, Math.PI * 2);
      ctx.fill();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [size, active, speedMultiplier, variant]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tiltRef.current = { rx: 0.35 + ny * 0.9, ry: nx * 1.2 };
      }}
      onPointerLeave={() => {
        tiltRef.current = { rx: 0.35, ry: 0 };
      }}
      style={{ width: size, height: size }}
      className={`cursor-pointer select-none ${className}`}
      aria-label="3D Holographic Cyber Engine Core"
    />
  );
}
