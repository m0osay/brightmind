import type { SupabaseClient } from '@supabase/supabase-js';

// The pitch build never creates a client, even when local credentials exist.
export const supabase: SupabaseClient | null = null;
export const isDemoRequested = () => new URLSearchParams(window.location.search).has('demo');
