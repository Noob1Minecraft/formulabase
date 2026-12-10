type Field = { key: string; label: string; unit: string; initial: number };
export type Calculator = {
  id: string;
  title: string;
  formulaId: string;
  fields: Field[];
  unit: string;
  note: string;
};
const field = (key: string, label: string, unit: string, initial: number): Field => ({
  key,
  label,
  unit,
  initial,
});
export const calculators: Calculator[] = [
  {
    id: 'quadratic',
    title: 'Корни уравнения',
    formulaId: 'quadratic',
    fields: [
      field('a', 'Коэффициент a', '', 1),
      field('b', 'Коэффициент b', '', -5),
      field('c', 'Коэффициент c', '', 6),
    ],
    unit: '',
    note: 'Только действительные корни; a ≠ 0.',
  },
  {
    id: 'pythagoras',
    title: 'Гипотенуза',
    formulaId: 'pythagoras',
    fields: [field('a', 'Катет a', 'см', 3), field('b', 'Катет b', 'см', 4)],
    unit: 'см',
    note: 'Введите положительные длины катетов в сантиметрах.',
  },
  {
    id: 'circle',
    title: 'Площадь круга',
    formulaId: 'circle-area',
    fields: [field('r', 'Радиус', 'см', 2)],
    unit: 'см²',
    note: 'Радиус должен быть больше нуля.',
  },
  {
    id: 'progression',
    title: 'Член прогрессии',
    formulaId: 'arithmetic-term',
    fields: [
      field('a', 'Первый член', '', 2),
      field('d', 'Разность', '', 3),
      field('n', 'Номер члена', '', 5),
    ],
    unit: '',
    note: 'Номер члена — целое число от 1.',
  },
  {
    id: 'newton',
    title: 'Равнодействующая сила',
    formulaId: 'newton',
    fields: [field('m', 'Масса', 'кг', 3), field('a', 'Проекция ускорения', 'м/с²', 4)],
    unit: 'Н',
    note: 'Инерциальная система. Результат — проекция силы; масса больше нуля.',
  },
  {
    id: 'ohm',
    title: 'Сила тока',
    formulaId: 'ohm',
    fields: [field('u', 'Напряжение', 'В', 12), field('r', 'Сопротивление', 'Ом', 4)],
    unit: 'А',
    note: 'Омический участок. Сопротивление больше нуля; знак тока зависит от напряжения.',
  },
  {
    id: 'kinetic',
    title: 'Кинетическая энергия',
    formulaId: 'kinetic',
    fields: [field('m', 'Масса', 'кг', 2), field('v', 'Модуль скорости', 'м/с', 3)],
    unit: 'Дж',
    note: 'Масса больше нуля, скорость неотрицательная и много меньше скорости света.',
  },
  {
    id: 'speed',
    title: 'Средняя скорость',
    formulaId: 'speed',
    fields: [field('s', 'Путь', 'м', 100), field('t', 'Время', 'с', 20)],
    unit: 'м/с',
    note: 'Путь неотрицательный, время больше нуля. Время включает остановки.',
  },
];
export function parseNumber(value: unknown): number {
  if (
    typeof value !== 'string' ||
    !/^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[-+]?\d+)?$/i.test(value.trim())
  )
    throw new Error('Введите конечное число, например 2,5.');
  const n = Number(value.trim().replace(',', '.'));
  if (!Number.isFinite(n)) throw new Error('Число выходит за допустимый диапазон.');
  return n;
}
export function calculate(
  id: string,
  inputs: Record<string, number>,
): { values: number[]; unit: string } {
  const definition = calculators.find((c) => c.id === id);
  if (!definition) throw new Error('Неизвестный калькулятор.');
  for (const f of definition.fields)
    if (typeof inputs[f.key] !== 'number' || !Number.isFinite(inputs[f.key]))
      throw new Error('Заполните все поля конечными числами.');
  const positive = (...keys: string[]) => {
    if (keys.some((k) => inputs[k] <= 0))
      throw new Error('Масса, длина, сопротивление и время должны быть больше нуля.');
  };
  let values: number[];
  switch (id) {
    case 'quadratic': {
      if (inputs.a === 0) throw new Error('a не может быть равно нулю.');
      const scale = Math.max(Math.abs(inputs.a), Math.abs(inputs.b), Math.abs(inputs.c));
      const [a, b, c] = [inputs.a, inputs.b, inputs.c].map((v) => v / scale);
      if ([inputs.a, inputs.b, inputs.c].some((v, i) => v !== 0 && Math.abs([a, b, c][i]) < 1e-150))
        throw new Error('Слишком большой разброс коэффициентов для точного расчёта.');
      const d = b * b - 4 * a * c;
      if (d < 0) throw new Error('Действительных корней нет: D < 0.');
      if (d === 0) values = [-b / (2 * a)];
      else {
        const q = -0.5 * (b + (b >= 0 ? 1 : -1) * Math.sqrt(d));
        values = [q / a, c / q].sort((x, y) => x - y);
      }
      break;
    }
    case 'pythagoras':
      positive('a', 'b');
      values = [Math.hypot(inputs.a, inputs.b)];
      break;
    case 'circle':
      positive('r');
      values = [Math.PI * inputs.r ** 2];
      break;
    case 'progression':
      if (!Number.isSafeInteger(inputs.n) || inputs.n < 1)
        throw new Error('Номер члена — положительное целое число.');
      values = [inputs.a + (inputs.n - 1) * inputs.d];
      break;
    case 'newton':
      positive('m');
      values = [inputs.m * inputs.a];
      break;
    case 'ohm':
      positive('r');
      values = [inputs.u / inputs.r];
      break;
    case 'kinetic':
      positive('m');
      if (inputs.v < 0 || inputs.v >= 29979245.8)
        throw new Error('Введите скорость от 0 до 0,1 скорости света (29 979 245,8 м/с).');
      values = [(inputs.m * inputs.v ** 2) / 2];
      break;
    case 'speed':
      positive('t');
      if (inputs.s < 0) throw new Error('Путь не может быть отрицательным.');
      values = [inputs.s / inputs.t];
      break;
    default:
      throw new Error('Неизвестный калькулятор.');
  }
  if (values.some((v) => !Number.isFinite(v)))
    throw new Error('Результат выходит за допустимый диапазон.');
  return { values, unit: definition.unit };
}
