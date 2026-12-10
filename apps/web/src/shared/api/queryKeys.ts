/** Query-key factory: one place to name and invalidate cached server state. */
export const queryKeys = {
  user: ['user'] as const,
  profile: ['profile'] as const,
  plan: ['plan', 'active'] as const,
  logs: ['logs'] as const,
  entitlement: ['entitlement'] as const,
  notificationPrefs: ['notifications', 'prefs'] as const,
};
