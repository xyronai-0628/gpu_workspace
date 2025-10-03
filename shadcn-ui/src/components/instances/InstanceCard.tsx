import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { useInstances } from '@/hooks/useInstances';
import { useInstanceMetrics } from '@/hooks/useInstances';
import { useConfirmDialog } from '@/components/common/ConfirmDialog';
import { useNotifications } from '@/components/common/NotificationToast';
import { formatCurrency, formatTimeAgo, getStatusColor, getGPUInfo } from '@/utils/helpers';
import { INSTANCE_STATUS_LABELS, ROUTES } from '@/utils/constants';
import type { Instance } from '@/utils/types';
import {
  Server,
  Play,
  Square,
  RotateCcw,
  Trash2,
  MoreVertical,
  ExternalLink,
  Cpu,
  HardDrive,
  Zap,
} from 'lucide-react';

interface InstanceCardProps {
  instance: Instance;
}

export function InstanceCard({ instance }: InstanceCardProps) {
  const [isActionLoading, setIsActionLoading] = useState(false);
  const { startInstance, stopInstance, restartInstance, deleteInstance } = useInstances();
  const { getLatestMetrics } = useInstanceMetrics(instance.id);
  const { showConfirm, ConfirmDialog } = useConfirmDialog();
  const { showSuccess, showError } = useNotifications();

  const latestMetrics = getLatestMetrics();
  const gpuInfo = getGPUInfo(instance.gpu_type);
  const statusColor = getStatusColor(instance.status);

  const handleStart = async () => {
    setIsActionLoading(true);
    const success = await startInstance(instance.id);
    if (success) {
      showSuccess(`Instance "${instance.name}" is starting`);
    } else {
      showError('Failed to start instance');
    }
    setIsActionLoading(false);
  };

  const handleStop = async () => {
    showConfirm({
      title: 'Stop Instance',
      description: `Are you sure you want to stop "${instance.name}"? This will terminate all running processes.`,
      confirmText: 'Stop Instance',
      variant: 'warning',
      onConfirm: async () => {
        const success = await stopInstance(instance.id);
        if (success) {
          showSuccess(`Instance "${instance.name}" is stopping`);
        } else {
          showError('Failed to stop instance');
        }
      },
    });
  };

  const handleRestart = async () => {
    showConfirm({
      title: 'Restart Instance',
      description: `Are you sure you want to restart "${instance.name}"? This will temporarily interrupt all running processes.`,
      confirmText: 'Restart Instance',
      variant: 'warning',
      onConfirm: async () => {
        const success = await restartInstance(instance.id);
        if (success) {
          showSuccess(`Instance "${instance.name}" is restarting`);
        } else {
          showError('Failed to restart instance');
        }
      },
    });
  };

  const handleDelete = async () => {
    showConfirm({
      title: 'Delete Instance',
      description: `Are you sure you want to permanently delete "${instance.name}"? This action cannot be undone and all data will be lost.`,
      confirmText: 'Delete Instance',
      variant: 'destructive',
      onConfirm: async () => {
        const success = await deleteInstance(instance.id);
        if (success) {
          showSuccess(`Instance "${instance.name}" deleted`);
        } else {
          showError('Failed to delete instance');
        }
      },
    });
  };

  const canStart = instance.status === 'stopped';
  const canStop = instance.status === 'running';
  const canRestart = instance.status === 'running';
  const canDelete = ['stopped', 'error', 'terminated'].includes(instance.status);

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{instance.name}</CardTitle>
              <CardDescription className="flex items-center space-x-2">
                <Server className="h-4 w-4" />
                <span>{gpuInfo.name} • {gpuInfo.memory}</span>
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={statusColor}>
                {INSTANCE_STATUS_LABELS[instance.status]}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`${ROUTES.INSTANCES}/${instance.id}`}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {canStart && (
                    <DropdownMenuItem
                      onClick={handleStart}
                      disabled={isActionLoading}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Start
                    </DropdownMenuItem>
                  )}
                  {canStop && (
                    <DropdownMenuItem
                      onClick={handleStop}
                      disabled={isActionLoading}
                    >
                      <Square className="mr-2 h-4 w-4" />
                      Stop
                    </DropdownMenuItem>
                  )}
                  {canRestart && (
                    <DropdownMenuItem
                      onClick={handleRestart}
                      disabled={isActionLoading}
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Restart
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={handleDelete}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Metrics */}
          {latestMetrics && instance.status === 'running' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center">
                      <Cpu className="mr-1 h-3 w-3" />
                      CPU
                    </span>
                    <span>{latestMetrics.cpu_usage}%</span>
                  </div>
                  <Progress value={latestMetrics.cpu_usage} className="h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center">
                      <Zap className="mr-1 h-3 w-3" />
                      GPU
                    </span>
                    <span>{latestMetrics.gpu_usage}%</span>
                  </div>
                  <Progress value={latestMetrics.gpu_usage} className="h-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center">
                      <HardDrive className="mr-1 h-3 w-3" />
                      Memory
                    </span>
                    <span>{latestMetrics.memory_usage}%</span>
                  </div>
                  <Progress value={latestMetrics.memory_usage} className="h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center">
                      <Zap className="mr-1 h-3 w-3" />
                      GPU Mem
                    </span>
                    <span>{latestMetrics.gpu_memory_usage}%</span>
                  </div>
                  <Progress value={latestMetrics.gpu_memory_usage} className="h-2" />
                </div>
              </div>
            </div>
          )}

          {/* Instance Info */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="space-y-1">
              <p>Rate: {formatCurrency(instance.hourly_rate)}/hour</p>
              <p>Total Cost: {formatCurrency(instance.total_cost)}</p>
            </div>
            <div className="text-right space-y-1">
              <p>Created: {formatTimeAgo(instance.created_at)}</p>
              {instance.started_at && (
                <p>Started: {formatTimeAgo(instance.started_at)}</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            {canStart && (
              <Button
                onClick={handleStart}
                disabled={isActionLoading}
                size="sm"
                className="flex-1"
              >
                <Play className="mr-2 h-4 w-4" />
                Start
              </Button>
            )}
            {canStop && (
              <Button
                onClick={handleStop}
                disabled={isActionLoading}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Square className="mr-2 h-4 w-4" />
                Stop
              </Button>
            )}
            <Button
              asChild
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Link to={`${ROUTES.INSTANCES}/${instance.id}`}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Details
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog />
    </>
  );
}