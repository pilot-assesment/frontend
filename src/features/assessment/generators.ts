import type { Answer, AssessmentConfig, Dial, Direction, Face, Mark, Question } from './types';
import { vocabulary, grammar, comprehension } from './language';
import { mathematics, physics } from './knowledge';
import { integer, shuffle, type Random } from './random';
export { integer, shuffle, type Random } from './random';
export function seeded(seed: number): Random { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const RULES = [
  'Digit 1: last digit of a + b. Digit 2: absolute difference of a and b.',
  'Digit 1: absolute difference of a and b. Digit 2: last digit of a + b.',
  'Digit 1: a − b (may be negative). Digit 2: last digit of a + b.',
  'Digit 1: b − a (may be negative). Digit 2: last digit of a + b.',
];
export function concentrationAnswer(a: number, b: number, rule: number): string {
  const s = (a + b) % 10, d = Math.abs(a - b);
  return rule === 1 ? `${s}${d}` : rule === 2 ? `${d}${s}` : `${rule === 3 ? a - b : b - a}${s}`;
}
export function pattern(text: string): string { const seen = new Map<string, number>(); return [...text].map(c => { if (!seen.has(c)) seen.set(c, seen.size); return seen.get(c); }).join(','); }
export const FACES: Face[] = ['top', 'right', 'bottom', 'left', 'front', 'behind'];
export function rotate(face: Face, direction: Direction): Face {
  const cycle: Face[] = direction === 'up' || direction === 'down' ? ['front', 'top', 'behind', 'bottom'] : ['front', 'right', 'behind', 'left'];
  const at = cycle.indexOf(face); return at < 0 ? face : cycle[(at + (direction === 'up' || direction === 'right' ? 1 : 3)) % 4];
}
export const dialValue = (dial: Dial) => (dial.offset + dial.direction * dial.pointer + 80) % 8 + 1;
const field = (expected: string, format: 'number' | 'text' | 'sequence' | 'clock' = 'number') => [{ label: 'Answer', expected, format }];
function question(config: AssessmentConfig, n: number, r: Random): Question {
  const id = `${config.contentId}-${n}`, a = integer(r, 1, 9), b = integer(r, 1, 9);
  switch (config.contentId) {
    case 'concentration': {
      const rule = integer(r, 1, 4), x = integer(r, 0, 9), y = integer(r, 0, 9), expected = concentrationAnswer(x, y, rule);
      return { id, prompt: `Rule ${rule}\n${RULES[rule - 1]}\n\na = ${x}     b = ${y}`, fields: field(expected), explanation: `${RULES[rule - 1]} Answer: ${expected}.` };
    }
    case 'mental-arithmetic': {
      const c = integer(r, 2, 9), d = integer(r, 2, 8);
      const expressions: [string, number][] = [
        [`${a} plus ${b} times ${c}`, a + b*c],
        [`${a*b} divided by ${b} plus ${c}`, a + c],
        [`${a} times ${b} minus ${c}`, a*b - c],
        [`${a+b} minus ${b} plus ${c}`, a + c],
        [`${10+a} plus ${b} times ${c} minus ${d}`, 10 + a + b*c - d],
        [`${a*c} divided by ${c} plus ${b} times ${d}`, a + b*d],
        [`${a} times ${c} plus ${10+b} minus ${d}`, a*c + 10 + b - d],
        [`${20+a} minus ${b*d} divided by ${d} plus ${c}`, 20 + a - b + c],
      ];
      const [text, result] = expressions[n % expressions.length];
      return { id, prompt: 'Enter the result.', speech: [text], fields: field(String(result)), explanation: `${text} = ${result}. Multiplication and division come before addition and subtraction.` };
    }
    case 'analytical-thinking': {
      const size = integer(r, 5, 8), chars = ['@', '#', '%', '+'];
      const code = Array.from({ length: size }, () => chars[integer(r, 0, 3)]).join('');
      const correctCount = integer(r, 1, 2), candidates: string[] = [], letters = shuffle([...'ABCDEFGHJKLMNPRSTUVWXYZ'], r);
      for (let k=0;k<correctCount;k++) candidates.push([...code].map(c=>letters[chars.indexOf(c)+k*4]).join(''));
      // Break an equality (or introduce one) so distractors remain wrong even for a constant RNG.
      for (let k=0;candidates.length<5;k++) {
        const word=[...code].map(c=>letters[chars.indexOf(c)+8]);
        const repeated=[...code].findIndex((c,i)=>code.indexOf(c)!==i);
        if(repeated>=0) word[repeated]=letters[12+k];
        else word[1]=word[0];
        candidates.push(word.join(''));
      }
      const options = shuffle(candidates, r);
      return { id, prompt: `Which word(s) match?\n\n${[...code].join(' ')}`, options, multiple: true, correct: options.flatMap((s, i) => pattern(s) === pattern(code) ? [i] : []), explanation: `Matching words have exactly the same repetition pattern as ${code}.` };
    }
    case 'spatial-orientation-ii': {
      const hour = integer(r, 1, 12), minute = integer(r, 0, 11) * 5, answer = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      return { id, prompt: 'What time is shown?', clock: { hour, minute, rotation: integer(r, 0, 359), numeral: integer(r, 1, 12) }, fields: field(answer, 'clock'), explanation: `Rotate the single numeral to its normal place. The time is ${answer}.` };
    }
    case 'spatial-orientation-iii': {
      const initialFace = FACES[integer(r, 0, 5)], rotations = Array.from({ length: 4 + Math.floor(n / 5) }, () => (['up', 'down', 'left', 'right'] as Direction[])[integer(r, 0, 3)]);
      const final = rotations.reduce(rotate, initialFace);
      return { id, prompt: 'Final face? 1 top · 2 right · 3 bottom · 4 left · 5 front · 6 behind', initialFace, rotations, speech: [`Starting position: ${initialFace}.`, ...rotations], fields: field(String(FACES.indexOf(final) + 1)), explanation: `${initialFace}; ${rotations.join(', ')}; final face: ${final}.` };
    }
    case 'acoustic-memory': {
      const digits = Array.from({ length: n < 10 ? 7 : n < 15 ? 8 : 9 }, () => String(integer(r, 0, 9)));
      return { id, prompt: 'Enter the digits in the same order.', speech: digits, fields: field(digits.join(''), 'sequence'), explanation: digits.join(' ') };
    }
    case 'visual-perception': {
      const color = r() < .5 ? 'white' : 'red', shape = r() < .5 ? 'circle' : 'square';
      const dials: Dial[] = Array.from({ length: 6 }, () => ({ color: r() < .5 ? 'white' : 'red', shape: r() < .5 ? 'circle' : 'square', offset: integer(r, 0, 7), direction: 1, pointer: integer(r, 0, 7), labels: shuffle([0,1,2,3,4,5,6,7], r).slice(0, 2).sort((x,y)=>x-y) }));
      // Reference instruments count clockwise through 1–8; labels remain sparse.
      for (const dial of dials) if ((dial.labels[1] - dial.labels[0]) === 4) dial.labels[1] = (dial.labels[1] + 1) % 8;
      dials[integer(r, 0, 5)].color = color; dials[0].color = color; dials[0].shape = shape;
      const expected = dials.map(d => d.color === color && d.shape === shape ? String(dialValue(d)) : '0').join('');
      return { id, prompt: `Look for ${color} instruments with a ${shape}.`, dials, fields: field(expected, 'sequence'), explanation: `Read matching instruments row by row; use 0 for the others. ${expected.split('').join(' ')}` };
    }
    default: throw Error('Unsupported generated question.');
  }
}
export function generate(config: AssessmentConfig, r: Random = Math.random): Question[] {
  if (config.contentId === 'concentration') {
    return shuffle(Array.from({length:400},(_,i)=>({a:i%10,b:Math.floor(i/10)%10,rule:Math.floor(i/100)+1})),r).slice(0,config.questionCount).map(({a,b,rule},i)=>({id:`concentration-${i}`,prompt:`Rule ${rule}\n${RULES[rule-1]}\n\na = ${a}     b = ${b}`,fields:field(concentrationAnswer(a,b,rule)),explanation:`${RULES[rule-1]} Answer: ${concentrationAnswer(a,b,rule)}.`}));
  }
  const bank = config.contentId === 'english-vocabulary' ? vocabulary : config.contentId === 'english-grammar' ? grammar : config.contentId === 'english-comprehension' ? comprehension : null;
  if (bank) {
    // The first complete paper is the original bank. Mix both levels in every run.
    const count = config.questionCount, familiar = Math.round(count / 3);
    const selected = [
      ...shuffle(bank.slice(0, count), r).slice(0, familiar),
      ...shuffle(bank.slice(count), r).slice(0, count - familiar),
    ];
    return shuffle(selected, r).map(q => {
      const answer = q.options![q.correct![0]];
      const options = shuffle(q.options!, r);
      return { ...q, options, correct: [options.indexOf(answer)] };
    });
  }
  if (config.contentId === 'mathematics-logics') return mathematics(r);
  if (config.contentId === 'physics') return physics(r);
  return Array.from({ length: config.questionCount }, (_, n) => question(config, n, r));
}
export const emptyAnswer = (q: Question): Answer => ({ fields: q.fields?.map(() => '') ?? [], choices: [] });
function matches(actual: string, expected: string, format: string): boolean {
  if (!actual.trim()) return false;
  if (format === 'number') return /^-?\d+(\.\d+)?$/.test(actual.trim()) && Math.abs(Number(actual) - Number(expected)) < .00001;
  if (format === 'sequence') return actual.replace(/[\s-]/g, '') === expected;
  if (format === 'clock') { const match = /^(\d{1,2}):(\d{2})$/.exec(actual.trim()); return !!match && `${match[1].padStart(2, '0')}:${match[2]}` === expected; }
  return actual.trim().toLowerCase() === expected.toLowerCase();
}
export function mark(q: Question, a: Answer): Mark {
  const answered = a.fields.some(s => s.trim()) || a.choices.length > 0;
  if (q.fields?.[0]?.format === 'sequence') {
    const actual = (a.fields[0] ?? '').replace(/[\s-]/g, '');
    const expected = q.fields[0].expected;
    const earned = [...expected].filter((digit, i) => actual[i] === digit).length;
    return { earned, possible: expected.length, answered: /\d/.test(actual), correct: actual === expected };
  }
  const possible = q.fields?.length ?? 1;
  const earned = q.fields ? q.fields.filter((f,i)=>matches(a.fields[i] ?? '',f.expected,f.format)).length : JSON.stringify([...a.choices].sort((x,y)=>x-y)) === JSON.stringify([...(q.correct ?? [])].sort((x,y)=>x-y)) ? 1 : 0;
  return { earned, possible, answered, correct: earned === possible };
}
