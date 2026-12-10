import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="empty">
      <h1>Страница не найдена</h1>
      <p>Возможно, ссылка устарела. Все формулы доступны в библиотеке.</p>
      <Link className="button primary" href="/formulas">
        К формулам
      </Link>
    </section>
  );
}
