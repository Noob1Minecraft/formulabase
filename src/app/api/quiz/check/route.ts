import { checkAnswer, QuizError } from '../../../../lib/quiz.server';
import { apiError } from '../../../../lib/api';
export async function POST(request: Request) {
  try {
    if (Number(request.headers.get('content-length')) > 4096)
      return apiError('TOO_LARGE', 'Слишком большой запрос.', 413);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 4096)
      return apiError('TOO_LARGE', 'Слишком большой запрос.', 413);
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return apiError('INVALID_JSON', 'Некорректный JSON.');
    }
    if (!body || typeof body !== 'object' || Array.isArray(body))
      return apiError('INVALID_BODY', 'Ожидается объект с id и answer.');
    const result = checkAnswer(body.id, body.answer);
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof QuizError)
      return apiError(e.status === 404 ? 'NOT_FOUND' : 'INVALID_ANSWER', e.message, e.status);
    return apiError('INTERNAL_ERROR', 'Не удалось проверить ответ.', 500);
  }
}
