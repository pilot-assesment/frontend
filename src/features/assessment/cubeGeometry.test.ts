import { describe, expect, it } from 'vitest';
import { faceForNormal, faceNormals, orientVector, turnVector } from './cubeGeometry';
import { FACES, generate, rotate, seeded } from './generators';
import { defaultAssessmentConfig } from './config';
import { AssessmentRun } from './session';
import type { Direction } from './types';

describe('guided cube uses the same physical turns as the answer key', () => {
  it('rotates the front toward the top/right and keeps points on a rigid cube', () => {
    expect(turnVector([0, 0, 1], 'up', .5)[1]).toBeCloseTo(Math.SQRT1_2);
    expect(turnVector([0, 0, 1], 'right', .5)[0]).toBeCloseTo(Math.SQRT1_2);
    for (const direction of ['up', 'down', 'left', 'right'] as Direction[]) {
      for (const f of FACES) expect(faceForNormal(turnVector(faceNormals[f], direction))).toBe(rotate(f, direction));
      const corner = turnVector([1, -1, 1], direction, .37);
      expect(corner.reduce((sum, n) => sum + n * n, 0)).toBeCloseTo(3);
    }
  });
  it('matches every prefix and final answer across generated mixed-axis sequences', () => {
    for (let seed = 0; seed < 20; seed++) for (const q of generate(defaultAssessmentConfig('spatial-orientation-iii'), seeded(seed))) {
      let face = q.initialFace!;
      q.rotations!.forEach((direction, index) => {
        face = rotate(face, direction);
        expect(faceForNormal(orientVector(faceNormals[q.initialFace!], q.rotations!.slice(0, index + 1)))).toBe(face);
      });
      expect(String(FACES.indexOf(face) + 1)).toBe(q.fields![0].expected);
    }
  });
  it('keeps assisted practice opt-in and leaves tasks and reference timings unchanged', () => {
    const config = defaultAssessmentConfig('spatial-orientation-iii');
    const standard = new AssessmentRun(config, seeded(11));
    const assisted = new AssessmentRun(config, seeded(11), { cubeVisualAid: true });
    expect(standard.cubeVisualAid).toBe(false);
    expect(assisted.cubeVisualAid).toBe(true);
    expect(assisted.questions).toEqual(standard.questions);
    expect(assisted.config).toEqual(standard.config);
    expect(new AssessmentRun(defaultAssessmentConfig('acoustic-memory'), seeded(11), { cubeVisualAid: true }).cubeVisualAid).toBe(false);
  });
});
