import { Link, useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

import { LogoMark } from '@design/loaders';
import { fadeUp, staggerContainer } from '@design/motion';
import { Button } from '@design/primitives';
import { Reveal } from '@design/transitions';

import { ActivityMarquee } from '../components/ActivityMarquee';
import { FeatureGrid } from '../components/FeatureGrid';
import { HeroVisual } from '../components/HeroVisual';

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-[max(20px,env(safe-area-inset-top))]">
        <Link to="/" className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-lg font-semibold tracking-tight">Hayde</span>
        </Link>
        <Button variant="ghost" size="sm" onClick={() => navigate('/sign-in')}>
          Sign in
        </Button>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pt-14 pb-16 lg:grid-cols-2 lg:pt-24">
        <motion.div variants={staggerContainer(0.08, 0.1)} initial="hidden" animate="show">
          <motion.p
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-1 px-3 py-1 text-xs font-medium text-fg-2"
          >
            <span className="size-1.5 rounded-full bg-accent" /> Strength · Running · Yoga · Pilates
            · HIIT · Mobility
          </motion.p>
          <motion.h1 variants={fadeUp} className="mt-6 text-display font-semibold">
            Training that <span className="text-gradient">bends around your body</span>.
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-5 max-w-lg text-lg text-fg-2">
            Personal plans built around your goals and your injuries — with 3D form coaching and
            plans that evolve every few weeks so you never stop growing.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              magnetic
              rightIcon={<ArrowRight className="size-4" />}
              onClick={() => navigate('/sign-up')}
            >
              Build my plan — free
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/sign-in')}>
              I have an account
            </Button>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-4 text-sm text-muted">
            No credit card. Takes 2 minutes.
          </motion.p>
        </motion.div>
        <HeroVisual />
      </section>

      <ActivityMarquee />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="text-title font-semibold">Everything a great coach would do.</h2>
          <p className="mt-2 max-w-xl text-fg-2">
            Hayde combines sports-science rules with AI to write your program, protect your joints
            and keep you consistent.
          </p>
        </Reveal>
        <div className="mt-10">
          <FeatureGrid />
        </div>
      </section>

      <footer className="border-t border-border px-6 py-10 text-center text-sm text-muted">
        <p>
          Hayde provides general fitness guidance, not medical advice. Consult a professional before
          starting if you have a health condition.
        </p>
        <p className="mt-3 space-x-4">
          <Link to="/legal/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <Link to="/legal/terms" className="hover:text-fg">
            Terms
          </Link>
        </p>
      </footer>
    </div>
  );
}
