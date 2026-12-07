'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Simple 3D Mesh Builder for each museum artifact type.
 * Returns { vertices: [[x,y,z], ...], edges: [[i,j], ...] }
 */
function getArtifactGeometry(modelType) {
  if (modelType === 'pyramid') {
    const vertices = [
      [0, -1.1, 0], // apex
      [-1, 0.9, -1],
      [1, 0.9, -1],
      [1, 0.9, 1],
      [-1, 0.9, 1],
      [0, -0.45, 0], // inner capstone line
      [-0.35, -0.45, -0.35],
      [0.35, -0.45, -0.35],
      [0.35, -0.45, 0.35],
      [-0.35, -0.45, 0.35],
    ];
    const edges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
      [6, 7], [7, 8], [8, 9], [9, 6],
    ];
    return { vertices, edges, color: '#facc15' };
  }

  if (modelType === 'amphora') {
    const rings = [
      { y: -1.15, r: 0.45 },
      { y: -0.75, r: 0.28 },
      { y: -0.25, r: 0.85 },
      { y: 0.35, r: 0.72 },
      { y: 0.95, r: 0.32 },
      { y: 1.15, r: 0.5 },
    ];
    const segments = 10;
    const vertices = [];
    const edges = [];

    rings.forEach((ring, ringIdx) => {
      for (let s = 0; s < segments; s++) {
        const angle = (s / segments) * Math.PI * 2;
        vertices.push([
          Math.cos(angle) * ring.r,
          ring.y,
          Math.sin(angle) * ring.r,
        ]);
        const current = ringIdx * segments + s;
        const next = ringIdx * segments + ((s + 1) % segments);
        edges.push([current, next]);
        if (ringIdx > 0) {
          edges.push([current, current - segments]);
        }
      }
    });

    return { vertices, edges, color: '#fb923c' };
  }

  if (modelType === 'astrolabe') {
    const vertices = [];
    const edges = [];
    const addRing = (radius, tiltX, tiltZ, segments = 16) => {
      const start = vertices.length;
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        let x = Math.cos(a) * radius;
        let y = Math.sin(a) * radius;
        let z = 0;
        // Tilt around X
        const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
        const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
        // Tilt around Z
        const x2 = x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
        const y2 = x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
        vertices.push([x2, y2, z1]);
        edges.push([start + i, start + ((i + 1) % segments)]);
      }
    };
    addRing(1.05, 0.2, 0);
    addRing(0.82, 1.1, 0.5);
    addRing(0.55, -0.8, 1.0);
    return { vertices, edges, color: '#5eead4' };
  }

  // Default: 'stele' or 'pillar' rectangular artifact slab
  const w = modelType === 'pillar' ? 0.55 : 0.78;
  const h = 1.15;
  const d = modelType === 'pillar' ? 0.55 : 0.26;
  const vertices = [
    [-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d],
    [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return { vertices, edges, color: '#fbbf24' };
}

/**
 * Optional 3D Reconstruction Viewer (Lazy-loaded via next/dynamic).
 * Uses basic 3D-to-2D canvas projection so there are zero heavy WebGL dependencies.
 */
export default function Exhibit3DViewer({ title, modelType = 'stele' }) {
  const canvasRef = useRef(null);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const [rotation, setRotation] = useState({ x: 0.35, y: 0.55 });
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (!autoRotate) return;
    const timer = setInterval(() => {
      setRotation((prev) => ({ ...prev, y: prev.y + 0.025 }));
    }, 30);
    return () => clearInterval(timer);
  }, [autoRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Background grid glow
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, width, height);

    const { vertices, edges, color } = getArtifactGeometry(modelType);
    const cosY = Math.cos(rotation.y);
    const sinY = Math.sin(rotation.y);
    const cosX = Math.cos(rotation.x);
    const sinX = Math.sin(rotation.x);

    const projected = vertices.map(([vx, vy, vz]) => {
      // Rotate around Y axis
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      // Rotate around X axis
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;

      const distance = 3.6;
      const scale = (165 * zoom) / (distance + z2);
      return [width / 2 + x1 * scale, height / 2 + y2 * scale];
    });

    // Draw wireframe edges
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    edges.forEach(([a, b]) => {
      const [xA, yA] = projected[a];
      const [xB, yB] = projected[b];
      ctx.moveTo(xA, yA);
      ctx.lineTo(xB, yB);
    });
    ctx.stroke();

    // Draw vertex joints
    ctx.fillStyle = '#fef3c7';
    projected.forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [modelType, rotation, zoom]);

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    setAutoRotate(false);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };

    setRotation((prev) => ({
      x: prev.x + dy * 0.01,
      y: prev.y + dx * 0.01,
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Interactive 3D Reconstruction
          </p>
          <h3 className="text-lg font-semibold text-stone-100">{title}</h3>
        </div>
        <span className="rounded-full bg-stone-800 px-3 py-1 text-xs text-stone-300">
          Drag to rotate model
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={320}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full cursor-grab touch-none rounded-xl border border-stone-800 bg-stone-950 active:cursor-grabbing"
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3 text-xs text-stone-300">
          <span>Zoom</span>
          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="accent-amber-500"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-amber-500/50"
          >
            {autoRotate ? 'Pause Spin' : 'Auto Spin'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotation({ x: 0.35, y: 0.55 });
              setZoom(1);
            }}
            className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-amber-500/50"
          >
            Reset View
          </button>
        </div>
      </div>
    </div>
  );
}
