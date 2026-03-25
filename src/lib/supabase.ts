/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// More robust check for valid configuration
export const isConfigured = 
  Boolean(supabaseUrl) && 
  Boolean(supabaseAnonKey) && 
  supabaseUrl.startsWith('https://') && 
  !supabaseUrl.includes('your-supabase-url');

export const supabase = isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({}, {
      get: (target, prop) => {
        if (prop === 'auth') {
          return {
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
            signInWithPassword: () => Promise.resolve({ data: {}, error: { message: 'Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.' } }),
            signUp: () => Promise.resolve({ data: {}, error: { message: 'Supabase is not configured.' } }),
            signOut: () => Promise.resolve({ error: null }),
            signInWithOAuth: () => Promise.resolve({ error: { message: 'Supabase is not configured.' } }),
            resend: () => Promise.resolve({ error: { message: 'Supabase is not configured.' } }),
          };
        }
        if (prop === 'from') {
          return () => {
            const chain = {
              select: () => chain,
              insert: () => Promise.resolve({ data: null, error: null }),
              update: () => chain,
              delete: () => chain,
              eq: () => chain,
              or: () => chain,
              in: () => chain,
              order: () => chain,
              limit: () => chain,
              maybeSingle: () => Promise.resolve({ data: null, error: null }),
              single: () => Promise.resolve({ data: null, error: null }),
              then: (cb: any) => Promise.resolve({ data: [], error: null }).then(cb),
            };
            return chain;
          };
        }
        if (prop === 'storage') {
          return {
            from: () => ({
              upload: () => Promise.resolve({ data: {}, error: null }),
              getPublicUrl: () => ({ data: { publicUrl: '' } }),
            }),
          };
        }
        return () => {};
      }
    }) as any;

// Connectivity check removed to reduce console noise. 
// The Supabase client handles its own connection state.
