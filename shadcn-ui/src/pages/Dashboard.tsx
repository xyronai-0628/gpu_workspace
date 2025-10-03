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
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { InstanceCard } from '@/components/instances/InstanceCard';
import { PageLoading } from '@/components/common/LoadingSpinner';
import { useAuthContext } from '@/contexts/AuthContext';
import { useInstances } from '@/hooks/useInstances';
import { usePayments } from '@/hooks/usePayments';
import { formatCurrency, formatNumber } from '@/utils/helpers';
import { ROUTES } from '@/utils/constants';
import {
  Server,
  CreditCard,
  TrendingUp,
  Zap,
  Plus,
  BarChart3,
  Clock,
  DollarSign,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthContext();
  const { instances, isLoading: instancesLoading, getRunningInstances } = useInstances();
  const { 
    creditBalance, 
    dashboardStats, 
    isLoadingStats,
    isLoadingBalance 
  } = usePayments();

  const runningInstances = getRunningInstances();
  const recentInstances = instances.slice(0, 3);

  if (instancesLoading || isLoadingStats || isLoadingBalance) {
    return <PageLoading text="Loading dashboard..." />;
  }

  const stats = dashboardStats || {
    total_instances: instances.length,
    running_instances: runningInstances.length,
    total_spent: instances.reduce((sum, instance) => sum + instance.total_cost, 0),
    credits_remaining: creditBalance,
    monthly_usage: 0,
  };

  const creditUsagePercentage = stats.credits_remaining > 0 
    ? Math.max(0, 100 - (stats.credits_remaining / (stats.credits_remaining + stats.total_spent)) * 100)
    : 100;

  return (
    <div className="container py-6 space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.user_metadata?.full_name || user?.email || 'Developer'}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your GPU instances today.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button asChild>
            <Link to={`${ROUTES.INSTANCES}?action=create`}>
              <Plus className="mr-2 h-4 w-4" />
              Create Instance
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Instances</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_instances}</div>
            <p className="text-xs text-muted-foreground">
              {stats.running_instances} currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credit Balance</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.credits_remaining)}</div>
            <p className="text-xs text-muted-foreground">
              <Link to={ROUTES.BILLING} className="text-primary hover:underline">
                Add more credits
              </Link>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total_spent)}</div>
            <p className="text-xs text-muted-foreground">
              This month: {formatCurrency(stats.monthly_usage)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running Instances</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.running_instances}</div>
            <p className="text-xs text-muted-foreground">
              {stats.running_instances > 0 ? 'Consuming credits' : 'No active usage'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Credit Usage Alert */}
      {stats.credits_remaining < 50 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center">
              <Clock className="mr-2 h-4 w-4" />
              Low Credit Balance
            </CardTitle>
            <CardDescription className="text-yellow-700">
              You have {formatCurrency(stats.credits_remaining)} credits remaining. 
              Add more credits to avoid service interruption.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <Progress value={creditUsagePercentage} className="flex-1" />
              <Button size="sm" asChild>
                <Link to={ROUTES.BILLING}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Add Credits
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Instances */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Recent Instances</h2>
            <Button variant="outline" size="sm" asChild>
              <Link to={ROUTES.INSTANCES}>
                View All
              </Link>
            </Button>
          </div>

          {recentInstances.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {recentInstances.map((instance) => (
                <InstanceCard key={instance.id} instance={instance} />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Server className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle className="mb-2">No instances yet</CardTitle>
                <CardDescription className="mb-4">
                  Create your first GPU instance to get started with AI/ML development.
                </CardDescription>
                <Button asChild>
                  <Link to={ROUTES.TEMPLATES}>
                    <Plus className="mr-2 h-4 w-4" />
                    Browse Templates
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions & Info */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" asChild>
                <Link to={`${ROUTES.INSTANCES}?action=create`}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Instance
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to={ROUTES.TEMPLATES}>
                  <Server className="mr-2 h-4 w-4" />
                  Browse Templates
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to={ROUTES.BILLING}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Add Credits
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to={ROUTES.MONITORING}>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Analytics
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Usage Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Usage Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Active Instances</span>
                  <Badge variant="secondary">{stats.running_instances}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Total Instances</span>
                  <span>{stats.total_instances}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span>Credits Used</span>
                  <span>{formatCurrency(stats.total_spent)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Credits Remaining</span>
                  <span className="font-medium">{formatCurrency(stats.credits_remaining)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="mr-2 h-4 w-4" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <p>Stop instances when not in use to save credits</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <p>Use templates to quickly set up your development environment</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <p>Monitor your usage in the Analytics section</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}