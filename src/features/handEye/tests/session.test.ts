// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import defaults from '../default-config.json';
import type { GameSnapshot, HandEyeConfig, ModeResult, SessionController } from '../types';
import { createSession } from '../engine';

describe('browser session adapter', () => {
  let now: number;
  let frames: Map<number, FrameRequestCallback>;
  let nextId: number;
  let canvas: HTMLCanvasElement;
  let snapshots: GameSnapshot[];
  let controller: SessionController | undefined;
  let disconnect: ReturnType<typeof vi.fn>;
  let finish: ReturnType<typeof vi.fn<(result: ModeResult) => void>>;

  beforeEach(() => {
    now = 0; frames = new Map(); nextId = 1; snapshots = [];
    disconnect = vi.fn(); finish = vi.fn();
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => { const id = nextId++; frames.set(id, callback); return id; }));
    vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => { frames.delete(id); }));
    vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = disconnect; });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    const context = {
      setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(), save: vi.fn(), restore: vi.fn(),
      translate: vi.fn(), scale: vi.fn(), rotate: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(),
      lineTo: vi.fn(), closePath: vi.fn(), fill: vi.fn(), stroke: vi.fn(), ellipse: vi.fn(),
      strokeRect: vi.fn(), fillText: vi.fn(), arc: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 960, height: 460 } as DOMRect);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    canvas = document.createElement('canvas');
    document.body.append(canvas);
  });

  afterEach(() => {
    controller?.destroy(); controller = undefined;
    document.body.replaceChildren();
    vi.restoreAllMocks(); vi.unstubAllGlobals();
  });

  function start(mode: 'normal' | 'concentration' = 'normal'): void {
    controller = createSession(canvas, {
      config: defaults as HandEyeConfig, mode, difficulty: 6,
      onSnapshot: snapshot => snapshots.push(snapshot), onFinish: finish,
    });
    controller.start();
  }
  function frame(at: number): void {
    now = at;
    const pending = [...frames.values()]; frames.clear();
    pending.forEach(callback => callback(at));
  }
  function key(type: 'keydown' | 'keyup', code: string, repeat = false): KeyboardEvent {
    const event = new KeyboardEvent(type, { code, repeat, bubbles: true, cancelable: true });
    window.dispatchEvent(event);
    return event;
  }

  it('emits ready then running snapshots and prevents game keys from activating menus', () => {
    start();
    expect(snapshots[0].lifecycle).toBe('ready');
    expect(snapshots[1].lifecycle).toBe('running');
    expect(key('keydown', 'Space').defaultPrevented).toBe(true);
    expect(key('keydown', 'KeyP').defaultPrevented).toBe(true);
    expect(key('keydown', 'KeyW').defaultPrevented).toBe(true);
    expect(key('keydown', 'KeyQ').defaultPrevented).toBe(false);
    expect(key('keydown', 'KeyZ').defaultPrevented).toBe(false);
    expect(frames.size).toBe(1);
  });

  it('automatically pauses on blur and requires explicit resume with no stuck keys', () => {
    start(); key('keydown', 'KeyP'); frame(200);
    now = 250;
    window.dispatchEvent(new Event('blur'));
    expect(snapshots.at(-1)).toMatchObject({ lifecycle: 'paused', elapsed: 0.25 });
    expect(frames.size).toBe(0);
    window.dispatchEvent(new Event('focus'));
    expect(snapshots.at(-1)?.lifecycle).toBe('paused');
    now = 10_000;
    controller!.resume(); frame(10_200);
    expect(snapshots.at(-1)?.lifecycle).toBe('running');
    expect(snapshots.at(-1)?.elapsed).toBeCloseTo(0.45);
  });

  it('pauses hidden documents and refuses resume until the document is visible', () => {
    start(); frame(100);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(snapshots.at(-1)?.lifecycle).toBe('paused');
    controller!.resume();
    expect(frames.size).toBe(0);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(snapshots.at(-1)?.lifecycle).toBe('paused');
    controller!.resume();
    expect(snapshots.at(-1)?.lifecycle).toBe('running');
  });

  it('simultaneously accepts balancing and colour keys while repeated answers cannot score again', () => {
    start('concentration');
    for (let at = 1000; at <= 4000; at += 1000) frame(at);
    expect(snapshots.at(-1)?.stimulus).toEqual({ side: 'left', color: 'red' });
    key('keydown', 'KeyP');
    key('keydown', 'KeyW');
    now = 4100;
    key('keydown', 'KeyR');
    expect(snapshots.at(-1)?.stimulus).toBeNull();
    const count = snapshots.length;
    key('keydown', 'KeyR', true);
    expect(snapshots.length).toBe(count);
    key('keyup', 'KeyP'); key('keyup', 'KeyW'); key('keyup', 'KeyR');
    frame(4200);
    expect(snapshots.at(-1)?.lifecycle).toBe('running');
  });

  it('throttles ordinary HUD updates while still publishing immediate lifecycle events', () => {
    start();
    snapshots = [];
    for (let at = 10; at <= 100; at += 10) frame(at);
    expect(snapshots.length).toBe(1);
    now = 110;
    controller!.pause();
    expect(snapshots.length).toBe(2);
    expect(snapshots.at(-1)?.lifecycle).toBe('paused');
  });

  it('sizes for high DPI and removes all listeners, observers and frames on destroy', () => {
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 });
    start();
    expect(canvas.width).toBe(1920);
    expect(canvas.height).toBe(920);
    const count = snapshots.length;
    controller!.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(frames.size).toBe(0);
    expect(key('keydown', 'Space').defaultPrevented).toBe(false);
    window.dispatchEvent(new Event('blur'));
    document.dispatchEvent(new Event('visibilitychange'));
    frame(1000);
    controller!.start(); controller!.resume(); controller!.pause();
    expect(snapshots.length).toBe(count);
    expect(finish).not.toHaveBeenCalled();
  });

  it('publishes interruption after a long frame without a finish callback', () => {
    start(); frame(100); frame(2500);
    expect(snapshots.at(-1)?.lifecycle).toBe('interrupted');
    expect(frames.size).toBe(0);
    expect(finish).not.toHaveBeenCalled();
  });
});
