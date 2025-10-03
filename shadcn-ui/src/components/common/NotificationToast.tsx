import { toast } from 'sonner';
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface NotificationOptions {
  title?: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

class NotificationService {
  private getIcon(type: NotificationType) {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'error':
        return XCircle;
      case 'warning':
        return AlertTriangle;
      case 'info':
        return Info;
      default:
        return Info;
    }
  }

  private getColors(type: NotificationType) {
    switch (type) {
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      case 'info':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  }

  show(type: NotificationType, message: string, options?: NotificationOptions) {
    const Icon = this.getIcon(type);
    const iconColor = this.getColors(type);

    const toastOptions: {
      duration?: number;
      action?: { label: string; onClick: () => void };
    } = {
      duration: options?.duration || 4000,
    };

    if (options?.action) {
      toastOptions.action = {
        label: options.action.label,
        onClick: options.action.onClick,
      };
    }

    toast(
      <div className="flex items-start space-x-3">
        <Icon className={`h-5 w-5 mt-0.5 ${iconColor}`} />
        <div className="flex-1">
          {options?.title && (
            <p className="font-medium text-foreground">{options.title}</p>
          )}
          <p className={`text-sm ${options?.title ? 'text-muted-foreground' : 'text-foreground'}`}>
            {message}
          </p>
        </div>
      </div>,
      toastOptions
    );
  }

  success(message: string, options?: NotificationOptions) {
    this.show('success', message, options);
  }

  error(message: string, options?: NotificationOptions) {
    this.show('error', message, options);
  }

  warning(message: string, options?: NotificationOptions) {
    this.show('warning', message, options);
  }

  info(message: string, options?: NotificationOptions) {
    this.show('info', message, options);
  }

  // Predefined notifications for common actions
  instanceCreated(instanceName: string) {
    this.success(`Instance "${instanceName}" created successfully`, {
      title: 'Instance Created',
      duration: 5000,
    });
  }

  instanceStarted(instanceName: string) {
    this.success(`Instance "${instanceName}" started`, {
      title: 'Instance Started',
    });
  }

  instanceStopped(instanceName: string) {
    this.info(`Instance "${instanceName}" stopped`, {
      title: 'Instance Stopped',
    });
  }

  instanceDeleted(instanceName: string) {
    this.warning(`Instance "${instanceName}" deleted`, {
      title: 'Instance Deleted',
    });
  }

  paymentSuccess(amount: number) {
    this.success(`Payment of ₹${amount} completed successfully`, {
      title: 'Payment Successful',
      duration: 6000,
    });
  }

  paymentFailed() {
    this.error('Payment failed. Please try again or contact support.', {
      title: 'Payment Failed',
      duration: 8000,
    });
  }

  creditsLow(remaining: number) {
    this.warning(`You have ₹${remaining.toFixed(2)} credits remaining`, {
      title: 'Low Credits',
      duration: 10000,
      action: {
        label: 'Add Credits',
        onClick: () => {
          window.location.href = '/billing';
        },
      },
    });
  }

  networkError() {
    this.error('Network error. Please check your connection and try again.', {
      title: 'Connection Error',
      duration: 6000,
    });
  }

  authError() {
    this.error('Session expired. Please log in again.', {
      title: 'Authentication Required',
      duration: 8000,
      action: {
        label: 'Login',
        onClick: () => {
          window.location.href = '/login';
        },
      },
    });
  }

  profileUpdated() {
    this.success('Profile updated successfully', {
      title: 'Profile Updated',
    });
  }

  templateCreated(templateName: string) {
    this.success(`Template "${templateName}" created successfully`, {
      title: 'Template Created',
    });
  }

  copySuccess(text: string) {
    this.success(`${text} copied to clipboard`, {
      duration: 2000,
    });
  }

  // Dismiss all notifications
  dismissAll() {
    toast.dismiss();
  }
}

export const notifications = new NotificationService();

// React hook for using notifications
import { useCallback } from 'react';

export function useNotifications() {
  const showSuccess = useCallback((message: string, options?: NotificationOptions) => {
    notifications.success(message, options);
  }, []);

  const showError = useCallback((message: string, options?: NotificationOptions) => {
    notifications.error(message, options);
  }, []);

  const showWarning = useCallback((message: string, options?: NotificationOptions) => {
    notifications.warning(message, options);
  }, []);

  const showInfo = useCallback((message: string, options?: NotificationOptions) => {
    notifications.info(message, options);
  }, []);

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    notifications,
  };
}