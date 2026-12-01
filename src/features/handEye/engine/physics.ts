import type { BallState, PhysicsConfig } from '../types';

export interface PhysicsState {
  angle: number; angularVelocity: number;
  position: number; velocity: number; ballState: BallState;
  contactSide: 1 | -1;
  worldX: number; worldY: number; worldVX: number; worldVY: number;
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const SETTLING_SPEED = 0.25;
const CONTACT_EPSILON = 1e-8;
export const boardHalfThickness = (config: PhysicsConfig): number => config.boardLength * 25 / 1440;

/** Coordinates use screen orientation: +x right, +y down, +angle clockwise. */
export function createPhysics(config: PhysicsConfig, random: () => number): PhysicsState {
  const state: PhysicsState = {
    angle: 0, angularVelocity: 0, position: 0, velocity: 0,
    ballState: 'dropping', contactSide: 1, worldX: 0, worldY: 0, worldVX: 0, worldVY: 0,
  };
  dropBall(state, config, random);
  return state;
}

/** Resets only the ball, above the upward-facing side of the central segment. */
export function dropBall(state: PhysicsState, config: PhysicsConfig, random: () => number): void {
  const centralHalfWidth = config.boardLength / 14 * 0.8;
  state.position = (random() * 2 - 1) * centralHalfWidth;
  state.velocity = 0;
  state.contactSide = Math.cos(state.angle) >= 0 ? 1 : -1;
  const offset = state.contactSide * (config.ballRadius + boardHalfThickness(config) + CONTACT_EPSILON);
  state.ballState = 'dropping';
  state.worldX = state.position * Math.cos(state.angle) + offset * Math.sin(state.angle);
  state.worldY = state.position * Math.sin(state.angle) - offset * Math.cos(state.angle) - config.dropHeight;
  state.worldVX = 0;
  state.worldVY = 0;
}

export function ballWorldPosition(state: PhysicsState, config: PhysicsConfig): { x: number; y: number } {
  if (state.ballState !== 'onBoard') return { x: state.worldX, y: state.worldY };
  const offset = state.contactSide * (config.ballRadius + boardHalfThickness(config));
  return {
    x: state.position * Math.cos(state.angle) + offset * Math.sin(state.angle),
    y: state.position * Math.sin(state.angle) - offset * Math.cos(state.angle),
  };
}

/** Convert constrained motion into world velocity without inventing a launch speed. */
function leaveBoard(state: PhysicsState, config: PhysicsConfig, angularVelocity = state.angularVelocity): void {
  const world = ballWorldPosition(state, config);
  const offset = state.contactSide * (config.ballRadius + boardHalfThickness(config));
  const tangentVelocity = state.velocity + offset * angularVelocity;
  const normalVelocity = -state.position * angularVelocity;
  const cos = Math.cos(state.angle), sin = Math.sin(state.angle);
  state.worldX = world.x;
  state.worldY = world.y;
  state.worldVX = tangentVelocity * cos + normalVelocity * sin;
  state.worldVY = tangentVelocity * sin - normalVelocity * cos;
  state.ballState = 'airborne';
}

/** One distinct key press changes angular speed. Moving the surface can launch the ball. */
export function applyBoardImpulse(state: PhysicsState, config: PhysicsConfig, direction: number): void {
  const previousSpeed = state.angularVelocity;
  state.angularVelocity = clamp(previousSpeed + direction * config.playerImpulse, config.maxAngularVelocity);
  if (state.ballState !== 'onBoard') return;

  const change = state.angularVelocity - previousSpeed;
  const relativeNormalSpeed = state.contactSide * state.position * change;
  const restitution = config.ballRestitution ?? 0.45;
  if (relativeNormalSpeed > CONTACT_EPSILON || -relativeNormalSpeed * restitution > SETTLING_SPEED) {
    leaveBoard(state, config, previousSpeed);
    if (relativeNormalSpeed < 0) {
      const impulse = -(1 + restitution) * relativeNormalSpeed * state.contactSide;
      state.worldVX += impulse * Math.sin(state.angle);
      state.worldVY -= impulse * Math.cos(state.angle);
    }
  } else {
    const offset = state.contactSide * (config.ballRadius + boardHalfThickness(config));
    state.velocity -= config.rollingFactor * offset * change;
  }
}

/** Required outward surface acceleration. A negative value requires losing contact. */
function supportAcceleration(state: PhysicsState, config: PhysicsConfig, angularAcceleration: number, angle = state.angle): number {
  const clearance = config.ballRadius + boardHalfThickness(config);
  return state.contactSide * (config.gravity * Math.cos(angle)
    - 2 * state.velocity * state.angularVelocity - state.position * angularAcceleration)
    - clearance * state.angularVelocity ** 2;
}

/** Closest point on the finite slab, including its short ends and all four corners. */
function boardContact(state: PhysicsState, config: PhysicsConfig, angle: number) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const localX = state.worldX * cos + state.worldY * sin;
  const localY = -state.worldX * sin + state.worldY * cos;
  const halfLength = config.boardLength / 2;
  const halfThickness = boardHalfThickness(config);
  let closestX = clamp(localX, halfLength);
  let closestY = clamp(localY, halfThickness);
  let normalX = localX - closestX;
  let normalY = localY - closestY;
  let distance = Math.hypot(normalX, normalY);
  if (distance > CONTACT_EPSILON) {
    normalX /= distance;
    normalY /= distance;
  } else if (halfLength - Math.abs(localX) < halfThickness - Math.abs(localY)) {
    normalX = Math.sign(localX) || 1;
    normalY = 0;
    closestX = normalX * halfLength;
    distance = Math.abs(localX) - halfLength;
  } else {
    normalX = 0;
    normalY = Math.sign(localY) || -state.contactSide;
    closestY = normalY * halfThickness;
    distance = Math.abs(localY) - halfThickness;
  }
  return {
    separation: distance - config.ballRadius,
    normalX: normalX * cos - normalY * sin,
    normalY: normalX * sin + normalY * cos,
    contactX: closestX * cos - closestY * sin,
    contactY: closestX * sin + closestY * cos,
    position: localX,
    faceSide: normalX === 0 ? -normalY : 0,
  };
}

