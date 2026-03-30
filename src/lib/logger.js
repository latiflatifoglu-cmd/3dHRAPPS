import { supabase } from './customSupabaseClient';

/**
 * Logs an activity to the audit_logs table.
 * 
 * @param {Object} params - Log parameters
 * @param {string} params.action - The action performed (e.g., 'CREATE', 'UPDATE', 'DELETE')
 * @param {string} params.resource - The resource affected (e.g., 'Participant', 'Company')
 * @param {string} params.details - Description of the change
 * @param {Object} params.user - The current user object (from useAuth)
 * @param {string} [params.companyId] - The company ID context (optional, defaults to user's company)
 * @param {Object} [params.metadata] - Additional JSON data
 */
export const logActivity = async ({ action, resource, details, user, companyId = null, metadata = {} }) => {
  if (!user) {
    console.warn('Cannot log activity: User not defined');
    return;
  }

  const payload = {
    user_id: user.id,
    user_email: user.email,
    company_id: companyId || user.user_metadata?.company_id,
    action,
    resource,
    details,
    metadata
  };

  try {
    const { error } = await supabase.from('audit_logs').insert(payload);
    if (error) {
      console.error('Audit logging failed:', error);
    }
  } catch (err) {
    console.error('Unexpected error during audit logging:', err);
  }
};