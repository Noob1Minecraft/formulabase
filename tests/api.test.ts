import { it, expect } from 'vitest';
import { GET as health } from '../src/app/api/health/route';
import { GET as catalog } from '../src/app/api/formulas/route';
import { GET as detail } from '../src/app/api/formulas/[id]/route';
import { GET as quiz } from '../src/app/api/quiz/route';
import { POST as check } from '../src/app/api/quiz/check/route';
const req = (body: unknown) =>
  new Request('http://localhost/api/quiz/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
it('health and searchable catalog API work', async () => {
  expect((await health().json()).status).toBe('ok');
  const response = catalog(
    new Request('http://localhost/api/formulas?search=Пифагор&category=geometry'),
  );
  expect((await response.json()).formulas[0].id).toBe('pythagoras');
  expect(catalog(new Request('http://localhost/api/formulas?category=bad')).status).toBe(400);
});
it('returns detail and meaningful 404', async () => {
  expect(
    (
      await detail(new Request('http://localhost'), {
        params: Promise.resolve({ id: 'pythagoras' }),
      })
    ).status,
  ).toBe(200);
  expect(
    (await detail(new Request('http://localhost'), { params: Promise.resolve({ id: 'bad' }) }))
      .status,
  ).toBe(404);
});
it('quiz never publishes its answer keys', async () => {
  const body = await quiz(new Request('http://localhost/api/quiz')).json();
  expect(body.questions).toHaveLength(24);
  expect(JSON.stringify(body)).not.toMatch(/answer|explanation|tolerance/);
  expect((await quiz(new Request('http://localhost/api/quiz?category=bad'))).status).toBe(400);
});
it('server accepts correct and rejects wrong answers', async () => {
  expect((await (await check(req({ id: 'q1', answer: '1' }))).json()).correct).toBe(true);
  expect((await (await check(req({ id: 'q1', answer: '2' }))).json()).correct).toBe(false);
});
it('returns structured validation errors', async () => {
  for (const body of [
    { id: 'q1', answer: '' },
    { id: 'q1', answer: [] },
    null,
    {},
    { id: 'q1', answer: 'Infinity' },
  ]) {
    const res = await check(req(body));
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBeTruthy();
  }
  expect((await check(req({ id: 'bad', answer: '1' }))).status).toBe(404);
  expect((await check(new Request('http://localhost', { method: 'POST', body: '{' }))).status).toBe(
    400,
  );
});
it('rejects oversized submissions', async () => {
  expect((await check(req({ id: 'q1', answer: '1'.repeat(5000) }))).status).toBe(413);
});
