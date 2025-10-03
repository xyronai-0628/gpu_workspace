import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PaymentsAPI } from '@/services/api/payments';
import { RazorpayService } from '@/services/razorpay/client';
import { useAuthContext } from '@/contexts/AuthContext';
import type { Payment, CreatePaymentRequest, UsageAnalytics, DashboardStats } from '@/utils/types';
import { POLLING_INTERVALS, CREDIT_PACKAGES } from '@/utils/constants';

export const usePayments = () => {
  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('access_token');

  const {
    data: payments = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['payments'],
    queryFn: () => token ? PaymentsAPI.getPayments(token) : Promise.resolve([]),
    enabled: !!user && !!token,
    refetchInterval: POLLING_INTERVALS.payments,
  });

  const createPaymentMutation = useMutation({
    mutationFn: (data: CreatePaymentRequest) =>
      token ? PaymentsAPI.createPayment(token, data) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: (paymentId: string) =>
      token ? PaymentsAPI.verifyPayment(token, paymentId) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const createPayment = useCallback(async (data: CreatePaymentRequest): Promise<Payment | null> => {
    try {
      return await createPaymentMutation.mutateAsync(data);
    } catch (error) {
      console.error('Create payment error:', error);
      return null;
    }
  }, [createPaymentMutation]);

  const verifyPayment = useCallback(async (paymentId: string): Promise<boolean> => {
    try {
      await verifyPaymentMutation.mutateAsync(paymentId);
      return true;
    } catch (error) {
      console.error('Verify payment error:', error);
      return false;
    }
  }, [verifyPaymentMutation]);

  const getPendingPayments = useCallback(() => {
    return payments.filter(payment => payment.status === 'pending');
  }, [payments]);

  const getCompletedPayments = useCallback(() => {
    return payments.filter(payment => payment.status === 'completed');
  }, [payments]);

  const getTotalSpent = useCallback(() => {
    return payments
      .filter(payment => payment.status === 'completed')
      .reduce((total, payment) => total + payment.amount, 0);
  }, [payments]);

  return {
    payments,
    isLoading: isLoading || createPaymentMutation.isPending,
    error: error || createPaymentMutation.error,
    refetch,
    createPayment,
    verifyPayment,
    getPendingPayments,
    getCompletedPayments,
    getTotalSpent,
    // Mutation states
    isCreating: createPaymentMutation.isPending,
    isVerifying: verifyPaymentMutation.isPending,
  };
};

export const useRazorpay = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthContext();

  const createOrder = useCallback(async (amount: number, credits: number) => {
    if (!user) return null;

    setIsLoading(true);
    try {
      const order = await RazorpayService.createOrder(amount, credits);
      return order;
    } catch (error) {
      console.error('Create Razorpay order error:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const processPayment = useCallback(async (
    orderId: string,
    amount: number,
    credits: number,
    onSuccess?: (paymentId: string) => void,
    onFailure?: (error: any) => void
  ) => {
    if (!user) return;

    try {
      await RazorpayService.processPayment({
        orderId,
        amount,
        credits,
        userEmail: user.email || '',
        userName: user.user_metadata?.full_name || user.email || '',
        onSuccess,
        onFailure,
      });
    } catch (error) {
      console.error('Process Razorpay payment error:', error);
      onFailure?.(error);
    }
  }, [user]);

  return {
    createOrder,
    processPayment,
    isLoading,
    creditPackages: CREDIT_PACKAGES,
  };
};

export const useUsageAnalytics = () => {
  const { user } = useAuthContext();
  const token = localStorage.getItem('access_token');

  const {
    data: analytics,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['usage-analytics'],
    queryFn: () => token ? PaymentsAPI.getUsageAnalytics(token) : Promise.resolve(null),
    enabled: !!user && !!token,
    refetchInterval: POLLING_INTERVALS.analytics,
  });

  return {
    analytics,
    isLoading,
    error,
    refetch,
  };
};

export const useDashboardStats = () => {
  const { user } = useAuthContext();
  const token = localStorage.getItem('access_token');

  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => token ? PaymentsAPI.getDashboardStats(token) : Promise.resolve(null),
    enabled: !!user && !!token,
    refetchInterval: POLLING_INTERVALS.dashboard_stats,
  });

  return {
    stats,
    isLoading,
    error,
    refetch,
  };
};