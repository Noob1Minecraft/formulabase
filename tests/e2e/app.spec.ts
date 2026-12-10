import { test, expect } from '@playwright/test';
test('search, categories, favorites persist, and theme', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/formulas');
  await expect(page.getByRole('heading', { name: 'Библиотека формул', exact: true })).toBeVisible();
  await expect(page.locator('.formula-card')).toHaveCount(40);
  await page.getByRole('textbox', { name: 'Поиск формул' }).fill('Пифагор');
  await expect(page.locator('.formula-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Добавить в избранное' }).click();
  await page.goto('/favorites');
  await expect(page.locator('.formula-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.formula-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click();
  await page.reload();
  await expect(page.locator('.application')).toHaveAttribute('data-mode', 'dark');
  await page.getByRole('button', { name: 'Включить светлую тему' }).click();
  await page.goto('/formulas');
  await page.getByRole('button', { name: 'Физика', exact: true }).click();
  await expect(page.locator('.formula-card')).toHaveCount(10);
  await page.getByRole('textbox', { name: 'Поиск формул' }).fill('zzzz');
  await expect(page.getByRole('heading', { name: 'Формулы не найдены' })).toBeVisible();
  expect(errors).toEqual([]);
});
test('formula detail, calculator validation, and no horizontal page overflow', async ({ page }) => {
  await page.goto('/formulas/pythagoras');
  await expect(page.getByRole('heading', { name: 'Теорема Пифагора', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Рассчитать' }).click();
  await expect(page.locator('output.result')).toContainText('5 см');
  await page.getByLabel('Катет a (см)').fill('-3');
  await page.getByRole('button', { name: 'Рассчитать' }).click();
  await expect(page.locator('.error[role=alert]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.goto('/calculators');
  await expect(page.locator('.calculator')).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
test('free quiz, simulated Pro, thematic practice, mistake retry, and progress reset', async ({
  page,
}) => {
  await page.goto('/trainer');
  await page.getByRole('button', { name: 'Начать пробную тренировку' }).click();
  for (let i = 0; i < 4; i++) {
    await page.getByRole('textbox', { name: /Твой ответ/ }).fill(['1', '5', '0,5', '12'][i]);
    await page.getByRole('button', { name: 'Проверить ответ' }).click();
    await expect(page.getByRole('heading', { name: 'Верно!', exact: true })).toBeVisible();
    await page
      .getByRole('button', { name: i === 3 ? 'Посмотреть результат' : 'Следующая задача' })
      .click();
  }
  await expect(page.getByText('4 / 4', { exact: true })).toBeVisible();
  await page.goto('/pricing');
  await page.getByRole('button', { name: 'Активировать Pro Demo' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Отключить Pro Demo' })).toBeVisible();
  await page.goto('/trainer');
  await page
    .locator('.topic')
    .filter({ has: page.getByRole('heading', { name: 'Алгебра', exact: true }) })
    .getByRole('button', { name: 'Начать', exact: false })
    .click();
  for (let i = 0; i < 6; i++) {
    await page
      .getByRole('textbox', { name: /Твой ответ/ })
      .fill(i === 0 ? '0' : ['1', '6', '25', '14', '30', '8'][i]);
    await page.getByRole('button', { name: 'Проверить ответ' }).click();
    await expect(page.locator('.feedback')).toBeVisible();
    await page
      .getByRole('button', { name: i === 5 ? 'Посмотреть результат' : 'Следующая задача' })
      .click();
  }
  await expect(page.getByText('5 / 6', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Повторить ошибки', exact: true }).click();
  await expect(page.getByText('Задача 1 из 1')).toBeVisible();
  await page.getByRole('textbox', { name: /Твой ответ/ }).fill('1');
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await page.getByRole('button', { name: 'Посмотреть результат' }).click();
  await expect(page.getByText('1 / 1', { exact: true })).toBeVisible();
  await page.goto('/progress');
  await expect(page.getByText('11', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Сбросить данные' }).click();
  await page.getByRole('button', { name: 'Подтвердить сброс' }).click();
  await expect(page.getByText('0 / 24', { exact: true })).toBeVisible();
});
test('network errors can be retried and duplicate checks do not double count', async ({ page }) => {
  await page.goto('/trainer');
  await page.route('**/api/quiz?*', (route) => route.abort());
  await page.getByRole('button', { name: 'Начать пробную тренировку' }).click();
  await expect(page.locator('.error[role=alert]')).toBeVisible();
  await page.unroute('**/api/quiz?*');
  await page.getByRole('button', { name: 'Начать пробную тренировку' }).click();
  await page.getByRole('textbox', { name: /Твой ответ/ }).fill('1');
  await page.route('**/api/quiz/check', (route) => route.abort());
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.locator('.error[role=alert]')).toBeVisible();
  await page.unroute('**/api/quiz/check');
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByRole('heading', { name: 'Верно!', exact: true })).toBeVisible();
  await page.goto('/progress');
  await expect(page.getByText('1', { exact: true })).toBeVisible();
});
test('blocked localStorage does not crash the application', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('/formulas');
  await expect(page.getByText(/Хранилище браузера недоступно/)).toBeVisible();
  await page.locator('.formula-card').first().getByRole('button').click();
  await expect(page.locator('.formula-card').first().getByRole('button')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
test('corrupt localStorage is recovered safely', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('formulabase-v1', '{broken'));
  await page.goto('/favorites');
  await expect(page.getByRole('heading', { name: 'Пока ничего не сохранено' })).toBeVisible();
  await page.goto('/progress');
  await expect(page.getByText('0 / 24', { exact: true })).toBeVisible();
});
test('simultaneous submissions are checked only once', async ({ page }) => {
  let requests = 0;
  await page.goto('/trainer');
  await page.getByRole('button', { name: 'Начать пробную тренировку' }).click();
  await page.getByRole('textbox', { name: /Твой ответ/ }).fill('1');
  await page.route('**/api/quiz/check', async (route) => {
    requests++;
    const response = await route.fetch();
    await route.fulfill({ response });
  });
  await Promise.all([
    page.locator('.quiz-panel form').dispatchEvent('submit'),
    page.locator('.quiz-panel form').dispatchEvent('submit'),
  ]);
  await expect(page.getByRole('heading', { name: 'Верно!', exact: true })).toBeVisible();
  expect(requests).toBe(1);
  await page.goto('/progress');
  await expect(page.getByText('1', { exact: true })).toBeVisible();
});
test('all public pages and backend endpoints are available anonymously', async ({
  page,
  request,
}, info) => {
  for (const path of [
    '/',
    '/formulas',
    '/favorites',
    '/trainer',
    '/calculators',
    '/pricing',
    '/progress',
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1:visible')).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
  expect((await request.get('/api/health')).status()).toBe(200);
  const catalog = await (await request.get('/api/formulas')).json();
  expect(catalog.formulas).toHaveLength(40);
  const payload = await (await request.get('/api/quiz')).json();
  expect(payload.questions).toHaveLength(24);
  expect(JSON.stringify(payload)).not.toMatch(/answer|tolerance|explanation/);
  const result = await request.post('/api/quiz/check', { data: { id: 'q1', answer: '1' } });
  expect((await result.json()).correct).toBe(true);
  expect((await request.get('/api/formulas/pythagoras')).status()).toBe(200);
  await page.goto('/');
  await page.screenshot({ path: `test-results/home-${info.project.name}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click();
  await page.screenshot({
    path: `test-results/home-${info.project.name}-dark.png`,
    fullPage: true,
  });
});
