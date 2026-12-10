import { notFound } from 'next/navigation';
import Link from 'next/link';
import { VStack } from '@astryxdesign/core/VStack';
import { formulas, categories } from '../../../lib/catalog';
import { calculators } from '../../../lib/calculators';
import { MathExpression } from '../../../components/math';
import { FavoriteButton } from '../../../components/catalog';
import { Calculator } from '../../../components/calculator';
export function generateStaticParams() {
  return formulas.map((f) => ({ id: f.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: formulas.find((f) => f.id === id)?.title || 'Формула не найдена' };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = formulas.find((f) => f.id === id);
  if (!f) notFound();
  const calculator = calculators.find((c) => c.formulaId === id);
  return (
    <VStack gap={6}>
      <Link href="/formulas" className="back-link">
        ← К библиотеке
      </Link>
      <header className="detail-heading">
        <section className="page-heading">
          <small className={`category ${f.category}`}>
            {categories.find((c) => c.id === f.category)?.name}
          </small>
          <h1>{f.title}</h1>
        </section>
        <FavoriteButton id={id} />
      </header>
      <section className="detail-expression">
        <MathExpression latex={f.latex} />
      </section>
      <section className="detail-grid">
        <VStack gap={6}>
          <section className="detail-section">
            <h2>Что означает каждый символ</h2>
            <ul>
              {f.variables.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </section>
          <section className="detail-section">
            <h2>Когда применять</h2>
            <p>{f.conditions}</p>
          </section>
          <section className="worked-example">
            <h2>Разберём на примере</h2>
            <h3>Условие</h3>
            <p>{f.example.problem}</p>
            <h3>Решение</h3>
            <p>{f.example.solution}</p>
          </section>
          <section className="detail-section">
            <h2>Проверка и источники</h2>
            <p>
              Формула сверена с учебными соотношениями OpenStax. Условие и решение примера
              составлены для FormulaBase.
            </p>
            <a href={f.source} target="_blank" rel="noreferrer">
              {f.category === 'physics'
                ? 'College Physics 2e'
                : f.category === 'geometry'
                  ? 'Prealgebra 2e'
                  : 'Algebra and Trigonometry 2e'}{' '}
              ↗
            </a>
            <p className="tags">{f.tags.join(' · ')}</p>
          </section>
        </VStack>
        {calculator ? (
          <Calculator definition={calculator} />
        ) : (
          <section className="study-note">
            <h2>Закрепи на практике</h2>
            <p>Выбирай тему в тренажёре и проверяй каждый шаг решения.</p>
            <Link className="button primary" href="/trainer">
              Открыть тренажёр
            </Link>
          </section>
        )}
      </section>
    </VStack>
  );
}
