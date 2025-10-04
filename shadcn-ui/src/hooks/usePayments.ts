import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PaymentsAPI } from '@/services/api/payments';
import { RazorpayService } from '@/services/razorpay/client';
import { useAuthContext } from '@/contexts/AuthContext';
import type { Payment, CreatePaymentRequest, UsageAnalytics, DashboardStats } from '@/utils/types';
import { POLLING_INTERVALS, CREDIT_PACKAGES } from '@/utils/constants';

export const usePayments = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);

  // Get user payments
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments', user?.id],
    queryFn: () => PaymentsAPI.getUserPayments(user?.id || ''),
    enabled: !!user?.id,
    refetchInterval: POLLING_INTERVALS.PAYMENTS,
  });

  // Get usage analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['analytics', user?.id],
    queryFn: () => PaymentsAPI.getUsageAnalytics(user?.id || ''),
    enabled: !!user?.id,
    refetchInterval: POLLING_INTERVALS.ANALYTICS,
  });

  // Get dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: () => PaymentsAPI.getDashboardStats(user?.id || ''),
    enabled: !!user?.id,
    refetchInterval: POLLING_INTERVALS.STATS,
  });

  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: (request: CreatePaymentRequest) => PaymentsAPI.createPayment(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  // Process Razorpay payment
  const processRazorpayPayment = async (packageType: string) => {
    if (!user?.id) throw new Error('User not authenticated');
    
    setIsProcessing(true);
    try {
      const creditPackage = CREDIT_PACKAGES[packageType];
      if (!creditPackage) throw new Error('Invalid package type');

      // Create payment request
      const paymentRequest: CreatePaymentRequest = {
        user_id: user.id,
        amount: creditPackage.price,
        currency: 'INR',
        credits: creditPackage.credits,
        package_type: packageType,
        payment_method: 'razorpay',
      };

      // Create payment record
      const payment = await createPaymentMutation.mutateAsync(paymentRequest);

      // Initialize Razorpay
      const razorpayOrder = await RazorpayService.createOrder({
        amount: creditPackage.price,
        currency: 'INR',
        receipt: payment.id,
      });

      // Open Razorpay checkout
      await RazorpayService.openCheckout({
        order_id: razorpayOrder.id,
        amount: creditPackage.price,
        currency: 'INR',
        name: 'GPU Cloud Credits',
        description: `${creditPackage.credits} credits - ${creditPackage.name}`,
        prefill: {
          email: user.email || '',
          name: user.user_metadata?.full_name || '',
        },
        onSuccess: async (paymentId: string) => {
          await PaymentsAPI.updatePaymentStatus(payment.id, 'completed', paymentId);
          queryClient.invalidateQueries({ queryKey: ['payments'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
        onError: async (error: any) => {
          await PaymentsAPI.updatePaymentStatus(payment.id, 'failed');
          throw error;
        },
      });

    } finally {
      setIsProcessing(false);
    }
  };

  return {
    // Data
    payments,
    analytics,
    stats,
    
    // Loading states
    paymentsLoading,
    analyticsLoading,
    statsLoading,
    isProcessing,
    
    // Actions
    processRazorpayPayment,
    createPayment: createPaymentMutation.mutate,
    
    // Utils
    creditPackages: CREDIT_PACKAGES,
  };
};

export type UsePaymentsReturn = ReturnType<typeof usePayments>;