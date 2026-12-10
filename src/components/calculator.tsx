'use client';
import { useState } from 'react';
import { Calculator as CalcIcon } from 'lucide-react';
import {
  calculators,
  calculate,
  parseNumber,
  type Calculator as Definition,
} from '../lib/calculators';
import { VStack } from '@astryxdesign/core/VStack';
export function Calculator({ definition: d }: { definition: Definition }) {
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(d.fields.map((f) => [f.key, String(f.initial)])),
  );
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  return (
    <form
      className="calculator"
      onSubmit={(e) => {
        e.preventDefault();
        setResult('');
        setError('');
        try {
          const values = Object.fromEntries(
            d.fields.map((f) => [f.key, parseNumber(inputs[f.key])]),
          );
          const out = calculate(d.id, values);
          setResult(
            out.values
              .map((v) => new Intl.NumberFormat('ru', { maximumSignificantDigits: 10 }).format(v))
              .join('; ') + (out.unit ? ` ${out.unit}` : ''),
          );
        } catch (e) {
          setError((e as Error).message);
        }
      }}
    >
      <h2>
        <CalcIcon size={21} />
        {d.title}
      </h2>
      <p className="muted">{d.note}</p>
      <VStack gap={3}>
        {d.fields.map((f) => (
          <label key={f.key} className="field">
            {f.label}
            {f.unit ? ` (${f.unit})` : ''}
            <input
              inputMode="decimal"
              value={inputs[f.key]}
              required
              maxLength={100}
              onChange={(e) => {
                setInputs({ ...inputs, [f.key]: e.target.value });
                setResult('');
                setError('');
              }}
            />
          </label>
        ))}
      </VStack>
      <button type="submit" className="button primary">
        Рассчитать
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {result && (
        <output className="result" aria-live="polite">
          Результат: <strong>{result}</strong>
        </output>
      )}
    </form>
  );
}
export function Calculators() {
  return (
    <VStack gap={6}>
      <section className="page-heading">
        <h1>Посчитаем вместе.</h1>
        <p>Восемь калькуляторов с проверкой условий. Вводи значения в указанных единицах.</p>
      </section>
      <section className="calculator-grid">
        {calculators.map((d) => (
          <Calculator key={d.id} definition={d} />
        ))}
      </section>
    </VStack>
  );
}
