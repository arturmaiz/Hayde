import { type GenerateReason, getBackend } from '@shared/api';

export const planApi = {
  getActive: () => getBackend().plans.getActive(),
  generate: (reason: GenerateReason) => getBackend().plans.generate(reason),
  swapExercise: (input: { day: number; exerciseId: string }) =>
    getBackend().plans.swapExercise(input),
};
