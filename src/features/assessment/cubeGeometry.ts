import type { Direction, Face } from './types';

export type Vector = readonly [number, number, number];
export const faceNormals: Record<Face, Vector> = {
  front: [0, 0, 1], behind: [0, 0, -1], right: [1, 0, 0], left: [-1, 0, 0], top: [0, 1, 0], bottom: [0, -1, 0],
};
// Rotations act around fixed viewer axes, as in the spoken task. Positive y is up.
export function turnVector([x, y, z]: Vector, direction: Direction, fraction = 1): Vector {
  const angle = Math.PI / 2 * fraction * (direction === 'down' || direction === 'left' ? -1 : 1);
  const c = Math.cos(angle), s = Math.sin(angle);
  return direction === 'up' || direction === 'down'
    ? [x, y * c + z * s, -y * s + z * c]
    : [x * c + z * s, y, -x * s + z * c];
}
export function orientVector(vector: Vector, turns: readonly Direction[], fraction = 1): Vector {
  return turns.reduce((v, direction, i) => turnVector(v, direction, i === turns.length - 1 ? fraction : 1), vector);
}
export function faceForNormal(vector: Vector): Face {
  return (Object.keys(faceNormals) as Face[]).reduce((best, face) =>
    dot(vector, faceNormals[face]) > dot(vector, faceNormals[best]) ? face : best, 'front');
}
export const dot = (a: Vector, b: Vector) => a.reduce((sum, value, i) => sum + value * b[i], 0);
// Fixed orthographic camera: front, right and top are visible. No camera zoom.
export const project = ([x, y, z]: Vector) => [(.83205 * x - .5547 * z) * 70, (.24596 * x - .88752 * y + .36894 * z) * 70];
export const depth = (v: Vector) => dot(v, [.4924, .4609, .7386]);
export function faceCorners(face: Face): Vector[] {
  const n = faceNormals[face], axis = n.findIndex(value => value !== 0), others = [0, 1, 2].filter(i => i !== axis);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const vertex = [...n]; vertex[others[0]] = a; vertex[others[1]] = b;
    return vertex as unknown as Vector;
  });
}
