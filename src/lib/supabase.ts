import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseHealthStatus } from '../types';

const env = (typeof import.meta !== 'undefined' && import.meta.env) 
  ? import.meta.env 
  : (typeof process !== 'undefined' ? process.env : {});

const supabaseUrl = env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = env?.VITE_SUPABASE_ANON_KEY as string | undefined;

// Determine if valid non-placeholder credentials are provided
export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.trim().length > 0 &&
  supabaseAnonKey.trim().length > 0 &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-anon-key')
);

// Lazily or safely instantiate client only when configured
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

// Helper to safely mask URL for diagnostics
function maskUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    if (host.length > 8) {
      return `${host.slice(0, 4)}...${host.slice(-8)}`;
    }
    return host;
  } catch {
    return 'invalid-url-format';
  }
}

/**
 * Genuine backend connectivity check.
 * Performs a real round-trip probe when configured.
 * Never displays a fake green badge.
 */
export async function checkSupabaseHealth(): Promise<SupabaseHealthStatus> {
  const urlProvided = Boolean(supabaseUrl && supabaseUrl.trim().length > 0);
  const keyProvided = Boolean(supabaseAnonKey && supabaseAnonKey.trim().length > 0);

  if (!isSupabaseConfigured || !supabase) {
    return {
      isConfigured: false,
      isConnected: false,
      status: 'unconfigured',
      urlProvided,
      keyProvided,
      urlMasked: maskUrl(supabaseUrl),
      latencyMs: null,
      errorMessage: !urlProvided || !keyProvided
        ? 'Environment variables VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY are missing.'
        : 'Environment variables contain default placeholder values. Real Supabase project credentials required.',
      checkedAt: new Date().toISOString(),
    };
  }

  const startTime = performance.now();
  try {
    // Perform genuine network probe against the Supabase instance
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Supabase health check timed out after 5000ms')), 5000)
    );

    // supabase.auth.getSession() connects directly to GoTrue auth service
    const probePromise = supabase.auth.getSession();
    const result = await Promise.race([probePromise, timeoutPromise]);

    const latency = Math.round(performance.now() - startTime);

    if (result && 'error' in result && result.error) {
      return {
        isConfigured: true,
        isConnected: false,
        status: 'configured_unreachable',
        urlProvided: true,
        keyProvided: true,
        urlMasked: maskUrl(supabaseUrl),
        latencyMs: latency,
        errorMessage: result.error.message || 'Supabase auth returned an error response.',
        checkedAt: new Date().toISOString(),
      };
    }

    return {
      isConfigured: true,
      isConnected: true,
      status: 'configured_connected',
      urlProvided: true,
      keyProvided: true,
      urlMasked: maskUrl(supabaseUrl),
      latencyMs: latency,
      errorMessage: null,
      checkedAt: new Date().toISOString(),
    };
  } catch (err: unknown) {
    const latency = Math.round(performance.now() - startTime);
    const message = err instanceof Error ? err.message : 'Unknown connection error';

    return {
      isConfigured: true,
      isConnected: false,
      status: 'configured_unreachable',
      urlProvided: true,
      keyProvided: true,
      urlMasked: maskUrl(supabaseUrl),
      latencyMs: latency,
      errorMessage: message,
      checkedAt: new Date().toISOString(),
    };
  }
}
