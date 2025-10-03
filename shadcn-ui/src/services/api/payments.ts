import { API_CONFIG } from '@/utils/constants';
import type { Payment, CreatePaymentRequest, UsageAnalytics, DashboardStats } from '@/utils/types';

const API_BASE = API_CONFIG.base_url;

export class PaymentsAPI {
  private static async request<T>(
    endpoint: string,
    token: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}/api/v1${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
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

  static async getCreditBalance(token: string): Promise<{ credits: number }> {
    return this.request('/billing/credits/balance', token);
  }

  static async createPaymentOrder(token: string, data: CreatePaymentRequest): Promise<{
    order_id: string;
    amount: number;
    currency: string;
    key: string;
  }> {
    return this.request('/billing/payments/create-order', token, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async verifyPayment(token: string, data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<Payment> {
    return this.request('/billing/payments/verify', token, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async getPaymentHistory(token: string, page = 1, limit = 20): Promise<{
    payments: Payment[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.request(`/billing/payments/history?page=${page}&limit=${limit}`, token);
  }

  static async getUsageAnalytics(token: string, period = '30d'): Promise<UsageAnalytics> {
    return this.request(`/billing/usage/analytics?period=${period}`, token);
  }

  static async getDashboardStats(token: string): Promise<DashboardStats> {
    return this.request('/billing/dashboard/stats', token);
  }

  static async getUsageReport(token: string, startDate: string, endDate: string): Promise<{
    total_cost: number;
    total_hours: number;
    instances: Array<{
      instance_id: string;
      instance_name: string;
      hours_used: number;
      cost: number;
    }>;
  }> {
    return this.request(`/billing/usage/report?start=${startDate}&end=${endDate}`, token);
  }

  static async addCreditsManually(token: string, amount: number, reason: string): Promise<void> {
    return this.request('/billing/credits/add', token, {
      method: 'POST',
      body: JSON.stringify({ amount, reason }),
    });
  }
}