
/**
 * Centralized Environment Configuration
 */

export const config = {
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  },
  api: {
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
    maxRetries: parseInt(import.meta.env.VITE_MAX_RETRIES || '3'),
  },
  app: {
    logLevel: import.meta.env.VITE_LOG_LEVEL || 'error', // 'info', 'warn', 'error'
    isProduction: import.meta.env.PROD,
    version: '1.0.0'
  }
};
