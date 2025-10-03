import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://itlzjhvxmzrfbizdoebi.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0bHpqaHZ4bXpyZmJpemRvZWJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0ODI0OTksImV4cCI6MjA3NTA1ODQ5OX0.LM5ZF7_m3h7auyucErH7Sbp1ID5L6QmGVGrNwGEbPCE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});