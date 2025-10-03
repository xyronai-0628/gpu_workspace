import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { InstancesAPI } from '@/services/api/instances';
import { useAuthContext } from './useAuth';
import type { Instance, CreateInstanceRequest, InstanceMetrics } from '@/utils/types';
import { POLLING_INTERVALS } from '@/utils/constants';

export const useInstances = () => {
  const { user, isAuthenticated } = useAuthContext();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('access_token');

  const {
    data: instances = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['instances'],
    queryFn: () => token ? InstancesAPI.getInstances(token) : Promise.resolve([]),
    enabled: isAuthenticated && !!token,
    refetchInterval: POLLING_INTERVALS.instance_status,
    staleTime: 30000, // 30 seconds
  });

  const createInstanceMutation = useMutation({
    mutationFn: (data: CreateInstanceRequest) => 
      token ? InstancesAPI.createInstance(token, data) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const startInstanceMutation = useMutation({
    mutationFn: (instanceId: string) =>
      token ? InstancesAPI.startInstance(token, instanceId) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const stopInstanceMutation = useMutation({
    mutationFn: (instanceId: string) =>
      token ? InstancesAPI.stopInstance(token, instanceId) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const restartInstanceMutation = useMutation({
    mutationFn: (instanceId: string) =>
      token ? InstancesAPI.restartInstance(token, instanceId) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const deleteInstanceMutation = useMutation({
    mutationFn: (instanceId: string) =>
      token ? InstancesAPI.deleteInstance(token, instanceId) : Promise.reject('No token'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const createInstance = useCallback(async (data: CreateInstanceRequest): Promise<Instance | null> => {
    try {
      return await createInstanceMutation.mutateAsync(data);
    } catch (error) {
      console.error('Create instance error:', error);
      return null;
    }
  }, [createInstanceMutation]);

  const startInstance = useCallback(async (instanceId: string): Promise<boolean> => {
    try {
      await startInstanceMutation.mutateAsync(instanceId);
      return true;
    } catch (error) {
      console.error('Start instance error:', error);
      return false;
    }
  }, [startInstanceMutation]);

  const stopInstance = useCallback(async (instanceId: string): Promise<boolean> => {
    try {
      await stopInstanceMutation.mutateAsync(instanceId);
      return true;
    } catch (error) {
      console.error('Stop instance error:', error);
      return false;
    }
  }, [stopInstanceMutation]);

  const restartInstance = useCallback(async (instanceId: string): Promise<boolean> => {
    try {
      await restartInstanceMutation.mutateAsync(instanceId);
      return true;
    } catch (error) {
      console.error('Restart instance error:', error);
      return false;
    }
  }, [restartInstanceMutation]);

  const deleteInstance = useCallback(async (instanceId: string): Promise<boolean> => {
    try {
      await deleteInstanceMutation.mutateAsync(instanceId);
      return true;
    } catch (error) {
      console.error('Delete instance error:', error);
      return false;
    }
  }, [deleteInstanceMutation]);

  const getRunningInstances = useCallback(() => {
    return instances.filter(instance => instance.status === 'running');
  }, [instances]);

  const getInstancesByStatus = useCallback((status: string) => {
    return instances.filter(instance => instance.status === status);
  }, [instances]);

  const getTotalCost = useCallback(() => {
    return instances.reduce((total, instance) => total + instance.total_cost, 0);
  }, [instances]);

  return {
    instances,
    isLoading: isLoading || createInstanceMutation.isPending,
    error: error || createInstanceMutation.error,
    refetch,
    createInstance,
    startInstance,
    stopInstance,
    restartInstance,
    deleteInstance,
    getRunningInstances,
    getInstancesByStatus,
    getTotalCost,
    // Mutation states
    isCreating: createInstanceMutation.isPending,
    isStarting: startInstanceMutation.isPending,
    isStopping: stopInstanceMutation.isPending,
    isRestarting: restartInstanceMutation.isPending,
    isDeleting: deleteInstanceMutation.isPending,
  };
};

export const useInstance = (instanceId: string) => {
  const token = localStorage.getItem('access_token');
  const { isAuthenticated } = useAuthContext();

  const {
    data: instance,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['instance', instanceId],
    queryFn: () => token ? InstancesAPI.getInstance(token, instanceId) : Promise.reject('No token'),
    enabled: isAuthenticated && !!token && !!instanceId,
    refetchInterval: POLLING_INTERVALS.instance_status,
  });

  return {
    instance,
    isLoading,
    error,
    refetch,
  };
};

export const useInstanceMetrics = (instanceId: string) => {
  const token = localStorage.getItem('access_token');
  const { isAuthenticated } = useAuthContext();

  const {
    data: metrics = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['instance-metrics', instanceId],
    queryFn: () => token ? InstancesAPI.getInstanceMetrics(token, instanceId) : Promise.resolve([]),
    enabled: isAuthenticated && !!token && !!instanceId,
    refetchInterval: POLLING_INTERVALS.metrics,
  });

  const getLatestMetrics = useCallback((): InstanceMetrics | null => {
    return metrics.length > 0 ? metrics[metrics.length - 1] : null;
  }, [metrics]);

  const getAverageMetrics = useCallback((): Partial<InstanceMetrics> | null => {
    if (metrics.length === 0) return null;

    const sum = metrics.reduce(
      (acc, metric) => ({
        cpu_usage: acc.cpu_usage + metric.cpu_usage,
        memory_usage: acc.memory_usage + metric.memory_usage,
        gpu_usage: acc.gpu_usage + metric.gpu_usage,
        gpu_memory_usage: acc.gpu_memory_usage + metric.gpu_memory_usage,
      }),
      { cpu_usage: 0, memory_usage: 0, gpu_usage: 0, gpu_memory_usage: 0 }
    );

    const count = metrics.length;
    return {
      cpu_usage: Math.round(sum.cpu_usage / count),
      memory_usage: Math.round(sum.memory_usage / count),
      gpu_usage: Math.round(sum.gpu_usage / count),
      gpu_memory_usage: Math.round(sum.gpu_memory_usage / count),
    };
  }, [metrics]);

  return {
    metrics,
    isLoading,
    error,
    refetch,
    getLatestMetrics,
    getAverageMetrics,
  };
};