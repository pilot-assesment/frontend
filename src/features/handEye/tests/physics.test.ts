import { describe, expect, it } from 'vitest';
import defaults from '../default-config.json';
import type { PhysicsConfig } from '../types';
import { applyBoardImpulse, ballWorldPosition, boardHalfThickness, createPhysics, dropBall, stepPhysics } from '../engine/physics';

const config: PhysicsConfig = defaults.physics;
const dt = 1 / config.fixedStepHz;
const contactOffset = config.ballRadius + boardHalfThickness(config);

describe('fixed-step board and ball physics', () => {
  it('drops vertically, visibly bounces, and eventually settles without a fall', () => {
    const state = createPhysics(config, () => 0.5);
    expect(state.ballState).toBe('dropping');
    expect(state.worldY).toBeLessThan(-contactOffset);
    let falls = 0;
    let rebounded = false;
    for (let i = 0; i < 1000; i++) {
      falls += Number(stepPhysics(state, config, dt));
      if (state.ballState === 'airborne' && state.worldVY < 0) rebounded = true;
      if (rebounded && state.ballState === 'onBoard') break;
    }
    expect(rebounded).toBe(true);
    expect(state.ballState).toBe('onBoard');
    expect(falls).toBe(0);
    expect(ballWorldPosition(state, config).y).toBeCloseTo(-contactOffset);
  });

  it('accelerates down a tilted plank and includes the ball torque on the board', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'onBoard'; state.angle = 0.12; state.position = 1;
    stepPhysics(state, config, dt);
    expect(state.velocity).toBeGreaterThan(0);
    expect(state.position).toBeGreaterThan(1);
    expect(state.angularVelocity).toBeGreaterThan(0);
  });

  it('one clockwise impulse changes speed immediately but lets physics move the angle', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'awaitingRespawn';
    applyBoardImpulse(state, config, 1);
    expect(state.angularVelocity).toBe(config.playerImpulse);
    expect(state.angle).toBe(0);
    stepPhysics(state, config, dt);
    expect(state.angle).toBeGreaterThan(0);
    expect(state.angle).toBeLessThan(config.playerImpulse * dt);
    const speed = state.angularVelocity;
    stepPhysics(state, config, dt);
    expect(state.angularVelocity).toBeLessThan(speed);
    expect(state.angularVelocity).toBeGreaterThan(0);
  });

  it('friction slows a ball on a stationary horizontal plank', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'onBoard'; state.velocity = 1;
    stepPhysics(state, { ...config, ballTorqueInfluence: 0 }, dt);
    expect(state.velocity).toBeLessThan(1);
    expect(state.velocity).toBeGreaterThan(0);
  });

  it.each([1, -1])('permits multiple complete turns in direction %s while capping angular speed', direction => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'awaitingRespawn';
    for (let i = 0; i < 2000; i++) {
      applyBoardImpulse(state, config, direction);
      stepPhysics(state, config, dt);
      expect(Math.abs(state.angularVelocity)).toBeLessThanOrEqual(config.maxAngularVelocity);
      expect(Number.isFinite(state.angle)).toBe(true);
    }
    expect(state.angle * direction).toBeGreaterThan(2 * Math.PI);
  });

  it('emits one edge fall and remains ballistic until it is irrecoverably below the board', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'onBoard'; state.position = config.boardLength / 2 - 0.001; state.velocity = 2;
    expect(stepPhysics(state, config, dt)).toBe(true);
    const startY = state.worldY;
    let duplicateFalls = 0;
    for (let i = 0; i < 600; i++) duplicateFalls += Number(stepPhysics(state, config, dt));
    expect(duplicateFalls).toBe(0);
    expect(state.worldY).toBeGreaterThan(startY);
    expect(state.ballState).toBe('awaitingRespawn');
  });

  it('respawns vertically while preserving board angle and angular velocity', () => {
    const state = createPhysics(config, () => 0.2);
    state.angle = -0.18; state.angularVelocity = 0.4; state.ballState = 'falling';
    dropBall(state, config, () => 0.75);
    expect(state.angle).toBe(-0.18);
    expect(state.angularVelocity).toBe(0.4);
    expect(state.ballState).toBe('dropping');
    expect(state.velocity).toBe(0);
    expect(state.worldVX).toBe(0);
    expect(state.worldVY).toBe(0);
    const contactX = state.position * Math.cos(state.angle) + contactOffset * Math.sin(state.angle);
    const contactY = state.position * Math.sin(state.angle) - contactOffset * Math.cos(state.angle);
    // Spawns include a tiny normal clearance to avoid starting inside a face.
    expect(state.worldX).toBeCloseTo(contactX, 7);
    expect(contactY - state.worldY).toBeGreaterThanOrEqual(config.dropHeight - 1e-10);
  });

  it.each([Math.PI / 2, -Math.PI / 2, Math.PI, Math.PI * 2 + 0.3])('spawns outside the board at angle %s', angle => {
    const state = createPhysics(config, () => 0.5);
    state.angle = angle;
    dropBall(state, config, () => 0.75);
    const signedDistance = state.worldX * Math.sin(angle) - state.worldY * Math.cos(angle);
    const projected = state.worldX * Math.cos(angle) + state.worldY * Math.sin(angle);
    expect(Math.abs(signedDistance) >= contactOffset - 1e-9 || Math.abs(projected) > config.boardLength / 2).toBe(true);
    expect(state.worldY).toBeLessThan(0);
  });

  it('rebounds when the board sweeps upward through a dropping ball', () => {
    const state = createPhysics(config, () => 0.5);
    state.angle = 0; state.angularVelocity = -1;
    state.worldX = 2; state.worldY = -contactOffset - 0.005;
    state.worldVY = 0;
    expect(stepPhysics(state, config, dt)).toBe(false);
    expect(state.ballState).toBe('airborne');
    expect(state.worldVY).toBeLessThan(0);
  });

  it.each<[number, 1 | -1]>([[0, 1], [Math.PI, -1]])('bounces off the upward-facing side at angle %s', (angle, side) => {
    const state = createPhysics(config, () => 0.5);
    state.angle = angle;
    state.contactSide = side;
    state.ballState = 'airborne';
    state.worldX = 0; state.worldY = -contactOffset - 0.002;
    state.worldVX = 0; state.worldVY = 2;
    expect(stepPhysics(state, config, dt)).toBe(false);
    expect(state.ballState).toBe('airborne');
    expect(state.worldVY).toBeLessThan(0);
    expect(state.contactSide).toBe(side);
    expect(state.worldVY).toBeCloseTo(-(config.ballRestitution ?? 0.45) * (2 + config.gravity * dt), 8);
  });

  it('does not apply a second bounce while an airborne ball is moving away from the face', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'airborne';
    state.worldX = 0; state.worldY = -contactOffset;
    state.worldVX = 0; state.worldVY = -2;
    expect(stepPhysics(state, config, dt)).toBe(false);
    expect(state.worldVY).toBeCloseTo(-2 + config.gravity * dt, 8);
    expect(state.ballState).toBe('airborne');
  });

  it('counts an unrecoverable airborne ball once after it clears the full board rotation envelope', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'airborne';
    state.worldY = config.boardLength / 2 + contactOffset + 0.01;
    state.worldVY = 1;
    expect(stepPhysics(state, config, dt)).toBe(true);
    expect(state.ballState).toBe('awaitingRespawn');
    for (let i = 0; i < 10; i++) expect(stepPhysics(state, config, dt)).toBe(false);
  });

  it('allows an already counted edge fall to rebound without counting another fall', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'falling';
    state.worldX = 0; state.worldY = -contactOffset - 0.002;
    state.worldVX = 0; state.worldVY = 3;
    expect(stepPhysics(state, config, dt)).toBe(false);
    expect(state.worldVY).toBeLessThan(0);
    expect(state.ballState).toBe('falling');
  });

  it('supports the underside of an inverted board but releases a ball on its unsupported face', () => {
    const supported = createPhysics(config, () => 0.5);
    supported.angle = Math.PI; supported.contactSide = -1; supported.ballState = 'onBoard';
    expect(stepPhysics(supported, config, dt)).toBe(false);
    expect(supported.ballState).toBe('onBoard');
    expect(ballWorldPosition(supported, config).y).toBeCloseTo(-contactOffset);

    const unsupported = createPhysics(config, () => 0.5);
    unsupported.angle = Math.PI; unsupported.contactSide = 1; unsupported.ballState = 'onBoard';
    expect(stepPhysics(unsupported, config, dt)).toBe(false);
    expect(unsupported.ballState).toBe('airborne');
  });

  it.each([1, -1])('an off-centre impulse %s releases the ball instead of gluing it to the plank', direction => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'onBoard'; state.position = 2;
    const before = ballWorldPosition(state, config);
    applyBoardImpulse(state, config, direction);
    expect(state.ballState).toBe('airborne');
    expect(state.worldX).toBeCloseTo(before.x);
    expect(state.worldY).toBeCloseTo(before.y);
    if (direction < 0) expect(state.worldVY).toBeLessThan(0);
  });

  it('keeps the ball nearly one segment wide without collapsing central spawn spread', () => {
    const segmentWidth = config.boardLength / 7;
    expect(2 * config.ballRadius / segmentWidth).toBeCloseTo(0.9);
    const left = createPhysics(config, () => 0);
    const right = createPhysics(config, () => 1);
    expect(left.position).toBeCloseTo(-segmentWidth * 0.4);
    expect(right.position).toBeCloseTo(segmentWidth * 0.4);
  });

  it('reverses a centred impulse exactly without teleporting the angle or ball', () => {
    const state = createPhysics(config, () => 0.5);
    state.ballState = 'onBoard';
    applyBoardImpulse(state, config, 1);
    expect(state.velocity).toBeLessThan(0);
    applyBoardImpulse(state, config, -1);
    expect(state.angularVelocity).toBe(0);
    expect(state.velocity).toBeCloseTo(0);
    expect(state.position).toBe(0);
    expect(state.angle).toBe(0);
  });
});
