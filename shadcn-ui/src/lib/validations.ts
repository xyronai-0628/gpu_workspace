import { z } from 'zod';
import { VALIDATION_RULES } from '@/utils/constants';

// Authentication schemas
export const loginSchema = z.object({
  phone_number: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(VALIDATION_RULES.phone_number.pattern, VALIDATION_RULES.phone_number.message),
});

export const verifyOTPSchema = z.object({
  phone_number: z.string().regex(VALIDATION_RULES.phone_number.pattern),
  otp: z
    .string()
    .min(6, 'OTP must be 6 digits')
    .max(6, 'OTP must be 6 digits')
    .regex(VALIDATION_RULES.otp.pattern, VALIDATION_RULES.otp.message),
});

// Instance management schemas
export const createInstanceSchema = z.object({
  name: z
    .string()
    .min(VALIDATION_RULES.instance_name.min_length, `Name must be at least ${VALIDATION_RULES.instance_name.min_length} characters`)
    .max(VALIDATION_RULES.instance_name.max_length, `Name must be at most ${VALIDATION_RULES.instance_name.max_length} characters`)
    .regex(VALIDATION_RULES.instance_name.pattern, VALIDATION_RULES.instance_name.message),
  template_id: z.string().uuid('Please select a valid template'),
  gpu_type: z.string().min(1, 'Please select a GPU type'),
});

// Payment schemas
export const createPaymentSchema = z.object({
  amount: z
    .number()
    .min(100, 'Minimum amount is ₹100')
    .max(50000, 'Maximum amount is ₹50,000'),
  credits: z
    .number()
    .min(10, 'Minimum credits is 10')
    .max(10000, 'Maximum credits is 10,000'),
});

// Profile schemas
export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .optional(),
  email: z
    .string()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
});

export const notificationSettingsSchema = z.object({
  email_notifications: z.boolean(),
  sms_notifications: z.boolean(),
  low_credit_alerts: z.boolean(),
  instance_alerts: z.boolean(),
  cost_alerts: z.boolean(),
  cost_alert_threshold: z
    .number()
    .min(100, 'Minimum threshold is ₹100')
    .max(10000, 'Maximum threshold is ₹10,000'),
});

// Template schemas
export const createTemplateSchema = z.object({
  name: z
    .string()
    .min(3, 'Template name must be at least 3 characters')
    .max(100, 'Template name must be at most 100 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be at most 500 characters'),
  docker_image: z
    .string()
    .min(1, 'Docker image is required')
    .regex(/^[a-zA-Z0-9._/-]+:[a-zA-Z0-9._-]+$/, 'Please enter a valid Docker image format'),
  category: z.enum(['pytorch', 'tensorflow', 'jupyter', 'custom', 'data-science', 'deep-learning']),
  gpu_types: z
    .array(z.string())
    .min(1, 'Please select at least one GPU type'),
});

// Support schemas
export const supportTicketSchema = z.object({
  subject: z
    .string()
    .min(5, 'Subject must be at least 5 characters')
    .max(200, 'Subject must be at most 200 characters'),
  category: z.enum(['technical', 'billing', 'general', 'feature_request']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be at most 2000 characters'),
});

// Export type inference
export type LoginFormData = z.infer<typeof loginSchema>;
export type VerifyOTPFormData = z.infer<typeof verifyOTPSchema>;
export type CreateInstanceFormData = z.infer<typeof createInstanceSchema>;
export type CreatePaymentFormData = z.infer<typeof createPaymentSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type NotificationSettingsFormData = z.infer<typeof notificationSettingsSchema>;
export type CreateTemplateFormData = z.infer<typeof createTemplateSchema>;
export type SupportTicketFormData = z.infer<typeof supportTicketSchema>;