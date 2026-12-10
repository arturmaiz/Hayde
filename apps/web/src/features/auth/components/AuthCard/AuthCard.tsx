import type { ReactNode } from 'react';
import { motion } from 'motion/react';

import { fadeUp, staggerContainer } from '@design/motion';

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <motion.div
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="show"
      className="w-full max-w-md"
    >
      <motion.h1 variants={fadeUp} className="text-title font-semibold">
        {title}
      </motion.h1>
      <motion.p variants={fadeUp} className="mt-2 text-fg-2">
        {subtitle}
      </motion.p>
      <motion.div variants={fadeUp} className="mt-8">
        {children}
      </motion.div>
      {footer && (
        <motion.div variants={fadeUp} className="mt-8 text-center text-sm text-muted">
          {footer}
        </motion.div>
      )}
    </motion.div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-muted uppercase">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
