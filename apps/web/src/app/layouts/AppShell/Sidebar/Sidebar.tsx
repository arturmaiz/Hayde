import { Link, NavLink, useLocation } from 'react-router';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

import { LogoMark } from '@design/loaders';
import { SPRING } from '@design/motion';
import { cn } from '@shared/utils/cn';

import { isActive, NAV_ITEMS } from '../navItems';

/** Desktop navigation rail with a shared-layout active highlight. */
export function Sidebar({ isPremium }: { isPremium: boolean }) {
  const { pathname } = useLocation();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border px-4 py-6 md:flex">
      <Link to="/today" className="flex items-center gap-2.5 px-3">
        <LogoMark className="size-8" />
        <span className="text-lg font-semibold tracking-tight">Hayde</span>
      </Link>
      <nav aria-label="Main" className="mt-10 flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <li key={to}>
                <NavLink
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] font-medium transition-colors',
                    active ? 'text-fg' : 'text-muted hover:text-fg-2',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="side-pill"
                      transition={SPRING.layout}
                      className="absolute inset-0 rounded-lg bg-surface-2 shadow-1"
                    />
                  )}
                  <Icon className={cn('relative size-5', active && 'text-accent')} aria-hidden />
                  <span className="relative">{label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      {!isPremium && (
        <Link
          to="/premium"
          className="group grain relative overflow-hidden rounded-xl border border-accent/30 bg-surface-1 p-4"
        >
          <motion.div
            className="absolute -top-10 -right-10 size-28 rounded-full bg-accent/25 blur-2xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 5, repeat: Infinity }}
          />
          <Sparkles className="relative size-5 text-accent" aria-hidden />
          <p className="relative mt-2 font-semibold">Go Premium</p>
          <p className="relative mt-0.5 text-sm text-muted">AI plans that adapt every week.</p>
        </Link>
      )}
    </aside>
  );
}
