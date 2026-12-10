'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Bookmark, ArrowRight, BookOpen } from 'lucide-react';
import { VStack } from '@astryxdesign/core/VStack';
import { formulas, categories, searchFormulas, type Formula } from '../lib/catalog';
import { MathExpression } from './math';
import { usePreferences } from './preferences';
export function FavoriteButton({ id }: { id: string }) {
  const { value, toggleFavorite } = usePreferences();
  const saved = value.favorites.includes(id);
  return (
    <button
      className={`icon-button ${saved ? 'saved' : ''}`}
      aria-label={saved ? 'Убрать из избранного' : 'Добавить в избранное'}
      aria-pressed={saved}
      onClick={() => toggleFavorite(id)}
    >
      <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
function FormulaCard({ formula: f }: { formula: Formula }) {
  return (
    <article className="formula-card">
      <header>
        <small className={`category ${f.category}`}>
          {categories.find((c) => c.id === f.category)?.name}
        </small>
        <FavoriteButton id={f.id} />
      </header>
      <Link href={`/formulas/${f.id}`} className="card-link">
        <h2>{f.title}</h2>
        <MathExpression latex={f.latex} />
        <p>{f.conditions}</p>
        <small className="card-more">
          Разобрать формулу <ArrowRight size={15} />
        </small>
      </Link>
    </article>
  );
}
export function Catalog({
  home = false,
  favorites = false,
}: {
  home?: boolean;
  favorites?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const { value } = usePreferences();
  const filtered = searchFormulas(query, category).filter(
    (f) => !favorites || value.favorites.includes(f.id),
  );
  const visible =
    home && !query && category === 'all'
      ? ['discriminant', 'pythagoras', 'newton', 'circle-area', 'trig-identity', 'ohm'].map(
          (id) => formulas.find((f) => f.id === id)!,
        )
      : filtered;
  return (
    <VStack gap={6}>
      <section className="page-heading">
        <h1>
          {favorites
            ? 'Твои избранные формулы'
            : home
              ? 'Формулы, которые понятны.'
              : 'Библиотека формул'}
        </h1>
        <p>
          {favorites
            ? 'Сохраняй важное и возвращайся к нему перед экзаменом.'
            : 'Математика и физика для 9–11 классов. От теории к уверенным решениям.'}
        </p>
      </section>
      {home && (
        <section className="hero">
          <VStack gap={3}>
            <h2>От формулы — к решению.</h2>
            <p>
              Закрепляй теорию на задачах: выбирай тему,
              <br /> решай шаг за шагом и проверяй себя.
            </p>
            <Link href="/trainer" className="button primary">
              Начать тренировку <ArrowRight size={18} />
            </Link>
          </VStack>
          <svg
            className="parabola"
            viewBox="0 0 300 180"
            role="img"
            aria-label="График параболы y равно x в квадрате"
          >
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="300" height="180" fill="url(#grid)" opacity="0.35" />
            <path
              d="M 20 145 H 280 M 150 170 V 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path d="M 65 5 Q 150 285 235 5" fill="none" stroke="currentColor" strokeWidth="2.8" />
            <text x="218" y="45" fill="currentColor" fontFamily="serif" fontSize="23">
              y = x²
            </text>
            <text x="155" y="162" fill="currentColor">
              0
            </text>
          </svg>
        </section>
      )}
      <section aria-label="Поиск и фильтры" className="catalog-controls">
        <label className="search">
          <Search size={21} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={200}
            placeholder="Поиск по названию, символу или теме"
            aria-label="Поиск формул"
          />
          <kbd>/</kbd>
        </label>
        <nav className="filters" aria-label="Разделы">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
              className={category === c.id ? 'active' : ''}
            >
              {c.name}
            </button>
          ))}
        </nav>
      </section>
      <header className="section-header">
        <h2>
          {home && !query && category === 'all'
            ? 'Начни с основ'
            : `Найдено формул: ${visible.length}`}
        </h2>
        {home && (
          <Link href="/formulas">
            Все 40 формул <ArrowRight size={16} />
          </Link>
        )}
      </header>
      {visible.length ? (
        <section className="formula-grid" aria-label="Формулы">
          {visible.map((f) => (
            <FormulaCard key={f.id} formula={f} />
          ))}
        </section>
      ) : (
        <section className="empty">
          <BookOpen size={36} />
          <h2>{favorites && !query ? 'Пока ничего не сохранено' : 'Формулы не найдены'}</h2>
          <p>
            {favorites && !query
              ? 'Нажми на закладку у любой формулы, чтобы добавить её сюда.'
              : 'Попробуй другое название или выбери другой раздел.'}
          </p>
          {favorites ? (
            <Link className="button primary" href="/formulas">
              Открыть библиотеку
            </Link>
          ) : (
            <button
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
            >
              Сбросить фильтры
            </button>
          )}
        </section>
      )}
      {home && (
        <p className="muted catalog-count">
          40 формул <b>·</b> 24 задачи <b>·</b> 8 калькуляторов
        </p>
      )}
    </VStack>
  );
}
