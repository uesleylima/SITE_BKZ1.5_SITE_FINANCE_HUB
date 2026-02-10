import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jdtwymobbdnnjcfgbnsx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkdHd5bW9iYmRubmpjZmdibnN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNTIzMjMsImV4cCI6MjA4MTkyODMyM30.8KbJRkmx3MXZyXWuobBBqkEGYRMoaZSzuxFH8e3cs2c';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
