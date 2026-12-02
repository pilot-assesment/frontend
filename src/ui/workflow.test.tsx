// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlayPage } from './PlayPage';
import { SessionProvider, usePracticeSession } from './SessionContext';
import { en } from '../i18n/en';
import defaults from '../features/handEye/default-config.json';
import { HandEyeCore } from '../features/handEye/engine/core';
import { PRACTICE_ORDER } from '../features/handEye/types';
import type { GameSnapshot, HandEyeConfig, ModeId, SessionOptions } from '../features/handEye/types';

const engine = vi.hoisted(() => ({ options: [] as SessionOptions[], destroyed: 0 }));
vi.mock('../services/catalogue', () => ({ isDemo: false, getConfig: async () => structuredClone(defaults) }));
vi.mock('../features/handEye/engine', () => ({ createSession: (_canvas: HTMLCanvasElement, options: SessionOptions) => {
  engine.options.push(options);
  options.onSnapshot(snapshot('ready'));
  return { start: () => options.onSnapshot(snapshot('running')), pause: () => options.onSnapshot(snapshot('paused')), resume: () => options.onSnapshot(snapshot('running')), destroy: () => { engine.destroyed++; } };
} }));
function snapshot(lifecycle: GameSnapshot['lifecycle']): GameSnapshot {
  return { lifecycle, elapsed: 0, totalRemaining: 210, segmentRemaining: 30, segmentIndex: 0, targetSegment: 3, falls: 0, respawns: 0, accuracy: 0, ballState: 'dropping', stimulus: null };
}
function completeResult(mode: ModeId) {
  const core = new HandEyeCore(defaults as HandEyeConfig, mode, 6, () => 0.7);
  core.start(0);
  for (let milliseconds = 1000; milliseconds <= 210000; milliseconds += 1000) core.present(milliseconds);
  return core.result()!;
}
function SessionReadout() {
  const { session } = usePracticeSession();
  return <output data-testid="results">{session?.results.map(result => result.mode).join(',')}|{session?.results.reduce((sum, result) => sum + result.duration, 0) ?? 0}</output>;
}
describe('full-practice route workflow', () => {
  let root: ReturnType<typeof createRoot>;
  let container: HTMLDivElement;
  beforeEach(() => {
    engine.options = []; engine.destroyed = 0;
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div'); document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
  async function render() {
    const router = createMemoryRouter([
      { path: '/wapa/stages/:stage/:exercise/:mode/play', element: <PlayPage/> },
      { path: '/wapa/stages/:stage/:exercise/:mode/results', element: <p>Results reached</p> },
      { path: '/wapa/stages/1/hand-eye', element: <p>Exercise menu</p> },
    ], { initialEntries: ['/wapa/stages/1/hand-eye/full-practice/play'] });
    await act(async () => { root.render(<SessionProvider><RouterProvider router={router}/><SessionReadout/></SessionProvider>); });
    return router;
  }
  async function click(text: string) {
    const button = [...container.querySelectorAll('button,a')].find(node => node.textContent?.trim() === text);
    expect(button, `Missing control: ${text}`).toBeTruthy();
    await act(async () => { (button as HTMLElement).click(); });
  }
  it('runs three modes in the required order with manual transitions and keeps all 630 seconds', async () => {
    const router = await render();
    expect(engine.options[0].mode).toBe('normal');
    await click(en.start);
    for (let i = 0; i < PRACTICE_ORDER.length; i++) {
      const options = engine.options.at(-1)!;
      expect(options.mode).toBe(PRACTICE_ORDER[i]);
      await act(async () => options.onFinish(completeResult(PRACTICE_ORDER[i])));
      if (i < PRACTICE_ORDER.length - 1) {
        expect(engine.options).toHaveLength(i + 1);
        await click(en.startNext);
      }
    }
    expect(router.state.location.pathname).toBe('/wapa/stages/1/hand-eye/full-practice/results');
    expect(container.querySelector('[data-testid="results"]')?.textContent).toBe('normal,concentration,reversed|630');
    expect(engine.destroyed).toBe(3);
  });
  it('restarts only the interrupted mode while retaining completed modes and pinned configuration', async () => {
    await render(); await click(en.start);
    await act(async () => engine.options[0].onFinish(completeResult('normal')));
    await click(en.startNext);
    const before = engine.options.at(-1)!;
    await act(async () => before.onSnapshot(snapshot('interrupted')));
    await click(en.restartMode);
    const after = engine.options.at(-1)!;
    expect(after.mode).toBe('concentration'); expect(after.config).toEqual(before.config); expect(after.difficulty).toBe(6);
    expect(container.querySelector('[data-testid="results"]')?.textContent).toBe('normal|210');
    await act(async () => after.onFinish(completeResult('concentration')));
    expect(container.querySelector('[data-testid="results"]')?.textContent).toBe('normal,concentration|420');
  });
  it('guards navigation while playing and discards the session only after Leave', async () => {
    const router = await render(); await click(en.start);
    await click(en.exit);
    expect(container.querySelector('[role="alertdialog"]')).toBeTruthy();
    expect(router.state.location.pathname).toContain('/play');
    await click(en.stay);
    expect(container.querySelector('[role="alertdialog"]')).toBeNull();
    await click(en.exit); await click(en.leave);
    expect(router.state.location.pathname).toBe('/wapa/stages/1/hand-eye');
    expect(container.querySelector('[data-testid="results"]')?.textContent).toBe('|0');
  });
});
