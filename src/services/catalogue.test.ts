import { afterEach, describe, expect, it, vi } from 'vitest';
import config from '../features/handEye/default-config.json';
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });
describe('catalogue API boundary', () => {
  it('requests a scoped config and validates it', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false');
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(config), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const api = await import('./catalogue');
    const result = await api.getConfig('1', 'hand-eye');
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/stages/1/exercises/hand-eye/config');
    expect(result.targetSequence).toEqual([3,2,4,1,5,0,6]);
  });
  it('rejects invalid data even with an HTTP success', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...config, segmentDuration: 10 }))));
    const api = await import('./catalogue');
    await expect(api.getConfig('1', 'hand-eye')).rejects.toThrow('Unsupported exercise');
  });
  it('does not silently play demo content when the API is down', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network failure')));
    const api = await import('./catalogue');
    await expect(api.getStages()).rejects.toThrow('could not load');
    expect(api.isDemo).toBe(false);
  });
  it('rejects malformed catalogue metadata', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify([{ slug: '1', title: 'Stage 1' }]))));
    const api = await import('./catalogue');
    await expect(api.getStages()).rejects.toThrow('Invalid catalogue');
  });
  it('loads explicit demo data only with the build-time flag', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'true');
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    const api = await import('./catalogue');
    expect((await api.getStages()).length).toBe(4);
    expect((await api.getModes('1', 'hand-eye')).length).toBe(5);
    await expect(api.getStage('99')).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
