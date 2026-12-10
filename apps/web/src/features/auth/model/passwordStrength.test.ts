import { describe, expect, it } from 'vitest';

import { passwordStrength } from './passwordStrength';

describe('passwordStrength', () => {
  it('rates short passwords as too short', () => expect(passwordStrength('abc').score).toBe(0));
  it('penalises common patterns', () =>
    expect(passwordStrength('Password1234').score).toBeLessThanOrEqual(2));
  it('rates long varied passwords as strong', () =>
    expect(passwordStrength('Tr41n-Sm4rt-Every-Day').label).toBe('Strong'));
});
