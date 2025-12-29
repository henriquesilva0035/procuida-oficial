import { createClient } from '@supabase/supabase-js';


/*
const supabaseUrl = 'https://nqsokzsjibhibyfeyuqj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xc29renNqaWJoaWJ5ZmV5dXFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1ODEyMzQsImV4cCI6MjA3MTE1NzIzNH0.qYFRtodck92bq1l7_fuxKBXKPo0XFu693VIxA1uBYNQ';
*/


// --- CÓDIGO NOVO E CORRIGIDO ---
// Agora, as chaves são lidas de forma segura do arquivo de ambiente .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;


export const supabase = createClient(supabaseUrl, supabaseAnonKey);