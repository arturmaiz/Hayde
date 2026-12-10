import { Activity, Box, ShieldCheck, Sparkles } from 'lucide-react';

import { Card } from '@design/primitives';
import { Reveal } from '@design/transitions';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'A plan written for you',
    body: 'Tell us your goal, schedule and equipment. Your plan is built in seconds and refreshes every block so you keep progressing.',
    color: 'var(--accent)',
  },
  {
    icon: ShieldCheck,
    title: 'Injury-aware by design',
    body: 'Sore knee? Cranky shoulder? Every exercise is screened against your body and swapped for a safer variation — with the reason shown.',
    color: 'var(--act-running)',
  },
  {
    icon: Box,
    title: '3D form coach',
    body: 'Rotate, slow down and study every movement on an interactive 3D model with the target muscles highlighted. No videos, no leaving the app.',
    color: 'var(--act-yoga)',
  },
  {
    icon: Activity,
    title: 'Progress you can feel',
    body: 'Streaks, strength trends, consistency heatmaps and milestones — beautifully visualized so you see how far you’ve come.',
    color: 'var(--act-strength)',
  },
];

export function FeatureGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FEATURES.map(({ icon: Icon, title, body, color }, i) => (
        <Reveal key={title} delay={i * 0.06}>
          <Card interactive padding="lg" className="h-full">
            <span
              className="grid size-11 place-items-center rounded-xl"
              style={{ background: `color-mix(in oklch, ${color} 16%, transparent)`, color }}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-5 text-heading font-semibold">{title}</h3>
            <p className="mt-2 text-fg-2">{body}</p>
          </Card>
        </Reveal>
      ))}
    </div>
  );
}
