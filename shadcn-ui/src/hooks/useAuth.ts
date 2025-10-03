import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { AuthService } from '@/services/supabase/auth';
import { AuthAPI } from '@/services/api/auth';
import type { User, AuthResponse } from '@/utils/types';
import { LOCAL_STORAGE_KEYS } from '@/utils/constants';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (phoneNumber: string) => Promise<boolean>;
  verifyOTP: (phoneNumber: string, otp: string) => Promise<boolean>;
  logout: () => Promise<void>;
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

  const login = useCallback(async (phoneNumber: string): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await AuthAPI.sendOTP({ phone_number: phoneNumber });
      
      if (result.success) {
        setState(prev => ({ ...prev, isLoading: false }));
        return true;
      } else {
        setError(result.message || 'Failed to send OTP');
        return false;
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to send OTP');
      return false;
    }
  }, [setError]);

  const verifyOTP = useCallback(async (phoneNumber: string, otp: string): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response: AuthResponse = await AuthAPI.verifyOTP({
        phone_number: phoneNumber,
        otp,
      });

      // Store tokens
      localStorage.setItem(LOCAL_STORAGE_KEYS.auth_token, response.access_token);
      localStorage.setItem(LOCAL_STORAGE_KEYS.refresh_token, response.refresh_token);

      setUser(response.user);
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Invalid OTP');
      return false;
    }
  }, [setError, setUser]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      const token = localStorage.getItem(LOCAL_STORAGE_KEYS.auth_token);
      if (token) {
        await AuthAPI.logout(token);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear storage and state
      localStorage.removeItem(LOCAL_STORAGE_KEYS.auth_token);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.refresh_token);
      setUser(null);
    }
  }, [setUser]);

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const token = localStorage.getItem(LOCAL_STORAGE_KEYS.auth_token);
      if (!token) {
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      const user = await AuthAPI.getCurrentUser(token);
      setUser(user);
    } catch (error) {
      console.error('Refresh user error:', error);
      // Token might be expired, try to refresh
      try {
        const refreshToken = localStorage.getItem(LOCAL_STORAGE_KEYS.refresh_token);
        if (refreshToken) {
          const { access_token } = await AuthAPI.refreshToken(refreshToken);
          localStorage.setItem(LOCAL_STORAGE_KEYS.auth_token, access_token);
          
          const user = await AuthAPI.getCurrentUser(access_token);
          setUser(user);
          return;
        }
      } catch (refreshError) {
        console.error('Token refresh error:', refreshError);
      }
      
      // If all fails, logout
      await logout();
    }
  }, [setUser, logout]);

  // Initialize auth state on mount
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Auto-refresh token periodically
  useEffect(() => {
    if (!state.isAuthenticated) return;

    const interval = setInterval(() => {
      refreshUser();
    }, 15 * 60 * 1000); // Refresh every 15 minutes

    return () => clearInterval(interval);
  }, [state.isAuthenticated, refreshUser]);

  return {
    ...state,
    login,
    verifyOTP,
    logout,
    refreshUser,
    clearError,
  };
};

export { AuthContext };