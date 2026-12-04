import React from 'react';

interface ViewCubeProps {
  camMatrix: number[]; // 3x3 view rotation matrix from Three.js
  ortho: boolean;
  onSnap: (preset: 'iso' | 'front' | 'back' | 'left' | 'right' | 'top') => void;
  onToggleOrtho: () => void;
}

export const ViewCube: React.FC<ViewCubeProps> = ({ camMatrix, ortho, onSnap, onToggleOrtho }) => {
  const m = camMatrix.length === 9 ? camMatrix : [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const r = 19;
  const cx = 29;
  const cy = 28;

  const project = (vx: number, vy: number, vz: number) => {
    const rx = m[0] * vx + m[1] * vy + m[2] * vz;
    const ry = m[3] * vx + m[4] * vy + m[5] * vz;
    const rz = m[6] * vx + m[7] * vy + m[8] * vz;
    return { x: cx + rx * r, y: cy - ry * r, z: rz };
  };

  const axes: {
    id: string;
    label: string;
    preset: 'front' | 'back' | 'left' | 'right' | 'top';
    vec: [number, number, number];
    color: string;
    positive: boolean;
  }[] = [
    { id: 'px', label: 'X', preset: 'right', vec: [1, 0, 0], color: '#e11d48', positive: true },
    { id: 'nx', label: 'L', preset: 'left', vec: [-1, 0, 0], color: '#e11d48', positive: false },
    { id: 'py', label: 'Z', preset: 'top', vec: [0, 1, 0], color: '#2563eb', positive: true },
    { id: 'pz', label: 'V', preset: 'front', vec: [0, 0, 1], color: '#16a34a', positive: true },
    { id: 'nz', label: 'H', preset: 'back', vec: [0, 0, -1], color: '#16a34a', positive: false },
  ];

  const projected = axes
    .map((a) => ({ ...a, p: project(a.vec[0], a.vec[1], a.vec[2]) }))
    .sort((a, b) => a.p.z - b.p.z);

  return (
    <div className="viewcube-wrap" id="viewcube-wrap" title="Achse anklicken zum Ausrichten">
      <svg className="viewcube-svg" id="viewcube-svg" viewBox="0 0 58 56" role="img" aria-label="3D-Ansichtswürfel">
        <circle cx={cx} cy={cy} r={22} fill="none" stroke="currentColor" strokeOpacity={0.09} strokeWidth={1} />
        {projected.map((a) => (
          <g
            key={a.id}
            className="vc-node"
            data-vc-cam={a.preset}
            onClick={() => onSnap(a.preset)}
          >
            {a.positive && (
              <line
                x1={cx}
                y1={cy}
                x2={a.p.x}
                y2={a.p.y}
                stroke={a.color}
                strokeWidth={1.6}
                strokeOpacity={0.75}
              />
            )}
            <circle
              cx={a.p.x}
              cy={a.p.y}
              r={a.positive ? 6.8 : 4.6}
              fill={a.positive ? a.color : 'var(--panel-solid)'}
              stroke={a.color}
              strokeWidth={1.3}
              opacity={a.p.z < -0.35 ? 0.45 : 1}
            />
            {a.positive && (
              <text
                x={a.p.x}
                y={a.p.y + 0.6}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize="7.4"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                style={{ pointerEvents: 'none' }}
              >
                {a.label}
              </text>
            )}
          </g>
        ))}
        <circle cx={cx} cy={cy} r={2.3} fill="var(--dim)" style={{ cursor: 'pointer' }} onClick={() => onSnap('iso')} />
      </svg>
      <span className="vc-tag" id="vc-mode-tag" title="Kamera Persp / Ortho umschalten (O)" onClick={onToggleOrtho}>
        {ortho ? 'ORTHO' : 'PERSP'}
      </span>
    </div>
  );
};
