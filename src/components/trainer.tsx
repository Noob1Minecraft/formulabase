'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, RotateCcw, Target } from 'lucide-react';
import { VStack } from '@astryxdesign/core/VStack';
import { categories } from '../lib/catalog';
import { usePreferences } from './preferences';
type Question = { id: string; category: string; prompt: string; unit: string; hint: string };
type Feedback = { correct: boolean; explanation: string };
export function Trainer() {
  const { value, record } = usePreferences();
  const [items, setItems] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const pending = useRef(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const mistakes = Object.entries(value.latest)
    .filter(([, correct]) => !correct)
    .map(([id]) => id);
  async function start(category = 'sample', review = false) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/quiz?category=${category === 'sample' ? 'all' : category}`, {
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Не удалось загрузить задачи.');
      let list: Question[] = data.questions;
      if (category === 'sample')
        list = ['q1', 'q7', 'q13', 'q19'].map((id) => list.find((q) => q.id === id)!);
      if (review) list = list.filter((q) => mistakes.includes(q.id));
      if (!list.length) throw new Error('Ошибок для повтора пока нет.');
      setItems(list);
      setSessionTitle(
        review
          ? 'Работа над ошибками'
          : category === 'sample'
            ? 'Пробная тренировка'
            : categories.find((c) => c.id === category)?.name || 'Все темы',
      );
      setIndex(0);
      setResults([]);
      setAnswer('');
      setFeedback(null);
      setHint(false);
      setFinished(false);
    } catch (e) {
      setError(
        (e as Error).message === 'The operation was aborted due to timeout'
          ? 'Сервер не ответил. Повторите попытку.'
          : (e as Error).message,
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || feedback || !items[index]) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/quiz/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: items[index].id, answer }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Ошибка проверки. Повторите отправку.');
      setFeedback(data);
      setResults((r) => [...r, { id: items[index].id, correct: data.correct }]);
      record(items[index].id, data.correct);
    } catch {
      setError(
        'Не удалось проверить ответ. Проверьте ввод и соединение, затем повторите отправку.',
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  function retry() {
    const ids = results.filter((r) => !r.correct).map((r) => r.id);
    setItems(items.filter((q) => ids.includes(q.id)));
    setIndex(0);
    setResults([]);
    setAnswer('');
    setFeedback(null);
    setHint(false);
    setFinished(false);
    setError('');
  }
  function menu() {
    setItems([]);
    setResults([]);
    setFinished(false);
    setError('');
  }
  const q = items[index];
  return (
    <VStack gap={6}>
      <section className="page-heading">
        <h1>Знания становятся навыком.</h1>
        <p>Одна задача за раз. Проверка на сервере, понятное объяснение после ответа.</p>
      </section>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!items.length ? (
        <>
          <section className="training-intro">
            <Target size={35} />
            <h2>Проверим основы?</h2>
            <p>Четыре задачи из разных разделов. Без таймера — думай столько, сколько нужно.</p>
            <button className="button primary" disabled={busy} onClick={() => start()}>
              {busy ? 'Загружаем…' : 'Начать пробную тренировку'}
              <ArrowRight size={18} />
            </button>
            <small>Вводи только число. Десятичная запятая или точка; погрешность ±0,001.</small>
          </section>
          <section>
            <header className="section-header">
              <h2>Практика по темам</h2>
              <small>{value.pro ? 'Pro Demo активен' : 'Доступно в Pro Demo'}</small>
            </header>
            <section className="topic-grid">
              {categories
                .filter((c) => c.id !== 'all')
                .map((c) => (
                  <article key={c.id} className="topic">
                    <h3>{c.name}</h3>
                    <p>6 задач · разбор каждого решения</p>
                    {value.pro ? (
                      <button disabled={busy} onClick={() => start(c.id)}>
                        Начать <ArrowRight size={16} />
                      </button>
                    ) : (
                      <Link href="/pricing">
                        Открыть бесплатно в Pro Demo <ArrowRight size={16} />
                      </Link>
                    )}
                  </article>
                ))}
            </section>
          </section>
          <section className="review-row">
            <VStack gap={2}>
              <h2>Работа над ошибками</h2>
              <p>
                Осталось разобрать: {mistakes.length}. Учитываем последнюю попытку по каждой задаче.
              </p>
            </VStack>
            {value.pro ? (
              <button
                className="button secondary"
                disabled={busy || !mistakes.length}
                onClick={() => start('all', true)}
              >
                Повторить ошибки
              </button>
            ) : (
              <Link href="/pricing">Активировать Pro Demo</Link>
            )}
          </section>
        </>
      ) : finished ? (
        <section className="summary">
          <Check size={36} />
          <h2>Тренировка завершена</h2>
          <p className="score">
            {results.filter((r) => r.correct).length} / {results.length}
          </p>
          <p>Правильных ответов. Прогресс сохранён в этом браузере.</p>
          <section className="actions">
            {results.some((r) => !r.correct) &&
              (value.pro ? (
                <button onClick={retry} className="button primary">
                  <RotateCcw size={18} />
                  Повторить ошибки
                </button>
              ) : (
                <Link href="/pricing" className="button primary">
                  Повтор ошибок в Pro Demo
                </Link>
              ))}
            <button onClick={menu} className="button secondary">
              К выбору темы
            </button>
          </section>
        </section>
      ) : (
        <section className="quiz-panel">
          <header className="section-header">
            <small>{sessionTitle}</small>
            <small>
              Задача {index + 1} из {items.length}
            </small>
          </header>
          <progress
            value={index + (feedback ? 1 : 0)}
            max={items.length}
            aria-label="Ход тренировки"
          />
          <h2 tabIndex={-1}>{q.prompt}</h2>
          <form onSubmit={submit}>
            <label className="field">
              Твой ответ {q.unit && `(${q.unit})`}
              <input
                autoFocus
                key={q.id}
                inputMode="decimal"
                value={answer}
                maxLength={100}
                required
                disabled={!!feedback || busy}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Например, 2,5"
              />
            </label>
            <small>Только число, без единиц. Допуск: ±0,001.</small>
            {!feedback && (
              <section className="actions">
                <button className="button primary" type="submit" disabled={busy || !answer.trim()}>
                  {busy ? 'Проверяем…' : 'Проверить ответ'}
                </button>
                <button type="button" className="button secondary" onClick={() => setHint(!hint)}>
                  Подсказка
                </button>
              </section>
            )}
          </form>
          {hint && !feedback && <p className="notice">{q.hint}</p>}
          {feedback && (
            <section
              className={`feedback ${feedback.correct ? 'correct' : 'incorrect'}`}
              role="status"
            >
              <h3>{feedback.correct ? 'Верно!' : 'Пока не совсем.'}</h3>
              <p>{feedback.explanation}</p>
              <button
                className="button primary"
                onClick={() => {
                  if (index + 1 === items.length) setFinished(true);
                  else {
                    setIndex(index + 1);
                    setAnswer('');
                    setFeedback(null);
                    setHint(false);
                    setError('');
                  }
                }}
              >
                {index + 1 === items.length ? 'Посмотреть результат' : 'Следующая задача'}
                <ArrowRight size={17} />
              </button>
            </section>
          )}
          <button className="text-button" disabled={busy} onClick={menu}>
            Завершить и вернуться к темам
          </button>
        </section>
      )}
    </VStack>
  );
}
