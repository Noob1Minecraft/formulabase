# FormulaBase Implementation Plan

**Goal:** Полноценный каталог, тренажёр, калькуляторы и публичный fullstack deploy.
**Architecture:** Next.js Route Handlers; immutable catalog, server-only quiz key; local browser persistence.
**Tech Stack:** Next.js, React, TypeScript, KaTeX, Vitest, Playwright.
**Spec:** ../specs/2026-12-10-formulabase-design.md

## Constraints

40+ формул; 24+ задач; 8+ калькуляторов. Без платежей, обязательной регистрации, базы и платных сервисов. Отдельная папка и репозиторий.

## Review Focus

Пустой и некорректный ввод; недоступный localStorage; повторная отправка ответа; утечка ключей в клиент; мобильная прокрутка.

## Tasks

- [x] Scaffold: pinned dependencies, lint/typecheck/test/build scripts, separate git history.
- [x] Content and domain: tests for catalog count, rendered math, independent examples, all calculator valid/domain cases; implement src/lib/catalog.ts and calculators.ts.
- [x] API: tests for public quiz payload, correct/incorrect/comma/tolerance/invalid answers; implement server-only questions and route handlers.
- [x] UI: shell, catalog, detail, favorites, trainer, pricing, calculators, progress; browser tests for filters, persistence, theme, full quiz, retry and mobile.
- [x] Verification: lint, typecheck, unit/API tests, production build, browser checks, review client artifacts for answer leakage.
- [x] Publish: reviewed public repository, free Vercel deployment, anonymous production checks, README and Russian report.

Execution: autonomous inline, as requested. Each deliverable committed separately; tests precede domain implementation. Deployment authorization supplied in the original request.
