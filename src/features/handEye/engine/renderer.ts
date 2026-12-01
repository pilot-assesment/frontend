import type { Color } from '../types';
import type { HandEyeCore } from './core';
import { ballWorldPosition } from './physics';

const PALETTE: Record<Color, string> = { red: '#e96563', green: '#79bf88', yellow: '#e5c443' };
const INK = '#62676b';
const VIEW_SIZE = 960;
const BOARD_WIDTH = 720;
const BOARD_THICKNESS = 25;

/** Rendering only reads simulation state. Coordinates remain independent of canvas size. */
export class CanvasRenderer {
  private context: CanvasRenderingContext2D;
  private observer: ResizeObserver | null = null;
  private width = 960;
  private height = VIEW_SIZE;
  private ratio = 1;

  constructor(private canvas: HTMLCanvasElement, private redraw: () => void) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D is unavailable in this browser.');
    this.context = context;
    this.resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => { this.resize(); this.redraw(); });
      this.observer.observe(canvas);
    }
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => { this.resize(); this.redraw(); };

  private resize(): void {
    const bounds = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, bounds.width || 960);
    this.height = Math.max(1, bounds.height || VIEW_SIZE);
    this.ratio = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(this.width * this.ratio);
    const pixelHeight = Math.round(this.height * this.ratio);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
  }

  draw(core: HandEyeCore): void {
    if ((window.devicePixelRatio || 1) !== this.ratio) this.resize();
    const ctx = this.context;
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = '#ededed';
    ctx.fillRect(0, 0, this.width, this.height);
    // A square viewport contains the entire swept circle, including an inverted
    // board. The old short viewport clipped the plank as soon as it turned vertical.
    const fit = Math.min(this.width / VIEW_SIZE, this.height / VIEW_SIZE);
    ctx.save();
    ctx.translate((this.width - VIEW_SIZE * fit) / 2, (this.height - VIEW_SIZE * fit) / 2);
    ctx.scale(fit, fit);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (core.concentration) {
      const stimulus = core.lifecycle === 'running' ? core.concentration.visible(core.elapsed) : null;
      this.tile(32, stimulus?.side === 'left' ? PALETTE[stimulus.color] : null);
      this.tile(832, stimulus?.side === 'right' ? PALETTE[stimulus.color] : null);
    }

    const physics = core.physics;
    const config = core.config.physics;
    const ball = physics.ballState !== 'awaitingRespawn' ? ballWorldPosition(physics, config) : null;
    const scale = BOARD_WIDTH / config.boardLength;
    ctx.save();
    ctx.translate(VIEW_SIZE / 2, VIEW_SIZE / 2);

    ctx.save();
    ctx.rotate(physics.angle);
    const segmentWidth = BOARD_WIDTH / 7;
    ctx.fillStyle = core.isInTarget ? '#a5c7ad' : '#aaaeb1';
    ctx.fillRect(-BOARD_WIDTH / 2, -BOARD_THICKNESS / 2, BOARD_WIDTH, BOARD_THICKNESS);
    ctx.fillStyle = '#344f7d';
    ctx.fillRect(-BOARD_WIDTH / 2 + core.targetSegment * segmentWidth, -BOARD_THICKNESS / 2, segmentWidth, BOARD_THICKNESS);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.strokeRect(-BOARD_WIDTH / 2, -BOARD_THICKNESS / 2, BOARD_WIDTH, BOARD_THICKNESS);
    ctx.restore();

    // Both contact faces rotate about this central pivot, including upside down.
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();

    if (ball) {
      this.ball(ball.x * scale, ball.y * scale, config.ballRadius * scale);
    }
    ctx.restore();

    ctx.restore();
  }

  private tile(x: number, color: string | null): void {
    const ctx = this.context;
    ctx.fillStyle = color || '#d2d4d5'; ctx.fillRect(x, 34, 96, 86);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, 34, 96, 86);
  }

  private ball(x: number, y: number, radius: number): void {
    const ctx = this.context;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#e28c43'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  destroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('resize', this.handleResize);
  }
}
