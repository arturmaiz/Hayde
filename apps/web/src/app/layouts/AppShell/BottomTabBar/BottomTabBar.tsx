import { NavLink, useLocation } from 'react-router';
import { motion } from 'motion/react';

import { SPRING } from '@design/motion';
import { useHaptics, useScrollDirection } from '@shared/hooks';
import { cn } from '@shared/utils/cn';

import { isActive, NAV_ITEMS } from '../navItems';

/** Mobile tab bar: glass surface, sliding active pill, spring icon bounce, hides on scroll down. */
export function BottomTabBar() {
  const { pathname } = useLocation();
  const direction = useScrollDirection();
  const haptic = useHaptics();

  return (
    <motion.nav
      aria-label="Main"
      initial={false}
      animate={{ y: direction === 'down' ? 110 : 0 }}
      transition={SPRING.gentle}
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="glass mx-auto flex max-w-md items-center justify-between rounded-2xl border border-border-strong p-1.5 shadow-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = isActive(pathname, to);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                onClick={() => haptic('tap')}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.68rem] font-medium transition-colors',
                  active ? 'text-fg' : 'text-muted',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    transition={SPRING.layout}
                    className="absolute inset-0 rounded-xl bg-surface-3"
                  />
                )}
                <motion.span
                  className="relative"
                  animate={active ? { scale: [1, 1.22, 1], y: [0, -2, 0] } : { scale: 1 }}
                  transition={SPRING.bouncy}
                >
                  <Icon
                    className={cn('size-[22px]', active && 'text-accent')}
                    strokeWidth={active ? 2.4 : 1.9}
                    aria-hidden
                  />
                </motion.span>
                <span className="relative">{label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
