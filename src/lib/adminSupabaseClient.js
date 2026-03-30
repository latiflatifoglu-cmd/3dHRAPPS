import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ioufmboesliaaoqmwuma.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvdWZtYm9lc2xpYWFvcW13dW1hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzIzNTMyNywiZXhwIjoyMDc4ODExMzI3fQ.QWdCHNdWIX1NhHo6u79Uk1vodQevwJOK-zLohDukV8Y';

// Initialize the Supabase admin client
// This client uses the service role key and bypasses Row Level Security (RLS).
// It should only be used in secure backend contexts or trusted environments (like admin panels).
export const adminSupabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Optional: Test the connection and log status
(async () => {
  try {
    // Attempt to list users to verify service role key functionality
    // This action requires the service role key and is a good way to test it.
    const { data, error } = await adminSupabase.auth.admin.listUsers({ limit: 1 });

    if (error) {
      console.error('Admin Supabase Client connection test failed:', error.message);
    } else {
      console.log('Admin Supabase Client connected successfully!');
    }
  } catch (err) {
    console.error('Admin Supabase Client connection test encountered an unexpected error:', err.message);
  }
})();