function advanceAirborne(state: PhysicsState, config: PhysicsConfig, dt: number, startAngle: number, angularAcceleration: number): void {
  state.worldVY += config.gravity * dt;
  const cornerRadius = Math.hypot(config.boardLength / 2, boardHalfThickness(config));
  let elapsed = 0;
  while (true) {
    const angle = startAngle + state.angularVelocity * elapsed;
    const contact = boardContact(state, config, angle);
    if (contact.separation <= CONTACT_EPSILON) {
      // Repair overlap even when separating, without adding another bounce impulse.
      const correction = Math.max(0, -contact.separation) + CONTACT_EPSILON;
      state.worldX += contact.normalX * correction;
      state.worldY += contact.normalY * correction;
      const relativeSpeed = (state.worldVX + state.angularVelocity * contact.contactY) * contact.normalX
        + (state.worldVY - state.angularVelocity * contact.contactX) * contact.normalY;
      if (relativeSpeed < 0) {
        const reboundSpeed = -relativeSpeed * (config.ballRestitution ?? 0.45);
        const impulse = reboundSpeed - relativeSpeed;
        state.worldVX += impulse * contact.normalX;
        state.worldVY += impulse * contact.normalY;
        if (state.ballState !== 'falling') state.ballState = 'airborne';
        if (contact.faceSide !== 0) {
          state.contactSide = contact.faceSide as 1 | -1;
          state.position = contact.position;
          const offset = state.contactSide * (config.ballRadius + boardHalfThickness(config));
          state.velocity = state.worldVX * Math.cos(angle) + state.worldVY * Math.sin(angle) - offset * state.angularVelocity;
          if (reboundSpeed <= SETTLING_SPEED && supportAcceleration(state, config, angularAcceleration, angle) > 0) {
            state.ballState = 'onBoard';
            return;
          }
        }
      }
    }
    const remaining = dt - elapsed;
    if (remaining <= 0) return;
    // Far from the slab, separation / relative speed is a safe advance. Near a
    // contact, bound relative travel to 1/16 of the radius so neither the ball
    // nor a rotating tip can cross the slab between overlap checks.
    const speedBound = Math.hypot(state.worldVX, state.worldVY) + Math.abs(state.angularVelocity) * cornerRadius;
    const travel = Math.max(contact.separation, config.ballRadius / 16);
    const step = speedBound > 0 ? Math.min(remaining, travel / speedBound) : remaining;
    state.worldX += state.worldVX * step;
    state.worldY += state.worldVY * step;
    elapsed = Math.min(dt, elapsed + step);
  }
}

/** One fixed semi-implicit Euler step; returns true once when a ball is lost. */
export function stepPhysics(state: PhysicsState, config: PhysicsConfig, dt: number): boolean {
  const oldAngularVelocity = state.angularVelocity;
  const startAngle = state.angle;
  const world = ballWorldPosition(state, config);
  const ballTorque = state.ballState === 'onBoard'
    ? config.ballTorqueInfluence * world.x / (config.boardLength / 2) : 0;
  state.angularVelocity = clamp(
    (state.angularVelocity + ballTorque * dt) * Math.exp(-config.boardDamping * dt),
    config.maxAngularVelocity,
  );
  state.angle += state.angularVelocity * dt;
  const angularAcceleration = (state.angularVelocity - oldAngularVelocity) / dt;
  const sin = Math.sin(state.angle);
  const clearance = config.ballRadius + boardHalfThickness(config);

  if (state.ballState === 'onBoard') {
    if (supportAcceleration(state, config, angularAcceleration) <= 0) {
      leaveBoard(state, config);
      return false;
    }
    const offset = state.contactSide * clearance;
    const acceleration = config.rollingFactor * (config.gravity * sin - offset * angularAcceleration)
      + state.position * state.angularVelocity ** 2;
    state.velocity = (state.velocity + acceleration * dt) * Math.exp(-config.ballFriction * dt);
    state.position += state.velocity * dt;
    if (Math.abs(state.position) > config.boardLength / 2) {
      leaveBoard(state, config);
      state.ballState = 'falling';
      return true;
    }
    return false;
  }
  if (state.ballState === 'awaitingRespawn') return false;

  advanceAirborne(state, config, dt, startAngle, angularAcceleration);

  // Below the full rotation envelope, a downward-moving ball cannot be recovered.
  if (state.worldY > config.boardLength / 2 + clearance && state.worldVY > 0 && (state as PhysicsState).ballState !== 'onBoard') {
    const newFall = state.ballState === 'airborne';
    state.ballState = 'awaitingRespawn';
    return newFall;
  }
  return false;
}
