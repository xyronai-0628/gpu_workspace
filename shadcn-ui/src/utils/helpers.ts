import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency for Indian market
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format numbers with Indian number system
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

// Format phone number for display
export function formatPhoneNumber(phone: string): string {
  if (phone.length === 10) {
    return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
  }
  return phone;
}

// Format date and time
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd MMM yyyy, hh:mm a');
}

export function formatDateShort(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd MMM yyyy');
}

export function formatTimeAgo(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

// Format duration (in seconds) to human readable format
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    return `${remainingSeconds}s`;
  }
}

// Format bytes to human readable format
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Format percentage
export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}

// Generate random string for IDs
export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Debounce function
export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle function
export function throttle<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Calculate cost based on usage
export function calculateInstanceCost(
  hourlyRate: number,
  startTime: string,
  endTime?: string
): number {
  const start = parseISO(startTime);
  const end = endTime ? parseISO(endTime) : new Date();
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  return Math.round(hours * hourlyRate * 100) / 100;
}

// Generate instance name suggestions
export function generateInstanceName(templateName: string): string {
  const timestamp = Date.now().toString().slice(-6);
  const cleanName = templateName.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return `${cleanName}-${timestamp}`;
}

// Validate Indian phone number
export function isValidIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

// Get GPU type display info
export function getGPUInfo(gpuType: string) {
  const gpuMap: Record<string, { name: string; memory: string; performance: string }> = {
    'rtx3070': { name: 'RTX 3070', memory: '8GB', performance: 'Good' },
    'rtx3080': { name: 'RTX 3080', memory: '10GB', performance: 'Better' },
    'rtx3090': { name: 'RTX 3090', memory: '24GB', performance: 'Excellent' },
    'rtx4070': { name: 'RTX 4070', memory: '12GB', performance: 'Good' },
    'rtx4080': { name: 'RTX 4080', memory: '16GB', performance: 'Better' },
    'rtx4090': { name: 'RTX 4090', memory: '24GB', performance: 'Excellent' },
    'a100': { name: 'A100', memory: '40GB', performance: 'Enterprise' },
    'h100': { name: 'H100', memory: '80GB', performance: 'Premium' },
  };
  
  return gpuMap[gpuType] || { name: gpuType, memory: 'Unknown', performance: 'Unknown' };
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy text:', error);
    return false;
  }
}

// Download data as JSON file
export function downloadJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Get status color class
export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    running: 'text-green-600 bg-green-100',
    stopped: 'text-gray-600 bg-gray-100',
    creating: 'text-blue-600 bg-blue-100',
    starting: 'text-blue-600 bg-blue-100',
    stopping: 'text-orange-600 bg-orange-100',
    error: 'text-red-600 bg-red-100',
    terminated: 'text-red-600 bg-red-100',
  };
  
  return colorMap[status] || 'text-gray-600 bg-gray-100';
}

// Sleep utility
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Check if running in development mode
export function isDevelopment(): boolean {
  return import.meta.env.DEV;
}

// Get environment variable with fallback
export function getEnvVar(key: string, fallback: string = ''): string {
  return import.meta.env[key] || fallback;
}