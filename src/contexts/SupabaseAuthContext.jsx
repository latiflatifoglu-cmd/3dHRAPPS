import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast.js';
import { adminSupabase } from '@/lib/adminSupabaseClient';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const signOut = useCallback(async (options) => {
    try {
      // Attempt to sign out from the server
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        // Check for various forms of "session invalid" errors to suppress them.
        // These errors mean the session is ALREADY gone on the server, so we should just clear local state.
        const isSessionError = 
          error.message?.includes('session_not_found') || 
          error.message?.includes('Session from session_id claim in JWT does not exist') ||
          error.message?.includes('refresh_token_not_found') ||
          error.message?.includes('Invalid Refresh Token') ||
          error.message?.includes('User from sub claim in JWT does not exist') ||
          error.code === 'session_not_found' ||
          error.code === 'refresh_token_not_found' ||
          error.code === '403' ||
          error.status === 403 ||
          error.status === 400;

        if (!isSessionError) {
           console.warn('Error signing out from Supabase:', error);
        }
      }
    } catch (err) {
      // Swallow unexpected errors during signout to ensure UI cleans up
      console.error('Unexpected error during signout:', err);
    } finally {
      // ALWAYS clear local state and redirect, regardless of server response
      setUser(null);
      setSession(null);
      setLoading(false);
      
      if (options?.redirectTo) {
        navigate(options.redirectTo, { replace: true });
      }
    }
  }, [navigate]);

  const handleSession = useCallback(async (session) => {
    setSession(session);
    if (session?.user) {
        const userId = session.user.id;
        
        try {
            // Verify user existence with admin client (bypasses RLS/user token issues)
            const { data: { user: authUser }, error: adminError } = await adminSupabase.auth.admin.getUserById(userId);
            
            if (adminError) {
              console.error("Error fetching user with admin client:", adminError);
              // If user doesn't exist or is invalid (404/401), force sign out
              // This handles cases where the user was deleted but local session persists
              if(adminError.status === 404 || adminError.status === 401) {
                  await signOut();
                  return;
              }
              // Fallback to session user if admin fetch fails but isn't a definitive 404/401
              setUser(session.user);
              return;
            }

            // Fetch role and company info
            const { data: companyUser, error: companyUserError } = await supabase
                .from('company_users')
                .select('role, company_id')
                .eq('user_id', userId)
                .maybeSingle();
            
            if (companyUserError && companyUserError.code !== 'PGRST116') {
                console.error('Error fetching company user info:', companyUserError);
            }

            // Fetch employee profile info
            const { data: employeeData, error: employeeError } = await supabase
                .from('employees')
                .select('first_name, last_name')
                .eq('user_id', userId)
                .limit(1);

            if (employeeError) {
                console.error('Error fetching employee info:', employeeError);
            }
            
            const employee = employeeData && employeeData.length > 0 ? employeeData[0] : null;
            const fullName = employee ? `${employee.first_name || ''} ${employee.last_name || ''}`.trim() : authUser.user_metadata?.full_name || authUser.email;

            const enrichedUser = {
                ...authUser,
                user_metadata: {
                    ...authUser.user_metadata,
                    role: companyUser?.role || authUser.user_metadata?.role,
                    company_id: companyUser?.company_id || authUser.user_metadata?.company_id,
                    full_name: fullName,
                },
            };
            setUser(enrichedUser);
        } catch (e) {
            console.error("Error in handleSession, signing out:", e);
            await signOut();
        }
    } else {
        setUser(null);
    }
  }, [signOut]);


  useEffect(() => {
    setLoading(true);
    
    // Initial session check
    supabase.auth.getSession().then(async ({ data, error }) => {
        if (error) {
            // If initial check fails (e.g. refresh_token_not_found), clear everything
            console.warn("Initial session check failed (token likely invalid):", error.message);
            await handleSession(null);
            // Ensure no stale data remains
            setUser(null);
            setSession(null);
        } else {
            await handleSession(data.session);
        }
        setLoading(false);
    }).catch(err => {
        console.error("Critical error during initial session load:", err);
        setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setLoading(false);
          navigate('/password-reset');
          return;
        }

        // If we are signed out or user deleted, clear state immediately
        if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
            setUser(null);
            setSession(null);
            setLoading(false);
        } else if (session) {
            await handleSession(session);
        }
        // Note: We don't forcefully set loading=false here for all cases, 
        // because handleSession handles its own async logic.
        if (!session && event !== 'SIGNED_OUT' && event !== 'USER_DELETED') {
             setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [handleSession, navigate]);

  const signUp = useCallback(async (email, password, options) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        ...options,
        email_confirm: false, 
      },
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign up Failed",
        description: error.message || "Something went wrong",
      });
    }
    return { data, error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign in Failed",
        description: "Geçersiz kimlik bilgileri. Lütfen e-postanızı ve şifrenizi kontrol edin.",
      });
    }
    return { data, error };
  }, [toast]);
  
  const sendPasswordResetEmail = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/password-reset`,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Şifre Sıfırlama Başarısız",
        description: error.message,
      });
    } else {
      toast({
        title: "Sıfırlama Linki Gönderildi",
        description: "E-posta adresinizi kontrol edin, size bir şifre sıfırlama linki gönderdik.",
      });
    }
  }, [toast]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    sendPasswordResetEmail,
  }), [user, session, loading, signUp, signIn, signOut, sendPasswordResetEmail]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};