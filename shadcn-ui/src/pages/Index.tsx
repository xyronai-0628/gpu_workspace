import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useNavigate } from "react-router-dom";
import { Zap, Shield, Cpu, DollarSign, Clock, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            🚀 Launch Your AI Projects Today
          </Badge>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            High-Performance GPU Cloud
            <span className="text-blue-600"> for AI & ML</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Deploy your machine learning models, train neural networks, and run AI workloads 
            on powerful GPU instances. Pay only for what you use.
          </p>
          <div className="flex gap-4 justify-center">
            <Button 
              size="lg" 
              className="px-8 py-3 text-lg"
              onClick={handleGetStarted}
            >
              Get Started Free
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-3 text-lg"
              onClick={handleGetStarted}
            >
              View Pricing
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our GPU Cloud?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Zap className="w-10 h-10 text-blue-600 mb-2" />
                <CardTitle>Lightning Fast</CardTitle>
                <CardDescription>
                  Latest NVIDIA GPUs with high-speed NVMe storage for maximum performance
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader>
                <DollarSign className="w-10 h-10 text-green-600 mb-2" />
                <CardTitle>Pay Per Use</CardTitle>
                <CardDescription>
                  Only pay for compute time used. No upfront costs or long-term commitments
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader>
                <Shield className="w-10 h-10 text-purple-600 mb-2" />
                <CardTitle>Enterprise Security</CardTitle>
                <CardDescription>
                  Bank-grade security with encrypted storage and secure network isolation
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* GPU Options Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">GPU Instance Types</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-2 hover:border-blue-500 transition-colors">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Cpu className="w-5 h-5" />
                      RTX 4090
                    </CardTitle>
                    <CardDescription>Perfect for development & prototyping</CardDescription>
                  </div>
                  <Badge>Popular</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>• 24GB VRAM</div>
                  <div>• 16,384 CUDA Cores</div>
                  <div>• 1TB NVMe SSD</div>
                  <div className="text-2xl font-bold text-blue-600 mt-4">
                    ₹45/hour
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-blue-500 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="w-5 h-5" />
                  A100 40GB
                </CardTitle>
                <CardDescription>High-performance training & inference</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>• 40GB HBM2e</div>
                  <div>• 6,912 CUDA Cores</div>
                  <div>• 2TB NVMe SSD</div>
                  <div className="text-2xl font-bold text-blue-600 mt-4">
                    ₹120/hour
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-blue-500 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="w-5 h-5" />
                  H100 80GB
                </CardTitle>
                <CardDescription>Ultimate performance for large models</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>• 80GB HBM3</div>
                  <div>• 14,592 CUDA Cores</div>
                  <div>• 4TB NVMe SSD</div>
                  <div className="text-2xl font-bold text-blue-600 mt-4">
                    ₹250/hour
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-blue-600 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">10,000+</div>
              <div className="text-blue-100">Models Trained</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-blue-100">Uptime SLA</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Expert Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Scale Your AI Projects?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of developers and researchers using our GPU cloud platform
          </p>
          <Button 
            size="lg" 
            className="px-12 py-4 text-lg"
            onClick={handleGetStarted}
          >
            Start Building Now
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;