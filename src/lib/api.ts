export function apiError(code: string, message: string, status = 400) {
  return Response.json({ error: { code, message } }, { status });
}
export function validCategory(category: string) {
  return ['all', 'algebra', 'geometry', 'trigonometry', 'physics'].includes(category);
}
