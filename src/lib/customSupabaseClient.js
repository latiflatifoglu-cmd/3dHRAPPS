import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ioufmboesliaaoqmwuma.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvdWZtYm9lc2xpYWFvcW13dW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyMzUzMjcsImV4cCI6MjA3ODgxMTMyN30.bPI1fpXPfbMSqhXG2wysEb27s_AXo3kzTlnBFyzvBno';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
