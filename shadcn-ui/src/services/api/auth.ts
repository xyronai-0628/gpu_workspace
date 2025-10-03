import { API_CONFIG } from '@/utils/constants';
import type { LoginRequest, VerifyOTPRequest, AuthResponse, User } from '@/utils/types';

const API_BASE = API_CONFIG.base_url;

export class AuthAPI {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}/api/v1${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  static async sendOTP(data: LoginRequest): Promise<{ success: boolean; message: string }> {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async verifyOTP(data: VerifyOTPRequest): Promise<AuthResponse> {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    return this.request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  }

  static async getCurrentUser(token: string): Promise<User> {
    return this.request('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  static async updateProfile(token: string, updates: Partial<User>): Promise<User> {
    return this.request('/auth/profile', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    });
  }

  static async logout(token: string): Promise<void> {
    return this.request('/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}