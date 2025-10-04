export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
} as const;

export const API_CONFIG = {
  base_url: process.env.NODE_ENV === 'production' 
    ? 'https://api.gpucloud.com' 
    : 'http://localhost:3000'
} as const;

export const POLLING_INTERVALS = {
  INSTANCES: 5000, // 5 seconds
  METRICS: 10000,  // 10 seconds
  BILLING: 30000,  // 30 seconds
  payments: 30000, // 30 seconds
  analytics: 60000, // 1 minute
  dashboard_stats: 30000, // 30 seconds
} as const;

export const INSTANCE_STATUSES = {
  PENDING: 'pending',
  RUNNING: 'running',
  STOPPED: 'stopped',
  TERMINATED: 'terminated',
  ERROR: 'error',
} as const;

export const INSTANCE_STATUS_LABELS = {
  pending: 'Pending',
  running: 'Running',
  stopped: 'Stopped',
  terminated: 'Terminated',
  error: 'Error',
} as const;

export const GPU_TYPES = {
  RTX_4090: 'rtx-4090',
  A100: 'a100',
  V100: 'v100',
  T4: 't4',
} as const;

export const RAZORPAY_CONFIG = {
  key_id: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_key',
  currency: 'INR',
  name: 'GPU Cloud',
  description: 'GPU Cloud Computing Services',
  theme: {
    color: '#3B82F6'
  }
} as const;

export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 10,
    currency: 'USD',
    description: 'Perfect for getting started'
  },
  {
    id: 'professional',
    name: 'Professional Pack',
    credits: 500,
    price: 45,
    currency: 'USD',
    description: 'Great for regular usage'
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 1000,
    price: 80,
    currency: 'USD',
    description: 'Best value for heavy users'
  }
] as const;

// App Configuration
export const APP_CONFIG = {
  name: 'GPU Cloud',
  description: 'High-performance GPU cloud computing platform',
  version: '1.0.0',
  author: 'GPU Cloud Team',
  email: 'support@gpucloud.com',
  website: 'https://gpucloud.com',
  social: {
    twitter: 'https://twitter.com/gpucloud',
    github: 'https://github.com/gpucloud',
    linkedin: 'https://linkedin.com/company/gpucloud',
  },
};