import type { Metadata } from 'next';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import 'katex/dist/katex.min.css';
import './globals.css';
import { Shell } from '../components/shell';
export const metadata: Metadata = {
  title: { default: 'FormulaBase — формулы, которые понятны', template: '%s · FormulaBase' },
  description:
    '40 формул математики и физики, 24 задачи и 8 калькуляторов. Для 9–11 классов, без регистрации и оплаты.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
