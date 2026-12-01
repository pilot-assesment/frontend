import { useEffect, useState } from 'react';
import { depth, faceCorners, faceForNormal, faceNormals, orientVector, project } from './cubeGeometry';
import type { Vector } from './cubeGeometry';
import type { Direction, Face } from './types';

export function GuidedCube({ initialFace, rotations, completedTurns, spokenWord }: {
  initialFace: Face; rotations: Direction[]; completedTurns: number; spokenWord: number;
}) {
  const [animation, setAnimation] = useState({ step: completedTurns, fraction: 1 });
  useEffect(() => {
    if (!completedTurns || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setAnimation({ step: completedTurns, fraction: 1 }); return;
    }
    const started = performance.now();
    setAnimation({ step: completedTurns, fraction: 0 });
    const timer = setInterval(() => {
      const fraction = Math.min(1, (performance.now() - started) / 360);
      setAnimation({ step: completedTurns, fraction });
      if (fraction === 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [completedTurns]);
  const turns = rotations.slice(0, completedTurns);
  const fraction = animation.step === completedTurns ? animation.fraction : 0;
  const transform = (v: Vector) => orientVector(v, turns, fraction);
  const settledNormal = orientVector(faceNormals[initialFace], turns);
  const face = faceForNormal(settledNormal);
  const markerNormal = transform(faceNormals[initialFace]), hidden = depth(markerNormal) <= .001;
  const marker = project(markerNormal);
  const visibleFaces = (Object.keys(faceNormals) as Face[])
    .map(name => ({ name, normal: transform(faceNormals[name]) }))
    .filter(f => depth(f.normal) > .001).sort((a, b) => depth(a.normal) - depth(b.normal));
  const direction = spokenWord > 0 ? rotations[spokenWord - 1] : null;
  return <figure className="guided-cube" data-turns={completedTurns} data-marked-face={face}>
    <figcaption>{direction ? direction[0].toUpperCase() + direction.slice(1) : `Start: ${initialFace}`}<small>{completedTurns} / {rotations.length} turns</small></figcaption>
    <svg viewBox="-150 -145 300 290" role="img" aria-label={`Rotating practice cube. Marked face: ${face}${hidden ? ' (hidden, dashed mark)' : ''}`}>
      {visibleFaces.map(({ name }) => <polygon key={name} points={faceCorners(name).map(v => project(transform(v)).join(',')).join(' ')} fill={name === initialFace ? '#f2c66e' : '#d5e6e5'} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>)}
      <g transform={`translate(${marker.join(' ')})`} stroke="#7e303e" strokeWidth="4" strokeLinecap="round" strokeDasharray={hidden ? '3 5' : undefined}>
        <circle r="16" fill={hidden ? '#fffdf4' : '#f2c66e'} strokeWidth="2"/><path d="M-8 0H8M0 -8V8"/>
      </g>
    </svg>
    <p>Marked face: <strong>{face}</strong>{hidden && <small>Dashed mark = hidden face</small>}</p>
  </figure>;
}
