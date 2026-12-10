'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { VStack } from '@astryxdesign/core/VStack';
import { usePreferences } from './preferences';
export function Pricing() {
  const { value, togglePro } = usePreferences();
  return (
    <VStack gap={6}>
      <section className="page-heading">
        <h1>Больше практики. Без оплаты.</h1>
        <p>Попробуй возможности Pro в учебной демонстрации.</p>
      </section>
      <p className="notice">
        <strong>Это симуляция подписки.</strong> Деньги не списываются. Банковские данные и
        регистрация не нужны.
      </p>
      <section className="pricing-grid">
        <article className="plan">
          <h2>Free</h2>
          <p className="price">0 ₸</p>
          <p>База для ежедневной подготовки.</p>
          <ul>
            {[
              'Все 40 формул и примеры',
              '8 калькуляторов',
              'Поиск и избранное',
              'Пробная тренировка из 4 задач',
              'Локальный прогресс',
            ].map((t) => (
              <li key={t}>
                <Check size={17} />
                {t}
              </li>
            ))}
          </ul>
          <Link className="button secondary" href="/formulas">
            Открыть библиотеку
          </Link>
        </article>
        <article className="plan pro-plan">
          <h2>
            <Sparkles size={23} /> Pro Demo
          </h2>
          <p className="price">
            990 ₸ <small>/ месяц</small>
          </p>
          <p>Условная цена будущей подписки. Сейчас — бесплатно.</p>
          <ul>
            {[
              'Всё из Free',
              '24 задачи по четырём темам',
              'Тематические тренировки',
              'Повтор ошибок',
              'Никаких реальных платежей',
            ].map((t) => (
              <li key={t}>
                <Check size={17} />
                {t}
              </li>
            ))}
          </ul>
          <button className="button primary" aria-pressed={value.pro} onClick={togglePro}>
            {value.pro ? 'Отключить Pro Demo' : 'Активировать Pro Demo'}
          </button>
          <p role="status">
            {value.pro
              ? 'Pro Demo активен — все тренировки открыты.'
              : 'Демо можно отключить в любой момент.'}
          </p>
          {value.pro && (
            <Link href="/trainer">
              Перейти к тренировкам <Check size={16} />
            </Link>
          )}
        </article>
      </section>
      <p className="muted">
        Demo-флаг хранится в браузере. Это демонстрация интерфейса, а не защищённая система
        подписок.
      </p>
    </VStack>
  );
}
export function Progress() {
  const { value, reset } = usePreferences();
  const [confirm, setConfirm] = useState(false);
  const mastered = Object.values(value.latest).filter(Boolean).length;
  return (
    <VStack gap={6}>
      <section className="page-heading">
        <h1>Каждое решение — шаг вперёд.</h1>
        <p>Твои результаты хранятся только в этом браузере.</p>
      </section>
      <section className="progress-stats">
        <article>
          <strong>{value.total}</strong>
          <p>проверенных ответов</p>
        </article>
        <article>
          <strong>{mastered} / 24</strong>
          <p>задач решено в последней попытке</p>
        </article>
        <article>
          <strong>{value.favorites.length}</strong>
          <p>формул в избранном</p>
        </article>
      </section>
      <progress value={mastered} max={24} aria-label="Освоено задач" />
      <Link className="button primary" href="/trainer">
        Продолжить практику
      </Link>
      <section className="reset-panel">
        <h2>Управление данными</h2>
        <p>Сброс удалит избранное, результаты и Pro Demo в этом браузере.</p>
        {confirm ? (
          <section className="actions">
            <button
              className="button danger"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Подтвердить сброс
            </button>
            <button className="button secondary" onClick={() => setConfirm(false)}>
              Отмена
            </button>
          </section>
        ) : (
          <button className="button secondary" onClick={() => setConfirm(true)}>
            Сбросить данные
          </button>
        )}
      </section>
    </VStack>
  );
}
