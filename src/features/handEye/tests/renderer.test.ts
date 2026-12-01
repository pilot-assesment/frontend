// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import defaults from '../default-config.json';
import type { HandEyeConfig, ModeId } from '../types';
import { HandEyeCore } from '../engine/core';
import { CanvasRenderer } from '../engine/renderer';

interface PaintedRect { x: number; y: number; width: number; height: number; color: string }

describe('plain canvas target feedback', () => {
  let renderer: CanvasRenderer | undefined;
  afterEach(() => { renderer?.destroy(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  function scene(mode: ModeId = 'normal', width = 960, height = 960) {
    const rectangles: PaintedRect[] = [];
    const context = {
      fillStyle: '', setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(),
      translate: vi.fn(), scale: vi.fn(), rotate: vi.fn(), beginPath: vi.fn(), arc: vi.fn(),
      stroke: vi.fn(), fill: vi.fn(), strokeRect: vi.fn(), fillText: vi.fn(),
      fillRect(x: number, y: number, width: number, height: number) {
        rectangles.push({ x, y, width, height, color: this.fillStyle });
      },
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({ width, height } as DOMRect);
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    const core = new HandEyeCore(defaults as HandEyeConfig, mode, 6, () => 0.5);
    renderer = new CanvasRenderer(document.createElement('canvas'), () => {});
    const draw = () => { rectangles.length = 0; renderer!.draw(core); return [...rectangles]; };
    return { core, context, draw };
  }

  it('changes the entire plank only on target success while preserving a distinct target', () => {
    const { core, context, draw } = scene();
    core.physics.ballState = 'onBoard';
    core.physics.position = 2;
    const outside = draw();
    core.physics.position = 0;
    const inside = draw();
    core.physics.ballState = 'dropping';
    const airborne = draw();
    // Plain scene rectangles are the background, full plank and active target.
    expect(outside).toHaveLength(3);
    expect(inside[1].color).not.toBe(outside[1].color);
    expect(airborne[1].color).toBe(outside[1].color);
    expect(inside[2].color).not.toBe(inside[1].color);
    expect(outside[2].color).not.toBe(outside[1].color);
    expect(inside[2].width).toBeCloseTo(inside[1].width / 7);
    expect(inside[1].y).toBe(-inside[1].height / 2);
    expect(context.fillText).not.toHaveBeenCalled();
  });

  it('shows the two fixed stimulus boxes only in concentration-enabled modes', () => {
    const { draw } = scene('mixed');
    const rectangles = draw();
    expect(rectangles).toHaveLength(5);
    expect(rectangles[1].width).toBe(rectangles[2].width);
    expect(rectangles[1].y).toBe(rectangles[2].y);
    expect(rectangles[1].x).toBeLessThan(rectangles[2].x);
  });

  it.each([[560, 550], [320, 266]])('keeps both plank faces and the ball visible through full turns at %i × %i', (width, height) => {
    const { core, context, draw } = scene('normal', width, height);
    core.physics.ballState = 'onBoard';
    core.physics.position = core.config.physics.boardLength / 2 - 0.1;
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5, Math.PI * 4 + 0.3]) {
      core.physics.angle = angle;
      context.translate.mockClear(); context.scale.mockClear(); context.arc.mockClear();
      const plank = draw()[1];
      const [offsetX, offsetY] = context.translate.mock.calls[0];
      const [centerX, centerY] = context.translate.mock.calls[1];
      const fit = context.scale.mock.calls[0][0];
      const visible = (x: number, y: number) => {
        expect(offsetX + (centerX + x) * fit).toBeGreaterThanOrEqual(0);
        expect(offsetX + (centerX + x) * fit).toBeLessThanOrEqual(width);
        expect(offsetY + (centerY + y) * fit).toBeGreaterThanOrEqual(0);
        expect(offsetY + (centerY + y) * fit).toBeLessThanOrEqual(height);
      };
      for (const x of [plank.x, plank.x + plank.width]) {
        for (const y of [plank.y, plank.y + plank.height]) {
          visible(x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle));
        }
      }
      const [ballX, ballY] = context.translate.mock.calls.at(-1)!;
      const radius = context.arc.mock.calls.at(-1)![2];
      visible(ballX - radius, ballY - radius);
      visible(ballX + radius, ballY + radius);
    }
  });

  it('keeps the same scale and pivot when the ball moves outside the viewport or respawns', () => {
    const { core, context, draw } = scene('normal', 560, 550);
    draw();
    const initialScales = [...context.scale.mock.calls];
    const initialPosition = context.translate.mock.calls.slice(0, 2);
    const initialRadius = context.arc.mock.calls.at(-1)![2];
    for (const ballState of ['airborne', 'falling', 'awaitingRespawn', 'dropping'] as const) {
      core.physics.ballState = ballState;
      core.physics.worldX = 30;
      core.physics.worldY = -20;
      context.scale.mockClear(); context.translate.mockClear(); context.arc.mockClear();
      draw();
      expect(context.scale.mock.calls).toEqual(initialScales);
      expect(context.translate.mock.calls.slice(0, 2)).toEqual(initialPosition);
      if (ballState !== 'awaitingRespawn') expect(context.arc.mock.calls.at(-1)![2]).toBe(initialRadius);
      expect(core.physics.worldX).toBe(30);
      expect(core.physics.worldY).toBe(-20);
    }
  });
});
