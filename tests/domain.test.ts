import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { formulas, searchFormulas } from '../src/lib/catalog';
import { calculators, calculate } from '../src/lib/calculators';
import { questions, checkAnswer, publicQuestions } from '../src/lib/quiz.server';

describe('catalog integrity', () => {
  it('has 40 unique complete formulas with valid KaTeX and example text', () => {
    expect(formulas).toHaveLength(40);
    expect(new Set(formulas.map((f) => f.id)).size).toBe(40);
    for (const f of formulas) {
      expect(f.variables.length).toBeGreaterThan(0);
      expect(f.conditions).toBeTruthy();
      expect(f.example.solution).toBeTruthy();
      expect(() => katex.renderToString(f.latex, { throwOnError: true })).not.toThrow();
    }
  });
  it('searches Russian, symbols and tags with category intersection', () => {
    expect(searchFormulas(' ПИФАГОР ', 'all').map((f) => f.id)).toContain('pythagoras');
    expect(searchFormulas('D', 'algebra').map((f) => f.id)).toContain('discriminant');
    expect(searchFormulas('электричество', 'physics')).toHaveLength(2);
    expect(searchFormulas('несуществующее', 'all')).toHaveLength(0);
  });
});
describe('calculators', () => {
  it.each([
    ['quadratic', { a: 1, b: -5, c: 6 }, [2, 3]],
    ['pythagoras', { a: 3, b: 4 }, [5]],
    ['circle', { r: 2 }, [4 * Math.PI]],
    ['progression', { a: 2, d: 3, n: 5 }, [14]],
    ['newton', { m: 3, a: 4 }, [12]],
    ['ohm', { u: 12, r: 4 }, [3]],
    ['kinetic', { m: 2, v: 3 }, [9]],
    ['speed', { s: 100, t: 20 }, [5]],
  ] as const)('%s calculates known values', (id, inputs, expected) => {
    const result = calculate(id, inputs);
    result.values.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 10));
  });
  it.each([
    ['quadratic', { a: 0, b: 1, c: 1 }],
    ['quadratic', { a: 1, b: 0, c: 1 }],
    ['pythagoras', { a: -1, b: 2 }],
    ['circle', { r: 0 }],
    ['progression', { a: 1, d: 1, n: 1.5 }],
    ['newton', { m: 0, a: 1 }],
    ['ohm', { u: 12, r: 0 }],
    ['kinetic', { m: -1, v: 2 }],
    ['speed', { s: 1, t: 0 }],
    ['speed', { s: Infinity, t: 1 }],
    ['speed', { s: 1e308, t: 1e-308 }],
  ])('rejects invalid %s', (id, inputs) =>
    expect(() => calculate(id as string, inputs as Record<string, number>)).toThrow(),
  );
  it('has 8 working definitions and rejects unknown/missing input', () => {
    expect(calculators).toHaveLength(8);
    expect(() => calculate('bad', {})).toThrow();
    expect(() => calculate('circle', {})).toThrow();
  });
  it('normalizes tiny and large quadratic coefficients without losing roots', () => {
    expect(calculate('quadratic', { a: 1e-200, b: 0, c: -1e-200 }).values).toEqual([-1, 1]);
    expect(calculate('quadratic', { a: 1e200, b: -5e200, c: 6e200 }).values[0]).toBeCloseTo(2);
  });
});
describe('server quiz validation', () => {
  it('exposes 24 original questions without answer keys', () => {
    expect(questions).toHaveLength(24);
    const payload = JSON.stringify(publicQuestions());
    expect(payload).not.toMatch(/answer|tolerance|explanation|solution/);
  });
  it.each(Array.from({ length: 24 }, (_, i) => i))(
    'accepts independently computed answer %i',
    (i) => {
      const answers = [
        1, 6, 25, 14, 30, 8, 5, 12, 18, 24, 8, 12, 0.5, 0.8, 1, 0, 1, 0.5, 12, 3, 9, 5, 20, 10,
      ];
      expect(checkAnswer(questions[i].id, String(answers[i])).correct).toBe(true);
      expect(checkAnswer(questions[i].id, '999999').correct).toBe(false);
    },
  );
  it('accepts decimal comma and explicit tolerance', () => {
    expect(checkAnswer('q13', '0,5').correct).toBe(true);
    expect(checkAnswer('q13', '0.5009').correct).toBe(true);
    expect(checkAnswer('q13', '0.502').correct).toBe(false);
  });
  it.each(['', ' ', 'NaN', 'Infinity', '1+1', '0x10', '1/2', '1e999', '1.2.3'])(
    'rejects malformed input %s',
    (answer) => expect(() => checkAnswer('q1', answer)).toThrow(),
  );
  it('rejects unknown question IDs and nonstring answers', () => {
    expect(() => checkAnswer('unknown', '1')).toThrow();
    expect(() => checkAnswer('q1', null)).toThrow();
  });
});
