/** Tiny namespaced localStorage store for the in-browser demo backend. */
const PREFIX = 'hayde:demo:';

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function removeKeys(predicate: (key: string) => boolean): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(PREFIX) && predicate(key.slice(PREFIX.length))) localStorage.removeItem(key);
  }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Simulated network latency so loading states are exercised in demo mode. */
export function latency(min = 250, max = 650): Promise<unknown> {
  return sleep(min + Math.random() * (max - min));
}

export async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function uid(): string {
  return crypto.randomUUID();
}
