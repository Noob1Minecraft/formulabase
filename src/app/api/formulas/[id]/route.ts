import { formulas } from '../../../../lib/catalog';
import { apiError } from '../../../../lib/api';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const formula = formulas.find((f) => f.id === id);
  return formula ? Response.json({ formula }) : apiError('NOT_FOUND', 'Формула не найдена.', 404);
}
