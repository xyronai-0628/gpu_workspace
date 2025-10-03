// Application Constants

export const APP_CONFIG = {
  name: 'GPU Cloud India',
  description: 'Affordable GPU cloud computing for Indian developers',
  version: '1.0.0',
  support_email: 'support@gpucloud.in',
  support_phone: '+91-80-4567-8900',
} as const;

export const API_CONFIG = {
  base_url: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 30000,
  retry_attempts: 3,
} as const;

export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anon_key: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
} as const;

export const RAZORPAY_CONFIG = {
  key_id: import.meta.env.VITE_RAZORPAY_KEY_ID || '',
  currency: 'INR',
  theme_color: '#3B82F6',
} as const;

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  INSTANCES: '/instances',
  TEMPLATES: '/templates',
  BILLING: '/billing',
  MONITORING: '/monitoring',
  PROFILE: '/profile',
  SUPPORT: '/support',
  LOGIN: '/login',
} as const;

export const INSTANCE_STATUS_COLORS = {
  creating: 'bg-yellow-100 text-yellow-800',
  running: 'bg-green-100 text-green-800',
  stopped: 'bg-gray-100 text-gray-800',
  stopping: 'bg-orange-100 text-orange-800',
  starting: 'bg-blue-100 text-blue-800',
  terminated: 'bg-red-100 text-red-800',
  error: 'bg-red-100 text-red-800',
} as const;

export const INSTANCE_STATUS_LABELS = {
  creating: 'Creating',
  running: 'Running',
  stopped: 'Stopped',
  stopping: 'Stopping',
  starting: 'Starting',
  terminated: 'Terminated',
  error: 'Error',
} as const;

export const POLLING_INTERVALS = {
  instance_status: 5000, // 5 seconds
  metrics: 10000, // 10 seconds
  credits: 30000, // 30 seconds
} as const;

export const VALIDATION_RULES = {
  phone_number: {
    pattern: /^[6-9]\d{9}$/,
    message: 'Enter a valid Indian mobile number',
  },
  otp: {
    pattern: /^\d{6}$/,
    message: 'OTP must be 6 digits',
  },
  instance_name: {
    min_length: 3,
    max_length: 50,
    pattern: /^[a-zA-Z0-9-_]+$/,
    message: 'Name can only contain letters, numbers, hyphens, and underscores',
  },
} as const;

export const LIMITS = {
  max_instances_per_user: 10,
  max_instance_name_length: 50,
  min_credits_required: 10,
  max_credits_purchase: 10000,
  otp_expiry_minutes: 5,
  session_timeout_hours: 24,
} as const;

export const FEATURE_FLAGS = {
  enable_custom_templates: true,
  enable_team_collaboration: false,
  enable_spot_instances: false,
  enable_auto_scaling: false,
  enable_jupyter_integration: true,
  enable_ssh_access: true,
} as const;

export const METRICS_CONFIG = {
  chart_colors: {
    primary: '#3B82F6',
    secondary: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
  refresh_interval: 10000, // 10 seconds
  history_days: 30,
} as const;

export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
} as const;

export const LOCAL_STORAGE_KEYS = {
  auth_token: 'gpu_cloud_auth_token',
  refresh_token: 'gpu_cloud_refresh_token',
  user_preferences: 'gpu_cloud_user_preferences',
  dashboard_layout: 'gpu_cloud_dashboard_layout',
} as const;

export const ERROR_MESSAGES = {
  network_error: 'Network error. Please check your connection.',
  auth_required: 'Please log in to continue.',
  insufficient_credits: 'Insufficient credits. Please add credits to continue.',
  instance_limit_reached: 'You have reached the maximum number of instances.',
  invalid_phone: 'Please enter a valid Indian mobile number.',
  invalid_otp: 'Invalid OTP. Please try again.',
  payment_failed: 'Payment failed. Please try again.',
  instance_creation_failed: 'Failed to create instance. Please try again.',
  generic_error: 'Something went wrong. Please try again.',
} as const;

export const SUCCESS_MESSAGES = {
  login_success: 'Logged in successfully!',
  otp_sent: 'OTP sent to your mobile number.',
  instance_created: 'Instance created successfully!',
  instance_started: 'Instance started successfully!',
  instance_stopped: 'Instance stopped successfully!',
  payment_success: 'Payment completed successfully!',
  profile_updated: 'Profile updated successfully!',
} as const;

// GPU Types available in the platform
export const GPU_TYPES = [
  { id: 'rtx3070', name: 'RTX 3070', memory: '8GB', rate: 0.5 },
  { id: 'rtx3080', name: 'RTX 3080', memory: '10GB', rate: 0.7 },
  { id: 'rtx3090', name: 'RTX 3090', memory: '24GB', rate: 1.2 },
  { id: 'rtx4070', name: 'RTX 4070', memory: '12GB', rate: 0.8 },
  { id: 'rtx4080', name: 'RTX 4080', memory: '16GB', rate: 1.5 },
  { id: 'rtx4090', name: 'RTX 4090', memory: '24GB', rate: 2.0 },
  { id: 'a100', name: 'A100', memory: '40GB', rate: 3.0 },
  { id: 'h100', name: 'H100', memory: '80GB', rate: 5.0 },
] as const;

// Template categories with descriptions
export const TEMPLATE_CATEGORIES = [
  { id: 'pytorch', name: 'PyTorch', description: 'Deep learning with PyTorch framework' },
  { id: 'tensorflow', name: 'TensorFlow', description: 'Machine learning with TensorFlow' },
  { id: 'jupyter', name: 'Jupyter', description: 'Interactive notebooks for data science' },
  { id: 'custom', name: 'Custom', description: 'Custom environments and configurations' },
  { id: 'data-science', name: 'Data Science', description: 'Complete data science stack' },
  { id: 'deep-learning', name: 'Deep Learning', description: 'Specialized deep learning environments' },
] as const;

// Indian payment methods supported by Razorpay
export const PAYMENT_METHODS = [
  { id: 'upi', name: 'UPI', icon: '📱', description: 'Pay using UPI apps' },
  { id: 'card', name: 'Card', icon: '💳', description: 'Debit/Credit cards' },
  { id: 'netbanking', name: 'Net Banking', icon: '🏦', description: 'Internet banking' },
  { id: 'wallet', name: 'Wallet', icon: '👛', description: 'Digital wallets' },
] as const;

// Credit packages for Indian market
export const CREDIT_PACKAGES = [
  { credits: 100, amount: 500, bonus: 0, popular: false },
  { credits: 250, amount: 1200, bonus: 50, popular: false },
  { credits: 500, amount: 2300, bonus: 100, popular: true },
  { credits: 1000, amount: 4500, bonus: 250, popular: false },
  { credits: 2500, amount: 11000, bonus: 750, popular: false },
] as const;