'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="empty" role="alert">
      <h1>Не удалось открыть страницу</h1>
      <p>Попробуйте ещё раз.</p>
      <button className="button primary" onClick={reset}>
        Повторить
      </button>
    </section>
  );
}
