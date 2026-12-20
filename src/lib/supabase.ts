import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('VITE_SUPABASE_URL:', supabaseUrl);
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseKey ? '[REDACTED]' : 'MISSING');
  throw new Error('Missing Supabase environment variables');
}

// Create Supabase client with enhanced error handling and retry logic
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    debug: true
  },
  global: {
    headers: { 'x-custom-retry': 'true' }
  }
});

// Enhanced error formatting
export const formatError = (error: unknown): string => {
  if (error instanceof Error) {
    if (error.message.includes('Failed to fetch')) {
      return 'Connection error. Please check your internet connection and try again.';
    }
    return error.message;
  }
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }
  return 'An unexpected error occurred';
};

// Enhanced retry operation with exponential backoff
export function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000
): Promise<T> {
  return new Promise((resolve, reject) => {
    function attempt(retriesLeft: number, delay: number) {
      operation()
        .then(resolve)
        .catch((error) => {
          console.warn(`Operation failed. Retries left: ${retriesLeft}`, error);
          
          if (retriesLeft === 0) {
            reject(error);
            return;
          }

          setTimeout(() => {
            attempt(retriesLeft - 1, delay * 2);
          }, delay);
        });
    }

    attempt(maxRetries, initialDelay);
  });
}

// Check if Supabase is properly configured
export function isSupabaseConfigured(): boolean {
  const isConfigured = !!supabaseUrl && !!supabaseKey;
  console.log(`Supabase Configuration: ${isConfigured ? '✅ Configured' : '❌ Not Configured'}`);
  return isConfigured;
}

// Check connection status
export async function checkConnection() {
  try {
    const { error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);

    if (error) {
      console.error('❌ Supabase Connection Error:', error);
      return false;
    }

    console.log('🌐 Supabase Connection: Successful');
    return true;
  } catch (err) {
    console.error('❌ Supabase Connection Check Failed:', err);
    return false;
  }
}

// Log any authentication state changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log(`🔐 Auth State Change: ${event}`);
  console.log('Session:', session ? 'Active' : 'Inactive');
  
  if (session) {
    console.log('User ID:', session.user?.id);
    console.log('User Email:', session.user?.email);
  }
});