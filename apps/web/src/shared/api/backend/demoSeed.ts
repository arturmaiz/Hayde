import { getExercise, type Plan, type SetLog, type WorkoutLog } from '@hayde/domain';

/**
 * Generates ~6 weeks of believable history for demo accounts so the progress
 * experience can be explored immediately. Clearly labeled as demo data in the UI.
 */
export function seedDemoHistory(plan: Plan, now = new Date()): WorkoutLog[] {
  const logs: WorkoutLog[] = [];
  const weeks = 6;
  let rng = 7;
  const rand = () => {
    rng = (rng * 9301 + 49297) % 233280;
    return rng / 233280;
  };

  for (let w = weeks; w >= 1; w--) {
    for (const session of plan.sessions) {
      if (rand() < 0.18) continue; // missed sessions feel real
      const date = new Date(now);
      const mondayOffset = (date.getDay() + 6) % 7;
      date.setDate(date.getDate() - mondayOffset - w * 7 + session.day);
      date.setHours(7 + Math.floor(rand() * 11), Math.floor(rand() * 60));
      if (date > now) continue;
      const progress = (weeks - w) / weeks;
      const sets: SetLog[] = [];
      for (const item of session.main) {
        const exercise = getExercise(item.exerciseId);
        const weighted = exercise
          ? exercise.equipment.some((e) => ['dumbbells', 'barbell', 'kettlebell'].includes(e))
          : false;
        const baseKg = exercise?.equipment.includes('barbell') ? 40 : 12;
        for (let s = 1; s <= item.sets; s++) {
          sets.push({
            exerciseId: item.exerciseId,
            setNumber: s,
            ...(item.reps ? { reps: Math.max(1, item.reps - (rand() < 0.2 ? 1 : 0)) } : {}),
            ...(item.durationSec
              ? { durationSec: Math.round(item.durationSec * (0.9 + progress * 0.2)) }
              : {}),
            ...(weighted ? { weightKg: Math.round(baseKg * (1 + progress * 0.25) * 2) / 2 } : {}),
            rpe: Math.round((item.rpe - 0.5 + rand()) * 2) / 2,
            painFlag: false,
          });
        }
      }
      logs.push({
        id: crypto.randomUUID(),
        planSessionDay: session.day,
        activity: session.activity,
        title: session.title,
        performedAt: date.toISOString(),
        durationMin: Math.max(10, Math.round(session.estimatedMinutes * (0.85 + rand() * 0.3))),
        perceivedExertion: Math.round(5 + rand() * 4),
        mood: 3 + Math.round(rand() * 2),
        sets,
      });
    }
  }
  return logs.sort((a, b) => a.performedAt.localeCompare(b.performedAt));
}
