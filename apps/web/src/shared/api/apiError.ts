/** Normalizes any thrown value into a user-safe message (never leaks internals). */
export function toUserMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (
    error instanceof Error &&
    error.message &&
    error.message.length < 160 &&
    !/at\s|\n|sql|postgres|jwt/i.test(error.message)
  ) {
    return error.message;
  }
  return fallback;
}
