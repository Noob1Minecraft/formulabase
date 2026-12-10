'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavItem } from '@astryxdesign/core/SideNav';
import { VStack } from '@astryxdesign/core/VStack';
import { Theme } from '@astryxdesign/core/theme';
import {
  BookOpen,
  Bookmark,
  House,
  Dumbbell,
  Calculator,
  ChartNoAxesCombined,
  Sparkles,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-react';
import { themes } from '../astryx-themes';

import '@astryxdesign/theme-neutral/fonts.css';
import { usePreferences } from './preferences';
const nav = [
  { href: '/', label: 'Обзор', icon: House },
  { href: '/formulas', label: 'Все формулы', icon: BookOpen },
  { href: '/favorites', label: 'Избранное', icon: Bookmark },
  { href: '/trainer', label: 'Тренажёр', icon: Dumbbell },
  { href: '/calculators', label: 'Калькуляторы', icon: Calculator },
  { href: '/progress', label: 'Мой прогресс', icon: ChartNoAxesCombined },
  { href: '/pricing', label: 'Pro Demo', icon: Sparkles },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { value, toggleTheme } = usePreferences();
  const brand = (
    <Link className="brand" href="/" aria-label="FormulaBase — главная">
      <i>ƒ</i>FormulaBase
    </Link>
  );
  return (
    <Theme theme={themes.formulabase} mode={value.dark ? 'dark' : 'light'}>
      <section className="application" data-mode={value.dark ? 'dark' : 'light'}>
        <AppShell
          height="auto"
          variant="surface"
          sideNav={
            <SideNav
              header={brand}
              footer={
                <VStack gap={2} padding={4}>
                  <p className="muted">Учись в своём темпе.</p>
                  <Link href="/pricing" className="sidebar-cta">
                    {value.pro ? 'Pro Demo активен' : 'Попробовать Pro Demo'}{' '}
                    <ArrowUpRight size={16} />
                  </Link>
                  <small>Бесплатная симуляция</small>
                </VStack>
              }
            >
              {nav.map((n) => (
                <SideNavItem
                  key={n.href}
                  href={n.href}
                  label={n.label}
                  icon={<n.icon size={20} />}
                  isSelected={path === n.href}
                />
              ))}
            </SideNav>
          }
        >
          <VStack className="page-frame" gap={6}>
            <header className="topbar">
              <p className="breadcrumb">
                Библиотека <b>/</b> {nav.find((n) => n.href === path)?.label || 'Формула'}
              </p>
              <button
                className="theme-button"
                onClick={toggleTheme}
                aria-label={value.dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
              >
                {value.dark ? <Sun size={19} /> : <Moon size={19} />}
                <small>{value.dark ? 'Светлая тема' : 'Тёмная тема'}</small>
              </button>
            </header>
            <header className="mobile-header">
              {brand}
              <nav aria-label="Навигация">
                {nav.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={path === n.href ? 'page' : undefined}
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </header>
            {!value.storageAvailable && (
              <p role="status" className="notice">
                Хранилище браузера недоступно. Избранное и прогресс сохранятся только до закрытия
                страницы.
              </p>
            )}
            {children}
            <footer className="footer">
              <p>
                FormulaBase <b>·</b> Понимать. Применять. Решать.
              </p>
              <Link href="/pricing">Без регистрации и оплаты</Link>
            </footer>
          </VStack>
        </AppShell>
      </section>
    </Theme>
  );
}
