import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ROUTES } from '@/utils/constants';
import {
  LayoutDashboard,
  Server,
  Template,
  CreditCard,
  BarChart3,
  User,
  HelpCircle,
  Zap,
} from 'lucide-react';

const navigation = [
  {
    name: 'Dashboard',
    href: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    name: 'Instances',
    href: ROUTES.INSTANCES,
    icon: Server,
  },
  {
    name: 'Templates',
    href: ROUTES.TEMPLATES,
    icon: Template,
  },
  {
    name: 'Monitoring',
    href: ROUTES.MONITORING,
    icon: BarChart3,
  },
  {
    name: 'Billing',
    href: ROUTES.BILLING,
    icon: CreditCard,
  },
  {
    name: 'Profile',
    href: ROUTES.PROFILE,
    icon: User,
  },
  {
    name: 'Support',
    href: ROUTES.SUPPORT,
    icon: HelpCircle,
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const location = useLocation();

  return (
    <div className={cn('pb-12 w-64', className)}>
      <div className="space-y-4 py-4">
        {/* Logo */}
        <div className="px-3 py-2">
          <Link to={ROUTES.HOME} className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Zap className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold">GPU Cloud</span>
          </Link>
        </div>

        {/* Navigation */}
        <div className="px-3 py-2">
          <div className="space-y-1">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
              Platform
            </h2>
            <ScrollArea className="h-[300px] px-1">
              <div className="space-y-1">
                {navigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Button
                      key={item.name}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className={cn(
                        'w-full justify-start',
                        isActive && 'bg-secondary'
                      )}
                      asChild
                    >
                      <Link to={item.href}>
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.name}
                      </Link>
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-3 py-2">
          <div className="space-y-1">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
              Quick Actions
            </h2>
            <div className="space-y-1 px-1">
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link to={`${ROUTES.INSTANCES}?action=create`}>
                  <Server className="mr-2 h-4 w-4" />
                  Create Instance
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link to={`${ROUTES.BILLING}?action=add-credits`}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Add Credits
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}