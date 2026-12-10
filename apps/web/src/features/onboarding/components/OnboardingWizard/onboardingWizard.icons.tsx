import {
  Activity,
  Dumbbell,
  Flame,
  Flower2,
  Footprints,
  Leaf,
  Orbit,
  Sprout,
  TrendingUp,
  Trophy,
  Waves,
  Zap,
} from 'lucide-react';

import type { ActivityType, ExperienceLevel, Goal } from '@hayde/domain';

const cls = 'size-5';

export const GOAL_ICONS: Record<Goal, React.ReactNode> = {
  muscle_gain: <Dumbbell className={cls} />,
  fat_loss: <Flame className={cls} />,
  endurance: <Footprints className={cls} />,
  flexibility: <Flower2 className={cls} />,
  general_fitness: <Activity className={cls} />,
  mobility_recovery: <Leaf className={cls} />,
};

export const ACTIVITY_ICONS: Record<ActivityType, React.ReactNode> = {
  strength: <Dumbbell className={cls} />,
  running: <Footprints className={cls} />,
  yoga: <Flower2 className={cls} />,
  pilates: <Waves className={cls} />,
  hiit: <Zap className={cls} />,
  mobility: <Orbit className={cls} />,
};

export const EXPERIENCE_ICONS: Record<ExperienceLevel, React.ReactNode> = {
  beginner: <Sprout className={cls} />,
  intermediate: <TrendingUp className={cls} />,
  advanced: <Trophy className={cls} />,
};
