import { describe, expect, it } from 'vitest';
import { defaultAssessmentConfig } from './config';
import { generate, mark, seeded } from './generators';
import { mathematics, mathsVariants, physics, physicsVariants } from './knowledge';
import { vocabulary, grammar, comprehension } from './language';
import { AssessmentRun } from './session';

describe('expanded Stage 1 practice', () => {
  it('scores each remembered position once and counts only complete rows as correct', () => {
    const run = new AssessmentRun(defaultAssessmentConfig('acoustic-memory'), () => 0);
    run.tick(2);
    run.audioEnded();
    run.setAnswer({ fields: ['0?00090'], choices: [] });
    run.finish();
    expect(run.results()).toMatchObject({ earned: 5, possible: 155, correct: 0, unanswered: 19 });
    const q = run.questions[10];
    expect(mark(q, { fields: ['00-00 0000'], choices: [] })).toMatchObject({ correct: true, earned: 8 });
    expect(mark(q, { fields: ['????????'], choices: [] })).toMatchObject({ answered: false, earned: 0 });
    expect(mark(run.questions[19], { fields: ['0000'], choices: [] })).toMatchObject({
      earned: 4,
      possible: 9,
      correct: false,
    });
  });

  it('keeps the original and the harder English items in rotation without duplicate questions or lost keys', () => {
    for (const [id, bank, count] of [
      ['english-vocabulary', vocabulary, 20],
      ['english-grammar', grammar, 20],
      ['english-comprehension', comprehension, 5],
    ] as const) {
      expect(bank.length).toBe(count * 3);
      expect(new Set(bank.map((q) => q.reading ?? q.prompt)).size).toBe(bank.length);
      const keys = new Map(bank.map((q) => [q.id, q.options![q.correct![0]]]));
      const seen = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const run = generate(defaultAssessmentConfig(id), seeded(i));
        expect(new Set(run.map((q) => q.id)).size).toBe(count);
        for (const q of run) {
          seen.add(q.id);
          expect(q.options![q.correct![0]]).toBe(keys.get(q.id));
          expect(new Set(q.options).size).toBe(4);
        }
      }
      expect(seen.size).toBe(bank.length);
    }
  });

  it('keeps all templates reachable, diagrams present and multipart choices unique', () => {
    const maths = new Set<string>(),
      science = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const m = mathematics(seeded(i)),
        p = physics(seeded(i));
      expect(m).toHaveLength(11);
      expect(p).toHaveLength(15);
      expect(p.filter((q) => q.diagram).map((q) => q.diagram!.type)).toEqual(['vector', 'lever', 'incline']);
      m.forEach((q) => maths.add(q.id));
      p.forEach((q) => science.add(q.id));
      for (const q of m.slice(-2)) {
        expect(q.fields).toHaveLength(3);
        for (const f of q.fields!) {
          expect(new Set(f.options).size).toBe(4);
          expect(f.options).toContain(f.expected);
        }
      }
      for (const q of [...m, ...p]) {
        if (q.options) expect(new Set(q.options).size).toBe(q.options.length);
        for (const f of q.fields ?? [])
          if (f.format === 'number') expect(Number.isFinite(Number(f.expected))).toBe(true);
      }
    }
    expect(maths.size).toBe(33);
    expect(science.size).toBe(45);
  });

  it('checks both quartics against enumerated integer roots, and the domain endpoints', () => {
    for (let i = 0; i < 60; i++)
      for (const paper of mathsVariants(seeded(i))) {
        const q = paper[9];
        const [, sign, b, c, d] = q.prompt.match(/Solve \(x² ([+−]) (\d+)x\)² − (\d+).* = (\d+) sin/)!;
        const roots = Array.from({ length: 61 }, (_, j) => j - 30).filter((x) => {
          const u = x * x + (sign === '+' ? 1 : -1) * Number(b) * x;
          return u * u - Number(c) * u === Number(d);
        });
        expect(roots).toHaveLength(4);
        expect(Number(q.fields![2].expected)).toBe(roots.reduce((a, b) => a + b));
        const [l, h, interval] = paper[10].fields!;
        const [sum, product] = paper[10].prompt.match(/\d+/g)!.map(Number);
        expect(Number(l.expected) + Number(h.expected)).toBe(sum);
        expect(Number(l.expected) * Number(h.expected)).toBe(product);
        expect(interval.expected.startsWith('Between')).toBe(paper[10].prompt.includes('−x²'));
      }
  });

  it('checks slope energy loss, braking, signed momentum and mixed operations with worked examples', () => {
    const [a, b] = physicsVariants(() => 0);
    expect(a[13].fields![0].expected).toBe('600');
    // Five metres of potential head minus the friction work along a 60-degree ramp.
    expect(a[14].fields![0].expected).toBe('9.71');
    expect(b[12].fields![0].expected).toBe('-5');
    expect(b[14].fields![0].expected).toBe('12.4');
    const mental = generate(defaultAssessmentConfig('mental-arithmetic'), () => 0);
    expect(mental.slice(4, 8).map((q) => q.fields![0].expected)).toEqual(['11', '3', '11', '22']);
  });
});
