import { env } from '../../config/env';
import type { Backend } from './backend.types';
import { demoBackend } from './demoBackend';
import { supabaseBackend } from './supabaseBackend';

/** Selects the backend once: Supabase in production, the in-browser demo otherwise. */
const backend: Backend = env.demoMode ? demoBackend : supabaseBackend;

export function getBackend(): Backend {
  return backend;
}
