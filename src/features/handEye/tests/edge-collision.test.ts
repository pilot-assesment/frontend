import { describe, expect, it } from 'vitest';
import defaults from '../default-config.json';
import type { PhysicsConfig } from '../types';
import type { PhysicsState } from '../engine/physics';
import { ballWorldPosition, boardHalfThickness, createPhysics, stepPhysics } from '../engine/physics';

const config: PhysicsConfig = { ...defaults.physics, ballTorqueInfluence: 0 };
const dt = 1 / config.fixedStepHz;
const halfLength = config.boardLength / 2;
const halfThickness = boardHalfThickness(config);
const radius = config.ballRadius;
const endsAndFaces = [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const;

function worldVector(x: number, normal: number, angle: number) {
  return { x: x * Math.cos(angle) + normal * Math.sin(angle), y: x * Math.sin(angle) - normal * Math.cos(angle) };
}

function airborneAt(x: number, normal: number, vx: number, vn: number, angle = 0): PhysicsState {
  const state = createPhysics(config, () => 0.5);
  const point = worldVector(x, normal, angle);
  const velocity = worldVector(vx, vn, angle);
  state.angle = angle;
  state.ballState = 'airborne';
  state.worldX = point.x; state.worldY = point.y;
  state.worldVX = velocity.x; state.worldVY = velocity.y;
  return state;
}

/** Independent finite-rectangle distance, including its rounded disk contact corners. */
function contactGeometry(state: PhysicsState) {
  const point = ballWorldPosition(state, config);
  const cos = Math.cos(state.angle), sin = Math.sin(state.angle);
  const x = point.x * cos + point.y * sin;
  const normal = point.x * sin - point.y * cos;
  const closestX = Math.max(-halfLength, Math.min(halfLength, x));
  const closestNormal = Math.max(-halfThickness, Math.min(halfThickness, normal));
  const dx = x - closestX, dn = normal - closestNormal;
  const distance = Math.hypot(dx, dn);
  const closest = worldVector(closestX, closestNormal, state.angle);
  const outward = worldVector(dx / Math.max(distance, 1e-12), dn / Math.max(distance, 1e-12), state.angle);
  const surfaceVX = -state.angularVelocity * closest.y;
  const surfaceVY = state.angularVelocity * closest.x;
  const separatingSpeed = (state.worldVX - surfaceVX) * outward.x + (state.worldVY - surfaceVY) * outward.y;
  return { distance, separatingSpeed };
}

describe('finite plank edge collision regressions', () => {
  it.each(endsAndFaces)('rebounds at end %s, face %s when the centre is beyond the tip but the disk overlaps its corner', (end, side) => {
    const dx = radius * 0.3;
    const height = halfThickness + Math.sqrt(radius ** 2 - dx ** 2) + 0.005;
    const state = airborneAt(end * (halfLength + dx), side * height, 0, -side * 2);
    expect(contactGeometry(state).distance).toBeGreaterThan(radius);
    stepPhysics(state, config, dt);
    const contact = contactGeometry(state);
    expect(contact.distance).toBeGreaterThanOrEqual(radius - 1e-6);
    expect(contact.separatingSpeed).toBeGreaterThan(0);
    expect(state.worldVX * end).toBeGreaterThan(0);
  });

  it.each(endsAndFaces)('corrects a shallow existing corner overlap at end %s, face %s', (end, side) => {
    const dx = radius * 0.3;
    const height = halfThickness + Math.sqrt(radius ** 2 - dx ** 2) - 0.002;
    const state = airborneAt(end * (halfLength + dx), side * height, 0, -side);
    expect(contactGeometry(state).distance).toBeLessThan(radius);
    stepPhysics(state, config, dt);
    expect(contactGeometry(state).distance).toBeGreaterThanOrEqual(radius - 1e-6);
  });

  it.each(endsAndFaces)('recovers a shallow face overlap near end %s, face %s', (end, side) => {
    const state = airborneAt(end * (halfLength - 0.05), side * (halfThickness + radius - 0.002), 0, -side * 0.2);
    stepPhysics(state, config, dt);
    expect(contactGeometry(state).distance).toBeGreaterThanOrEqual(radius - 1e-6);
  });

  it.each(endsAndFaces)('detects a tilted moving tip sweeping into the disk at end %s, face %s', (end, side) => {
    const dx = radius * 0.3;
    const height = halfThickness + Math.sqrt(radius ** 2 - dx ** 2) + 0.004;
    const state = airborneAt(end * (halfLength + dx), side * height, 0, 0, 0.55);
    state.angularVelocity = -end * side * config.maxAngularVelocity;
    stepPhysics(state, config, dt);
    const contact = contactGeometry(state);
    expect(contact.distance).toBeGreaterThanOrEqual(radius - 1e-6);
    expect(contact.separatingSpeed).toBeGreaterThan(0);
  });

  it.each(endsAndFaces)('sweeps a fast disk through end %s, face %s without tunnelling to the far side', (end, side) => {
    const angle = 0.4;
    const state = airborneAt(end * (halfLength + radius * 0.2), side * (halfThickness + radius + 0.5), 0, -side * 400, angle);
    stepPhysics(state, config, dt);
    const initialOutward = worldVector(0, side, angle);
    const outwardSpeed = state.worldVX * initialOutward.x + state.worldVY * initialOutward.y;
    expect(outwardSpeed).toBeGreaterThan(0);
    expect(contactGeometry(state).distance).toBeGreaterThanOrEqual(radius - 1e-6);
  });

  it.each([1, -1])('keeps repeated small hops near end %s outside the slab on every step', end => {
    const state = createPhysics(config, () => 0.5);
    for (let hop = 0; hop < 3; hop++) {
      state.ballState = 'airborne';
      state.worldX = end * (halfLength - 0.05);
      state.worldY = -(halfThickness + radius + 0.002);
      state.worldVX = 0; state.worldVY = 2;
      let reboundSeen = false;
      for (let tick = 0; tick < 300; tick++) {
        const fell = stepPhysics(state, config, dt);
        expect(fell).toBe(false);
        expect(contactGeometry(state).distance).toBeGreaterThanOrEqual(radius - 1e-6);
        if (state.worldVY < 0) reboundSeen = true;
        if ((state as PhysicsState).ballState === 'onBoard') break;
      }
      expect(reboundSeen).toBe(true);
      expect(state.ballState).toBe('onBoard');
    }
  });

  it.each([1, -1])('allows a genuine miss beyond end %s without a phantom bounce', end => {
    const state = airborneAt(end * (halfLength + radius + 0.05), halfThickness + radius + 0.05, 0, -2);
    for (let tick = 0; tick < 80; tick++) {
      stepPhysics(state, config, dt);
      expect(state.worldVX).toBeCloseTo(0, 10);
    }
    expect(state.worldY).toBeGreaterThan(halfThickness + radius);
    expect(state.worldVY).toBeCloseTo(2 + 80 * config.gravity * dt, 8);
    expect(contactGeometry(state).distance).toBeGreaterThan(radius);
  });
});
