import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase/client';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  const setError = (error: string | null) => {
    setState(prev => ({ ...prev, error, loading: false }));
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const signInWithGoogle = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) {
        setError(error.message);
        return false;
      }

      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to sign in with Google');
      return false;
    }
  };

  const signInWithGitHub = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) {
        setError(error.message);
        return false;
      }

      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to sign in with GitHub');
      return false;
    }
  };

  const logout = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        setError(error.message);
        return false;
      }

      setState({ user: null, loading: false, error: null });
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to logout');
      return false;
    }
  };

  // Initialize auth state and listen to changes
  useEffect(() => {
    let mounted = true;

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          if (mounted) {
            setState({ user: null, loading: false, error: error.message });
          }
          return;
        }

        if (mounted) {
          setState({
            user: session?.user ?? null,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        console.error('Error in getInitialSession:', error);
        if (mounted) {
          setState({ 
            user: null, 
            loading: false, 
            error: error instanceof Error ? error.message : 'Failed to get session' 
          });
        }
      }
    };

    getInitialSession();

    // Listen to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        console.log('Auth state changed:', event, session?.user?.email);

        setState({
          user: session?.user ?? null,
          loading: false,
          error: null,
        });
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    user: state.user,
    loading: state.loading,
    error: state.error,
    signInWithGoogle,
    signInWithGitHub,
    logout,
    clearError,
  };
};