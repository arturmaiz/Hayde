export interface Strength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
}

/** Lightweight strength estimate for live UI feedback (not a security control). */
export function passwordStrength(pw: string): Strength {
  if (pw.length < 8) return { score: 0, label: 'Too short' };
  let score = 0;
  if (pw.length >= 10) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (/(.)\1{2,}|1234|password|qwerty/i.test(pw)) score -= 2;
  const clamped = Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
  return { score: clamped, label: (['Weak', 'Fair', 'Good', 'Strong'] as const)[clamped - 1]! };
}
