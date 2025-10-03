import { RAZORPAY_CONFIG } from '@/utils/constants';

declare global {
  interface Window {
    Razorpay: RazorpayConstructor;
  }
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

interface RazorpayInstance {
  open(): void;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  image?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

export class RazorpayService {
  private static isScriptLoaded = false;

  static async loadScript(): Promise<boolean> {
    if (this.isScriptLoaded) return true;

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        this.isScriptLoaded = true;
        resolve(true);
      };
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  static async openCheckout(options: Omit<RazorpayOptions, 'key'>): Promise<void> {
    const isLoaded = await this.loadScript();
    
    if (!isLoaded) {
      throw new Error('Failed to load Razorpay script');
    }

    if (!window.Razorpay) {
      throw new Error('Razorpay is not available');
    }

    const razorpayOptions: RazorpayOptions = {
      key: RAZORPAY_CONFIG.key_id,
      currency: RAZORPAY_CONFIG.currency,
      theme: {
        color: RAZORPAY_CONFIG.theme_color,
      },
      ...options,
    };

    const razorpay = new window.Razorpay(razorpayOptions);
    razorpay.open();
  }

  static createPaymentOptions(
    orderDetails: {
      order_id: string;
      amount: number;
      currency: string;
    },
    userDetails: {
      name?: string;
      email?: string;
      phone?: string;
    },
    callbacks: {
      onSuccess: (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => void;
      onDismiss?: () => void;
    }
  ): Omit<RazorpayOptions, 'key'> {
    return {
      amount: orderDetails.amount,
      currency: orderDetails.currency,
      order_id: orderDetails.order_id,
      name: 'GPU Cloud India',
      description: 'Add credits to your account',
      image: '/favicon.svg',
      prefill: {
        name: userDetails.name,
        email: userDetails.email,
        contact: userDetails.phone,
      },
      handler: callbacks.onSuccess,
      modal: {
        ondismiss: callbacks.onDismiss,
      },
    };
  }

  static formatAmount(amount: number): number {
    // Razorpay expects amount in paise (smallest currency unit)
    return Math.round(amount * 100);
  }

  static parseAmount(amount: number): number {
    // Convert from paise to rupees
    return amount / 100;
  }
}