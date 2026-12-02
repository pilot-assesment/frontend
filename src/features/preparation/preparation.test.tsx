// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider, useParams } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreparationGuide } from './PreparationGuide';
import { sources } from './sources';
import { questionGroups } from './questions';
import { flightRows } from './drills';

function Route() {
  const { stage } = useParams();
  return <PreparationGuide stage={stage === '3' ? '3' : '4'} key={stage}/>;
}
describe('preparation guide navigation and evidence', () => {
  let root: ReturnType<typeof createRoot>;
  let container: HTMLDivElement;
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div'); document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
  async function render(path: string) {
    const router = createMemoryRouter([{ path: '/wapa/stages/:stage/:section?', element: <Route/> }], { initialEntries: [path] });
    await act(async () => root.render(<RouterProvider router={router}/>));
    return router;
  }
  async function click(text: string) {
    const button = [...container.querySelectorAll('button,a')].find(node => node.textContent === text);
    expect(button, text).toBeTruthy();
    await act(async () => (button as HTMLElement).click());
  }
  it('opens a shareable question-bank link and filters without losing the complete bank', async () => {
    await render('/wapa/stages/4?section=questions');
    expect(container.querySelectorAll('.prep-question-group details')).toHaveLength(48);
    await click('Mental maths (6)');
    expect(container.querySelectorAll('.prep-question-group details')).toHaveLength(6);
    expect(container.textContent).toContain('10 hours 45 minutes');
    await click('All (48)');
    expect(container.querySelectorAll('.prep-question-group details')).toHaveLength(48);
  });
  it('keeps navigation in browser history and falls back safely from unknown sections', async () => {
    const router = await render('/wapa/stages/3?section=unknown');
    expect(container.querySelector('#prep-content h2')?.textContent).toBe('What to expect');
    await click('4 group exercises');
    expect(router.state.location.pathname).toBe('/wapa/stages/3/group-exercises');
    expect(container.querySelectorAll('.prep-stack>.prep-card')).toHaveLength(4);
    expect(container.querySelector('.prep-answer')?.hasAttribute('open')).toBe(false);
    await act(async () => { await router.navigate(-1); });
    expect(container.querySelector('#prep-content h2')?.textContent).toBe('What to expect');
  });
  it('changes stage without retaining an irrelevant section', async () => {
    const router = await render('/wapa/stages/3?section=practice');
    await click('Stage 4 · Personal interview');
    expect(router.state.location.pathname).toBe('/wapa/stages/4');
    expect(container.querySelector('#prep-content h2')?.textContent).toBe('What to expect');
  });
  it('provides source links and distinguishes reported topics from our questions', async () => {
    await render('/wapa/stages/4?section=questions');
    expect(container.textContent).toContain('Reported topic · our wording');
    expect(container.textContent).toContain('Our practice question');
    const cards = [...container.querySelectorAll('.prep-question-group details')];
    for (const card of cards.filter(card => card.textContent?.includes('Reported topic · our wording'))) {
      expect(card.querySelector('.prep-citations a')?.getAttribute('href')).toMatch(/^https:\/\/(www\.reddit\.com|www\.pprune\.org)/);
    }
  });
  it('renders the source catalogue with limitations and valid external links', async () => {
    await render('/wapa/stages/4?section=sources');
    expect(container.querySelectorAll('.prep-source')).toHaveLength(Object.keys(sources).length);
    for (const source of Object.values(sources)) expect(new URL(source.url).protocol).toBe('https:');
    expect(container.textContent).toContain('Private groups, paid question banks and inaccessible material are not covered');
    expect(container.querySelector('.ad-slot')).toBeTruthy();
  });
});

it('the departure puzzle has one colour order and its answer table obeys the cargo/destination clues', () => {
  const permutations = (items: string[]): string[][] => items.length ? items.flatMap((item, i) => permutations(items.filter((_, j) => i !== j)).map(rest => [item, ...rest])) : [[]];
  const possible = permutations(['Red', 'Blue', 'Green', 'Yellow', 'White']).filter(order =>
    order[0] === 'Red' && order.indexOf('Blue') === order.indexOf('Red') + 1 && order.indexOf('Green') + 1 === order.indexOf('Yellow') && order[4] === 'White');
  expect(possible).toEqual([flightRows.map(row => row[2])]);
  const byCargo = Object.fromEntries(flightRows.map(row => [row[3], [row[2], row[4]]]));
  expect(byCargo).toEqual({ Books: ['Red', 'Rome'], Fruit: ['Blue', 'Oslo'], Medicine: ['Green', 'Prague'], Tools: ['Yellow', 'Lisbon'], Flowers: ['White', 'Dublin'] });
  expect(new Set(questionGroups.flatMap(group => group.questions.map(question => question.prompt))).size).toBe(48);
});
