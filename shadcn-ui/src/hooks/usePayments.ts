import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PaymentsAPI } from '@/services/api/payments';
import { RazorpayService } from '@/services/razorpay/client';
import { useAuthContext } from './useAuth';
import type { Payment, CreatePaymentRequest, UsageAnalytics, DashboardStats } from '@/utils/types';
import { POLLING_INTERVALS, CREDIT_PACKAGES } from '@/utils/constants';

export const usePayments = () => {
  const { user, isAuthenticated } = useAuthContext();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('access_token');

  const {
    data: creditBalance = { credits: 0 },
    isLoading: isLoadingBalance,
    refetch: refetchBalance,
  } = useQuery({
    queryKey: ['credit-balance'],
    queryFn: () => token ? PaymentsAPI.getCreditBalance(token) : Promise.resolve({ credits: 0 }),
    enabled: isAuthenticated && !!token,
    refetchInterval: POLLING_INTERVALS.credits,
  });

  const {
    data: paymentHistory = { payments: [], total: 0, page: 1, limit: 20 },
    isLoading: isLoadingHistory,
  } = useQuery({
    queryKey: ['payment-history'],
    queryFn: () => token ? PaymentsAPI.getPaymentHistory(token) : Promise.resolve({ payments: [], total: 0, page: 1, limit: 20 }),
    enabled: isAuthenticated && !!token,
  });

  const {
    data: usageAnalytics,
    isLoading: isLoadingAnalytics,
  } = useQuery({
    queryKey: ['usage-analytics'],
    queryFn: () => token ? PaymentsAPI.getUsageAnalytics(token) : Promise.resolve(null),
    enabled: isAuthenticated && !!token,
  });

  const {
    data: dashboardStats,
    isLoading: isLoadingStats,
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => token ? PaymentsAPI.getDashboardStats(token) : Promise.resolve(null),
    enabled: isAuthenticated && !!token,
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (data: CreatePaymentRequest) => {
      if (!token) throw new Error('No authentication token');
      return PaymentsAPI.createPaymentOrder(token, data);
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: async (data: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      if (!token) throw new Error('No authentication token');
      return PaymentsAPI.verifyPayment(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
      queryClient.invalidateQueries({ queryKey: ['payment-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  const initiatePayment = useCallback(async (
    amount: number,
    credits: number
  ): Promise<boolean> => {
    try {
      // Create payment order
      const orderDetails = await createPaymentMutation.mutateAsync({
        amount,
        credits,
      });

      // Open Razorpay checkout
      const paymentOptions = RazorpayService.createPaymentOptions(
        {
          order_id: orderDetails.order_id,
          amount: orderDetails.amount,
          currency: orderDetails.currency,
        },
        {
          name: user?.full_name,
          email: user?.email,
          phone: user?.phone_number,
        },
        {
          onSuccess: async (response) => {
            try {
              await verifyPaymentMutation.mutateAsync({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            } catch (error) {
              console.error('Payment verification failed:', error);
            }
          },
          onDismiss: () => {
            console.log('Payment cancelled by user');
          },
        }
      );

      await RazorpayService.openCheckout(paymentOptions);
      return true;
    } catch (error) {
      console.error('Payment initiation failed:', error);
      return false;
    }
  }, [user, createPaymentMutation, verifyPaymentMutation]);

  const getCreditPackages = useCallback(() => {
    return CREDIT_PACKAGES.map(pkg => ({
      ...pkg,
      total_credits: pkg.credits + pkg.bonus,
      value_per_credit: pkg.amount / (pkg.credits + pkg.bonus),
      savings: pkg.bonus > 0 ? Math.round((pkg.bonus / pkg.credits) * 100) : 0,
    }));
  }, []);

  const getRecommendedPackage = useCallback((estimatedUsage?: number) => {
    const packages = getCreditPackages();
    
    if (!estimatedUsage) {
      return packages.find(pkg => pkg.popular) || packages[1];
    }

    // Find package that covers estimated usage with some buffer
    const targetCredits = estimatedUsage * 1.2; // 20% buffer
    return packages.find(pkg => pkg.total_credits >= targetCredits) || packages[packages.length - 1];
  }, [getCreditPackages]);

  const formatCreditUsage = useCallback((credits: number) => {
    if (credits < 1) {
      return `${Math.round(credits * 100)}¢`;
    }
    return `₹${credits.toFixed(2)}`;
  }, []);

  const getUsageReport = useCallback(async (startDate: string, endDate: string) => {
    if (!token) return null;
    
    try {
      return await PaymentsAPI.getUsageReport(token, startDate, endDate);
    } catch (error) {
      console.error('Failed to get usage report:', error);
      return null;
    }
  }, [token]);

  return {
    // Data
    creditBalance: creditBalance.credits,
    paymentHistory: paymentHistory.payments,
    usageAnalytics,
    dashboardStats,
    
    // Loading states
    isLoadingBalance,
    isLoadingHistory,
    isLoadingAnalytics,
    isLoadingStats,
    isProcessingPayment: createPaymentMutation.isPending || verifyPaymentMutation.isPending,
    
    // Actions
    initiatePayment,
    refetchBalance,
    getUsageReport,
    
    // Utilities
    getCreditPackages,
    getRecommendedPackage,
    formatCreditUsage,
    
    // Errors
    paymentError: createPaymentMutation.error || verifyPaymentMutation.error,
  };
};

export const useUsageAnalytics = (period: string = '30d') => {
  const token = localStorage.getItem('access_token');
  const { isAuthenticated } = useAuthContext();

  const {
    data: analytics,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['usage-analytics', period],
    queryFn: () => token ? PaymentsAPI.getUsageAnalytics(token, period) : Promise.resolve(null),
    enabled: isAuthenticated && !!token,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    analytics,
    isLoading,
    error,
    refetch,
  };
};