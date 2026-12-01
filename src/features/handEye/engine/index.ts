import type { SessionController, SessionOptions } from '../types';
import { GAME_KEYS, HandEyeCore } from './core';
import { CanvasRenderer } from './renderer';

export { HandEyeCore } from './core';

export function createSession(canvas: HTMLCanvasElement, options: SessionOptions): SessionController {
  const core = new HandEyeCore(options.config, options.mode, options.difficulty);
  let destroyed = false;
  let frameId = 0;
  let finishDelivered = false;
  let lastSnapshotAt = -Infinity;
  let lastEventSignature = '';
  const renderer = new CanvasRenderer(canvas, () => { if (!destroyed) renderer.draw(core); });

  function publish(now: number, force = false): void {
    const snapshot = core.snapshot();
    const signature = [snapshot.lifecycle, snapshot.segmentIndex, snapshot.ballState, snapshot.falls,
      snapshot.respawns, snapshot.stimulus?.side, snapshot.stimulus?.color,
      core.concentration?.result.correct, core.concentration?.result.wrong, core.concentration?.result.missed].join('|');
    if (force || signature !== lastEventSignature || now - lastSnapshotAt >= 100) {
      lastEventSignature = signature;
      lastSnapshotAt = now;
      options.onSnapshot(snapshot);
    }
    if (core.lifecycle === 'finished' && !finishDelivered) {
      const result = core.result();
      if (result) { finishDelivered = true; options.onFinish(result); }
    }
  }

  function tick(now: number): void {
    frameId = 0;
    if (destroyed) return;
    core.present(now);
    renderer.draw(core);
    publish(now);
    if (!destroyed && core.lifecycle === 'running') frameId = requestAnimationFrame(tick);
  }

  function ensureFrame(): void {
    if (!destroyed && !frameId && core.lifecycle === 'running') frameId = requestAnimationFrame(tick);
  }

  function pause(): void {
    if (destroyed) return;
    const now = performance.now();
    core.pause(now);
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    renderer.draw(core);
    publish(now, true);
  }

  function onVisibility(): void { if (document.hidden) pause(); }
  function onKeyDown(event: KeyboardEvent): void {
    if (destroyed || !GAME_KEYS.has(event.code) || core.lifecycle !== 'running') return;
    event.preventDefault();
    event.stopPropagation();
    const now = performance.now();
    const changed = core.keyDown(event.code, now, event.repeat);
    if (changed || core.lifecycle !== 'running') { renderer.draw(core); publish(now, true); }
  }
  function onKeyUp(event: KeyboardEvent): void {
    if (destroyed || !GAME_KEYS.has(event.code) || core.lifecycle !== 'running') return;
    event.preventDefault();
    event.stopPropagation();
    const now = performance.now();
    core.keyUp(event.code, now);
    if (core.lifecycle !== 'running') { renderer.draw(core); publish(now, true); }
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', onVisibility);
  renderer.draw(core);
  publish(performance.now(), true);

  return {
    start() {
      if (destroyed) return;
      const now = performance.now();
      core.start(now);
      if (document.hidden) core.pause(now);
      publish(now, true);
      ensureFrame();
    },
    pause,
    resume() {
      if (destroyed || document.hidden) return;
      const now = performance.now();
      core.resume(now);
      publish(now, true);
      ensureFrame();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frameId) cancelAnimationFrame(frameId);
      core.pressed.clear();
      renderer.destroy();
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
