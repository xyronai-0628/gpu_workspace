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
import { useAuthContext } from '@/hooks/useAuth';
import { ROUTES, GPU_TYPES, CREDIT_PACKAGES } from '@/utils/constants';
import { formatCurrency } from '@/utils/helpers';
import {
  Zap,
  Server,
  CreditCard,
  Shield,
  Clock,
  Users,
  ArrowRight,
  CheckCircle,
  Star,
  TrendingUp,
} from 'lucide-react';

export default function Index() {
  const { isAuthenticated } = useAuthContext();

  const features = [
    {
      icon: Zap,
      title: 'High-Performance GPUs',
      description: 'Access latest RTX 40 series and A100/H100 enterprise GPUs for your AI workloads.',
    },
    {
      icon: Clock,
      title: 'Pay-per-Use',
      description: 'Only pay for what you use with transparent per-hour pricing and no hidden costs.',
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime SLA and data protection.',
    },
    {
      icon: Users,
      title: 'Made for India',
      description: 'Local payment methods, Indian pricing, and dedicated support for Indian developers.',
    },
  ];

  const popularGPUs = GPU_TYPES.slice(0, 4);
  const creditPackage = CREDIT_PACKAGES.find(pkg => pkg.popular) || CREDIT_PACKAGES[2];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20">
        <div className="container relative">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-4" variant="secondary">
              🚀 Now Available in India
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              GPU Cloud Computing
              <br />
              Made Simple
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
              Access powerful GPUs instantly for AI, ML, and deep learning projects. 
              Pay only for what you use with transparent pricing designed for Indian developers.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              {isAuthenticated ? (
                <Button size="lg" asChild>
                  <Link to={ROUTES.DASHBOARD}>
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button size="lg" asChild>
                  <Link to={ROUTES.LOGIN}>
                    Get Started Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="lg" asChild>
                <Link to={ROUTES.TEMPLATES}>
                  Browse Templates
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight">
              Why Choose GPU Cloud India?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Built specifically for Indian developers with local payment methods and competitive pricing.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center border-0 shadow-lg">
                <CardHeader>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* GPU Pricing Section */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight">
              Transparent GPU Pricing
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Choose from a wide range of GPUs with clear, per-hour pricing. No setup fees or hidden costs.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {popularGPUs.map((gpu) => (
              <Card key={gpu.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{gpu.name}</CardTitle>
                    {gpu.id === 'rtx4090' && (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Star className="mr-1 h-3 w-3" />
                        Popular
                      </Badge>
                    )}
                  </div>
                  <CardDescription>{gpu.memory} VRAM</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(gpu.rate)}
                    <span className="text-sm font-normal text-muted-foreground">/hour</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center text-sm">
                      <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                      High-speed NVMe storage
                    </div>
                    <div className="flex items-center text-sm">
                      <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                      Pre-installed ML frameworks
                    </div>
                    <div className="flex items-center text-sm">
                      <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                      Jupyter notebook ready
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link to={ROUTES.TEMPLATES}>
                View All GPU Options
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Credit System Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">
                Simple Credit-Based Billing
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Add credits to your account and use them across all GPU instances. 
                Pay with UPI, cards, or net banking.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Pay with Indian Methods</h3>
                    <p className="text-muted-foreground">UPI, Razorpay, cards, net banking, and digital wallets supported.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Bonus Credits</h3>
                    <p className="text-muted-foreground">Get bonus credits on larger purchases. More value for your money.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Secure Transactions</h3>
                    <p className="text-muted-foreground">All payments processed securely through Razorpay with encryption.</p>
                  </div>
                </div>
              </div>

              <Card className="relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-gradient-to-l from-blue-600 to-purple-600 text-white px-3 py-1 text-sm font-medium">
                  Most Popular
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">Credit Package</CardTitle>
                  <CardDescription>Perfect for most AI/ML projects</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold">
                    {formatCurrency(creditPackage.amount)}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Base Credits</span>
                      <span>{creditPackage.credits}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Bonus Credits</span>
                      <span>+{creditPackage.bonus}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-semibold">
                      <span>Total Credits</span>
                      <span>{creditPackage.credits + creditPackage.bonus}</span>
                    </div>
                  </div>
                  {!isAuthenticated && (
                    <Button className="w-full" asChild>
                      <Link to={ROUTES.LOGIN}>
                        Get Started
                        <CreditCard className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Ready to Scale Your AI Projects?
          </h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Join thousands of Indian developers already using GPU Cloud for their machine learning workloads.
          </p>
          <div className="flex items-center justify-center gap-4">
            {isAuthenticated ? (
              <Button size="lg" variant="secondary" asChild>
                <Link to={ROUTES.DASHBOARD}>
                  <Server className="mr-2 h-4 w-4" />
                  Create Your First Instance
                </Link>
              </Button>
            ) : (
              <Button size="lg" variant="secondary" asChild>
                <Link to={ROUTES.LOGIN}>
                  <Zap className="mr-2 h-4 w-4" />
                  Start Building Now
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}