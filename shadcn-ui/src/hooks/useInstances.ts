import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { InstancesAPI } from '@/services/api/instances';
import { useAuthContext } from '@/contexts/AuthContext';
import type { Instance, CreateInstanceRequest, InstanceMetrics } from '@/utils/types';
import { POLLING_INTERVALS } from '@/utils/constants';

export const useInstances = () => {
  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  const {
    data: instances = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['instances', user?.id],
    queryFn: () => InstancesAPI.getUserInstances(),
    enabled: !!user,
    refetchInterval: POLLING_INTERVALS.INSTANCES,
  });

  const createInstanceMutation = useMutation({
    mutationFn: (data: CreateInstanceRequest) => InstancesAPI.createInstance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const startInstanceMutation = useMutation({
    mutationFn: (instanceId: string) => InstancesAPI.startInstance(instanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const stopInstanceMutation = useMutation({
    mutationFn: (instanceId: string) => InstancesAPI.stopInstance(instanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  const deleteInstanceMutation = useMutation({
    mutationFn: (instanceId: string) => InstancesAPI.deleteInstance(instanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
    },
  });

  return {
    instances,
    isLoading,
    error,
    refetch,
    createInstance: createInstanceMutation.mutate,
    startInstance: startInstanceMutation.mutate,
    stopInstance: stopInstanceMutation.mutate,
    deleteInstance: deleteInstanceMutation.mutate,
    isCreating: createInstanceMutation.isPending,
    isStarting: startInstanceMutation.isPending,
    isStopping: stopInstanceMutation.isPending,
    isDeleting: deleteInstanceMutation.isPending,
  };
};

export const useInstanceMetrics = (instanceId: string) => {
  const { user } = useAuthContext();
  const [isPolling, setIsPolling] = useState(true);

  const {
    data: metrics,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['instance-metrics', instanceId],
    queryFn: () => InstancesAPI.getInstanceMetrics(instanceId),
    enabled: !!user && !!instanceId && isPolling,
    refetchInterval: POLLING_INTERVALS.METRICS,
  });

  useEffect(() => {
    // Stop polling when component unmounts or instance is not running
    return () => setIsPolling(false);
  }, []);

  const stopPolling = () => setIsPolling(false);
  const startPolling = () => setIsPolling(true);

  return {
    metrics,
    isLoading,
    error,
    isPolling,
    stopPolling,
    startPolling,
  };
};