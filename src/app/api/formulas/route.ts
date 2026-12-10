import { searchFormulas } from '../../../lib/catalog';
import { apiError, validCategory } from '../../../lib/api';
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  if (!validCategory(category)) return apiError('INVALID_CATEGORY', 'Неизвестный раздел.');
  if (search.length > 200) return apiError('INVALID_SEARCH', 'Поиск ограничен 200 символами.');
  return Response.json({ formulas: searchFormulas(search, category) });
}
