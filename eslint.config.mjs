import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ['src/themes/**/*.doc.mjs'], rules: { 'import/no-anonymous-default-export': 'off' } },
  globalIgnores([
    '.next/**',
    'next-env.d.ts',
    'src/themes/**/*.d.ts',
    'playwright-report/**',
    'test-results/**',
  ]),
]);
