import { lazy } from 'react';

export { authApi } from './api/auth.api';
export { SessionProvider } from './components/SessionProvider';
export { useSession } from './hooks/useSession';
export { passwordSchema } from './model/auth.schema';

export const SignInPage = lazy(() => import('./pages/SignInPage'));
export const SignUpPage = lazy(() => import('./pages/SignUpPage'));
