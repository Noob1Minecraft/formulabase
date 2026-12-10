import { it, expect } from 'vitest';
import { formulas } from '../src/lib/catalog';
// Independent numerical recalculations of the worked examples, including the
// published result text. These do not call the calculator implementation.
const examples: [string, () => number, number, string][] = [
  ['discriminant', () => 25 - 24, 1, '= 1.'],
  ['quadratic', () => 2 * 2 - 5 * 2 + 6 + 3 * 3 - 5 * 3 + 6, 0, '= 3.'],
  ['vieta', () => 2 * 3, 6, '= 6.'],
  ['square-sum', () => 5 ** 2, 25, '= 25.'],
  ['square-difference', () => 4 ** 2, 16, '= 16.'],
  ['difference-squares', () => 81 - 16, 65, '= 65.'],
  ['arithmetic-term', () => 2 + 3 + 3 + 3 + 3, 14, '= 14.'],
  ['arithmetic-sum', () => 2 + 4 + 6 + 8 + 10, 30, '= 30.'],
  ['geometric-term', () => 2 * 2 * 2, 8, '= 8.'],
  ['log-product', () => Math.log2(32), 5, '= 5.'],
  ['pythagoras', () => Math.hypot(3, 4), 5, '= 5 см.'],
  ['triangle-area', () => (6 * 4) / 2, 12, '= 12 см².'],
  ['rectangle-area', () => 3 * 6, 18, '= 18 см².'],
  ['trapezoid-area', () => 6 * 4, 24, '= 24 см².'],
  ['circle-area', () => Math.PI * 4, 12.566370614359172, '12,566'],
  ['circumference', () => 2 * 4, 8, '= 8π'],
  ['cube-volume', () => 2 * 2 * 2, 8, '= 8 см³'],
  ['box-volume', () => 2 * 2 * 3, 12, '= 12 см³'],
  ['cylinder-volume', () => Math.PI * 2 ** 2 * 3, 37.69911184307752, '37,699'],
  ['sphere-volume', () => (4 * Math.PI * 27) / 3, 113.09733552923255, '113,097'],
  ['trig-identity', () => 1 - 0.6 ** 2, 0.64, '= 0,64'],
  ['sine-right', () => 3 / 6, 0.5, '= 0,5'],
  ['cosine-right', () => 4 / 5, 0.8, '= 0,8'],
  ['tangent', () => Math.tan(Math.PI / 4), 1, '= 1.'],
  ['sine-double', () => Math.sin(Math.PI / 3), 0.8660254037844386, '0,866'],
  ['cosine-double', () => Math.cos(Math.PI / 2), 0, '= 0.'],
  ['sine-sum', () => Math.sin(Math.PI / 6 + Math.PI / 3), 1, '= 1.'],
  ['cosine-sum', () => Math.cos(Math.PI / 6 + Math.PI / 6), 0.5, '= 0,5'],
  ['sine-rule', () => 4 / (2 * Math.sin(Math.PI / 6)), 4, '= 4 см'],
  ['cosine-rule', () => Math.sqrt(9 + 16 - 24 * Math.cos(Math.PI / 2)), 5, '= 5.'],
  ['newton', () => 3 * 4, 12, '= 12 Н'],
  ['ohm', () => 12 / 4, 3, '= 3 А'],
  ['kinetic', () => (2 * 9) / 2, 9, '= 9 Дж'],
  ['speed', () => 100 / 20, 5, '= 5 м/с'],
  ['potential', () => 2 * 10 * 1, 20, '= 20 Дж'],
  ['momentum', () => 2 * 5, 10, '= 10 кг'],
  ['work', () => 10 * 3 * Math.cos(0), 30, '= 30 Дж'],
  ['power', () => 12 * 2, 24, '= 24 Вт'],
  ['density', () => 6 / 2, 3, '= 3 кг'],
  ['heat', () => 4200 * 1 * 2, 8400, '= 8400 Дж'],
];
it.each(examples)(
  '%s example arithmetic and published result match',
  (id, compute, expected, text) => {
    expect(compute()).toBeCloseTo(expected, 10);
    expect(formulas.find((f) => f.id === id)?.example.solution).toContain(text);
  },
);
it('covers every worked example exactly once', () => {
  expect(new Set(examples.map((e) => e[0]))).toEqual(new Set(formulas.map((f) => f.id)));
});
