// Core Type Definitions for GPU Cloud Platform

export interface User {
  id: string;
  phone_number: string;
  email?: string;
  full_name?: string;
  credits_balance: number;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Instance {
  id: string;
  user_id: string;
  runpod_instance_id?: string;
  name: string;
  template_id: string;
  gpu_type: string;
  status: InstanceStatus;
  hourly_rate: number;
  total_cost: number;
  started_at?: string;
  stopped_at?: string;
  created_at: string;
  template?: Template;
}

export type InstanceStatus = 
  | 'creating' 
  | 'running' 
  | 'stopped' 
  | 'stopping' 
  | 'starting' 
  | 'terminated' 
  | 'error';

export interface Template {
  id: string;
  name: string;
  description: string;
  docker_image: string;
  gpu_types: string[];
  category: TemplateCategory;
  is_public: boolean;
  created_by?: string;
  created_at: string;
  hourly_rates: Record<string, number>;
}

export type TemplateCategory = 
  | 'pytorch' 
  | 'tensorflow' 
  | 'jupyter' 
  | 'custom' 
  | 'data-science' 
  | 'deep-learning';

export interface Payment {
  id: string;
  user_id: string;
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  amount: number;
  credits_added: number;
  status: PaymentStatus;
  created_at: string;
}

export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface InstanceMetrics {
  id: string;
  instance_id: string;
  cpu_usage: number;
  memory_usage: number;
  gpu_usage: number;
  gpu_memory_usage: number;
  network_in: number;
  network_out: number;
  recorded_at: string;
}

export interface CreateInstanceRequest {
  name: string;
  template_id: string;
  gpu_type: string;
}

export interface CreatePaymentRequest {
  amount: number;
  credits: number;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface LoginRequest {
  phone_number: string;
}

export interface VerifyOTPRequest {
  phone_number: string;
  otp: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface DashboardStats {
  total_instances: number;
  running_instances: number;
  total_spent: number;
  credits_remaining: number;
  monthly_usage: number;
}

export interface UsageAnalytics {
  daily_costs: Array<{
    date: string;
    cost: number;
  }>;
  gpu_usage_by_type: Array<{
    gpu_type: string;
    hours: number;
    cost: number;
  }>;
  monthly_trend: Array<{
    month: string;
    instances: number;
    cost: number;
  }>;
}

export interface NotificationSettings {
  email_notifications: boolean;
  sms_notifications: boolean;
  low_credit_alerts: boolean;
  instance_alerts: boolean;
  cost_alerts: boolean;
  cost_alert_threshold: number;
}

export interface UserProfile {
  user: User;
  notification_settings: NotificationSettings;
  payment_methods: PaymentMethod[];
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'netbanking';
  last_four?: string;
  upi_id?: string;
  bank_name?: string;
  is_default: boolean;
}

export type GPUType = 'rtx3070' | 'rtx3080' | 'rtx3090' | 'rtx4070' | 'rtx4080' | 'rtx4090' | 'a100' | 'h100';