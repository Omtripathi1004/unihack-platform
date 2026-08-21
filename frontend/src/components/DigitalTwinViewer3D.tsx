'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Box, Eye, Layers, Flame, RotateCw, ZoomIn, ZoomOut, Maximize2, Sparkles, CheckCircle2 } from 'lucide-react';
import { DigitalTwinSpec } from '../types';

interface DigitalTwinViewer3DProps {
  spec?: DigitalTwinSpec | null;
  productTitle?: string;
  sku?: string;
}

export const DigitalTwinViewer3D: React.FC<DigitalTwinViewer3DProps> = ({
  spec,
  productTitle = 'Industrial Part',
  sku = 'SKU-001'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [explodeOffset, setExplodeOffset] = useState(0);
  const [stressHeatmap, setStressHeatmap] = useState(false);
  const [isRotating, setIsRotating] = useState(true);
  const [rotationAngle, setRotationAngle] = useState(0.8);
  const [pitchAngle, setPitchAngle] = useState(0.4);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  // Default fallback mock spec if none passed
  const activeSpec: DigitalTwinSpec = spec || {
    product_id: 'default',
    sku: sku,
    title: productTitle,
    part_type: 'Centrifugal Flow Chamber & Impeller Assembly',
    mesh_geometry_type: 'Cylindrical Multi-Stage Housing',
    dimensions_mm: { length: 320, width: 210, height: 480, diameter: 180, port_size_mm: 50 },
    material: 'AISI 316L Stainless Steel & Tungsten Carbide',
    color_hex: '#38bdf8',
    thermal_rating_c: 180,
    pressure_rating_bar: 25,
    exploded_components: [
      { name: 'Motor Drive End Shield', material: 'Cast Iron EN-GJL-250', offset_z: 110, color: '#64748b' },
      { name: 'Precision Ceramic Radial Bearing', material: 'Si3N4 Silicon Nitride', offset_z: 60, color: '#f59e0b' },
      { name: 'Hydrodynamic Impeller Core', material: 'AISI 316 Stainless Steel', offset_z: 0, color: '#38bdf8' },
      { name: 'Mechanical Cartridge Shaft Seal', material: 'Silicon Carbide / EPDM', offset_z: -60, color: '#10b981' },
      { name: 'Spiral Volute Pressure Casing', material: 'Forged 316L SS', offset_z: -110, color: '#6366f1' }
    ],
    stress_hotspots: [
      { location: 'Impeller Vane Root Hub', intensity: 0.88, description: 'Peak hydrodynamic shear stress: 142 MPa under 25 bar head' },
      { location: 'Suction Flange Throat', intensity: 0.65, description: 'Cavitation risk zone at flow rates > 14 m³/h' },
      { location: 'Shaft Seal Seating Collar', intensity: 0.42, description: 'Thermal dissipation boundary at 120°C continuous duty' }
    ]
  };

  // Canvas 3D rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let localAngle = rotationAngle;

    const render = () => {
      if (isRotating) {
        localAngle += 0.008;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const scale = 0.9 * zoomLevel;

      // Draw Grid Floor
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const gridSize = 24;
      const gridCount = 8;
      for (let i = -gridCount; i <= gridCount; i++) {
        const x1 = centerX + (i * gridSize) * Math.cos(localAngle) - (-gridCount * gridSize) * Math.sin(localAngle);
        const y1 = centerY + 140 + ((i * gridSize) * Math.sin(localAngle) + (-gridCount * gridSize) * Math.cos(localAngle)) * 0.4;
        const x2 = centerX + (i * gridSize) * Math.cos(localAngle) - (gridCount * gridSize) * Math.sin(localAngle);
        const y2 = centerY + 140 + ((i * gridSize) * Math.sin(localAngle) + (gridCount * gridSize) * Math.cos(localAngle)) * 0.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Render Components
      const components = activeSpec.exploded_components || [];
      const currentExplodeMult = exploded ? (explodeOffset > 0 ? explodeOffset / 100 : 1.2) : 0;

      components.forEach((comp, idx) => {
        const compOffsetY = comp.offset_z * currentExplodeMult * 0.9;
        const yPos = centerY + compOffsetY + (idx - components.length / 2) * 12;

        ctx.save();
        ctx.translate(centerX, yPos);

        const radX = 65 * scale * (1 - Math.abs(idx - 2) * 0.12);
        const radY = 24 * scale * (1 - Math.abs(idx - 2) * 0.12);
        const height = (32 - Math.abs(idx - 2) * 4) * scale;

        // Gradient coloring
        let baseColor = comp.color;
        if (stressHeatmap) {
          const intensity = 0.3 + (idx % 3) * 0.3;
          baseColor = intensity > 0.7 ? '#ef4444' : intensity > 0.5 ? '#f59e0b' : '#38bdf8';
        }

        // Draw Cylinder Body
        ctx.fillStyle = wireframe ? 'rgba(15, 23, 42, 0.4)' : `${baseColor}22`;
        ctx.strokeStyle = wireframe ? '#38bdf8' : baseColor;
        ctx.lineWidth = wireframe ? 1.2 : 2;

        // Bottom ellipse
        ctx.beginPath();
        ctx.ellipse(0, height / 2, radX, radY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Sides
        ctx.beginPath();
        ctx.moveTo(-radX, -height / 2);
        ctx.lineTo(-radX, height / 2);
        ctx.lineTo(radX, height / 2);
        ctx.lineTo(radX, -height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Top ellipse
        ctx.beginPath();
        ctx.ellipse(0, -height / 2, radX, radY, 0, 0, Math.PI * 2);
        ctx.fillStyle = wireframe ? 'rgba(56, 189, 248, 0.1)' : `${baseColor}44`;
        ctx.fill();
        ctx.stroke();

        // Internal vanes / rib lines
        for (let a = 0; a < 6; a++) {
          const vaneAngle = localAngle + (a * Math.PI) / 3;
          const vx = Math.cos(vaneAngle) * radX * 0.8;
          const vy = Math.sin(vaneAngle) * radY * 0.8;
          ctx.beginPath();
          ctx.moveTo(vx, -height / 2 + vy * 0.3);
          ctx.lineTo(vx, height / 2 + vy * 0.3);
          ctx.strokeStyle = `${baseColor}66`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Component label when exploded
        if (exploded) {
          ctx.fillStyle = '#f8fafc';
          ctx.font = '10px Inter, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`[${idx + 1}] ${comp.name}`, radX + 18, 0);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(radX, 0);
          ctx.lineTo(radX + 14, 0);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.restore();
      });

      // Render Stress Hotspot Pin Markers
      if (stressHeatmap && activeSpec.stress_hotspots) {
        activeSpec.stress_hotspots.forEach((hs, hidx) => {
          const hAngle = localAngle + (hidx * Math.PI * 0.7);
          const hx = centerX + Math.cos(hAngle) * 70 * scale;
          const hy = centerY + (hidx - 1) * 35 * scale + Math.sin(hAngle) * 20 * scale;

          ctx.save();
          // Glowing Pulse Ring
          const pulse = Math.sin(Date.now() / 200 + hidx) * 3;
          ctx.beginPath();
          ctx.arc(hx, hy, 9 + pulse, 0, Math.PI * 2);
          ctx.fillStyle = hs.intensity > 0.7 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(245, 158, 11, 0.25)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(hx, hy, 5, 0, Math.PI * 2);
          ctx.fillStyle = hs.intensity > 0.7 ? '#ef4444' : '#f59e0b';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Hotspot Label
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px Inter, sans-serif';
          ctx.fillText(`HOTSPOT #${hidx + 1}`, hx + 10, hy - 4);
          ctx.restore();
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [wireframe, exploded, explodeOffset, stressHeatmap, isRotating, zoomLevel, activeSpec]);

  return (
    <div style={{ background: '#0b0f17', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', overflow: 'hidden' }}>
      {/* 3D Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        background: 'rgba(15, 23, 42, 0.8)',
        borderBottom: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc' }}>
            3D CAD Digital Twin Visualizer
          </span>
          <span style={{ fontSize: '11px', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px' }}>
            {activeSpec.mesh_geometry_type}
          </span>
        </div>

        {/* View Toggles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            onClick={() => setWireframe(!wireframe)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px 9px',
              fontSize: '11px',
              fontWeight: 500,
              borderRadius: '6px',
              border: wireframe ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
              background: wireframe ? 'rgba(56,189,248,0.15)' : 'rgba(255,255,255,0.04)',
              color: wireframe ? '#38bdf8' : '#cbd5e1',
              cursor: 'pointer'
            }}
          >
            <Box size={13} />
            <span>Wireframe</span>
          </button>

          <button
            onClick={() => {
              setExploded(!exploded);
              if (!exploded) setExplodeOffset(100);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px 9px',
              fontSize: '11px',
              fontWeight: 500,
              borderRadius: '6px',
              border: exploded ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.1)',
              background: exploded ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.04)',
              color: exploded ? '#c084fc' : '#cbd5e1',
              cursor: 'pointer'
            }}
          >
            <Layers size={13} />
            <span>Exploded View</span>
          </button>

          <button
            onClick={() => setStressHeatmap(!stressHeatmap)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px 9px',
              fontSize: '11px',
              fontWeight: 500,
              borderRadius: '6px',
              border: stressHeatmap ? '1px solid #f43f5e' : '1px solid rgba(255,255,255,0.1)',
              background: stressHeatmap ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.04)',
              color: stressHeatmap ? '#fb7185' : '#cbd5e1',
              cursor: 'pointer'
            }}
          >
            <Flame size={13} />
            <span>FEA Stress Radar</span>
          </button>

          <button
            onClick={() => setIsRotating(!isRotating)}
            style={{
              padding: '5px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: isRotating ? 'rgba(56,189,248,0.15)' : 'rgba(255,255,255,0.04)',
              color: isRotating ? '#38bdf8' : '#94a3b8',
              cursor: 'pointer'
            }}
            title={isRotating ? 'Pause Rotation' : 'Auto Rotate'}
          >
            <RotateCw size={13} />
          </button>

          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 0.15, 1.8))}
            style={{
              padding: '5px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              color: '#cbd5e1',
              cursor: 'pointer'
            }}
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>

          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 0.15, 0.6))}
            style={{
              padding: '5px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              color: '#cbd5e1',
              cursor: 'pointer'
            }}
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div style={{ position: 'relative', width: '100%', height: '340px', background: 'radial-gradient(circle at center, #131d2e 0%, #080d14 100%)' }}>
        <canvas
          ref={canvasRef}
          width={680}
          height={340}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />

        {/* Spatial Engineering Specs Overlay */}
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '11px',
          color: '#cbd5e1',
          display: 'flex',
          gap: '16px'
        }}>
          <div>
            <span style={{ color: '#64748b', display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Bounding Box</span>
            <strong>{activeSpec.dimensions_mm.length} × {activeSpec.dimensions_mm.width} × {activeSpec.dimensions_mm.height} mm</strong>
          </div>
          <div>
            <span style={{ color: '#64748b', display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Material</span>
            <strong style={{ color: '#38bdf8' }}>{activeSpec.material}</strong>
          </div>
          <div>
            <span style={{ color: '#64748b', display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Pressure Rating</span>
            <strong style={{ color: '#10b981' }}>{activeSpec.pressure_rating_bar} Bar (PN25)</strong>
          </div>
        </div>

        {/* Explode Slider when enabled */}
        {exploded && (
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            color: '#cbd5e1'
          }}>
            <span>Separation:</span>
            <input
              type="range"
              min="20"
              max="180"
              value={explodeOffset}
              onChange={(e) => setExplodeOffset(Number(e.target.value))}
              style={{ width: '90px', accentColor: '#a855f7' }}
            />
            <span style={{ fontWeight: 600, color: '#c084fc' }}>{explodeOffset}%</span>
          </div>
        )}
      </div>

      {/* Hotspots Breakdown */}
      {stressHeatmap && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.04)', borderTop: '1px solid rgba(239, 68, 68, 0.15)' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#f87171', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={14} />
            <span>Finite Element Analysis (FEA) Stress & Thermal Hotspots:</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
            {activeSpec.stress_hotspots.map((hs, i) => (
              <div key={i} style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '8px 10px', fontSize: '11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ color: '#f1f5f9' }}>{hs.location}</strong>
                  <span style={{ color: hs.intensity > 0.7 ? '#ef4444' : '#f59e0b', fontWeight: 600 }}>{Math.round(hs.intensity * 100)}% Stress</span>
                </div>
                <div style={{ color: '#94a3b8', fontSize: '10px', lineHeight: 1.4 }}>{hs.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
