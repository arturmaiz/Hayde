import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';

import { DesignShowcasePage } from '@design/showcase';
import { SignInPage, SignUpPage } from '@features/auth';
import { ExerciseDetailPage, LibraryPage } from '@features/library';
import { OnboardingPage } from '@features/onboarding';
import { TodayPage } from '@features/today';
import { LandingPage } from '@features/welcome';

import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { RedirectIfAuthed, RequireAuth, RequireOnboarding } from './guards';
import { Root } from './Root';

const NotFoundPage = lazy(() => import('./NotFoundPage'));

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      {
        element: <RedirectIfAuthed />,
        children: [
          { path: '/', element: <LandingPage /> },
          {
            element: <AuthLayout />,
            children: [
              { path: '/sign-in', element: <SignInPage /> },
              { path: '/sign-up', element: <SignUpPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/onboarding', element: <OnboardingPage /> },
          {
            element: <RequireOnboarding />,
            children: [
              {
                element: <AppShell />,
                children: [
                  { path: '/today', element: <TodayPage /> },
                  { path: '/library', element: <LibraryPage /> },
                  { path: '/library/:exerciseId', element: <ExerciseDetailPage /> },
                ],
              },
            ],
          },
        ],
      },
      ...(import.meta.env.DEV ? [{ path: '/design', element: <DesignShowcasePage /> }] : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
