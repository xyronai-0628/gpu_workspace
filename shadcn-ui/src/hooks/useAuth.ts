import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { AuthService } from '@/services/supabase/auth';
import type { User } from '@/utils/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  signInWithGoogle: () => Promise<boolean>;
  signInWithGitHub: () => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error, isLoading: false }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const setUser = useCallback((user: User | null) => {
    setState(prev => ({
      ...prev,
      user,
      isAuthenticated: !!user,
      isLoading: false,
      error: null,
    }));
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await AuthService.signInWithGoogle();
      
      if (result.success) {
        return true;
      } else {
        setError(result.error || 'Failed to sign in with Google');
        return false;
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to sign in with Google');
      return false;
    }
  }, [setError]);

  const signInWithGitHub = useCallback(async (): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await AuthService.signInWithGitHub();
      
      if (result.success) {
        return true;
      } else {
        setError(result.error || 'Failed to sign in with GitHub');
        return false;
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to sign in with GitHub');
      return false;
    }
  }, [setError]);

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await AuthService.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      setUser(null); // Sign out locally even if server call fails
    }
  }, [setUser]);

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const user = await AuthService.getCurrentUser();
      setUser(user);
    } catch (error) {
      console.error('Refresh user error:', error);
      setUser(null);
    }
  }, [setUser]);

  // Initialize auth state and listen to changes
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const user = await AuthService.getCurrentUser();
        if (mounted) {
          setUser(user);
        }
      } catch (error) {
        console.error('Initialize auth error:', error);
        if (mounted) {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      }
    };

    initializeAuth();

    // Listen to auth state changes
    const { data: { subscription } } = AuthService.onAuthStateChange((user) => {
      if (mounted) {
        setUser(user);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [setUser]);

  return {
    ...state,
    signInWithGoogle,
    signInWithGitHub,
    signOut,
    refreshUser,
    clearError,
  };
};

export { AuthContext };