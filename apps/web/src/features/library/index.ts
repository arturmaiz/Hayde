import { lazy } from 'react';

export { useExerciseSafety } from './hooks/useExerciseSafety';

export const LibraryPage = lazy(() => import('./pages/LibraryPage'));
export const ExerciseDetailPage = lazy(() => import('./pages/ExerciseDetailPage'));
