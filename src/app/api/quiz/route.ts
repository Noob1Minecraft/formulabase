import { publicQuestions } from '../../../lib/quiz.server';
import { apiError, validCategory } from '../../../lib/api';
export function GET(request: Request) {
  const category = new URL(request.url).searchParams.get('category') || 'all';
  if (!validCategory(category)) return apiError('INVALID_CATEGORY', 'Неизвестный раздел.');
  return Response.json(
    { questions: publicQuestions(category) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
