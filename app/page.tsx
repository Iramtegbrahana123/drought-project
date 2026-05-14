import Link from "next/link";
import { ArrowRight, Satellite, BarChart3, Droplets, Leaf, Zap, Shield, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAuthRedirectHref, getRegisterRedirectHref } from "@/lib/route-guard";

const features = [
  {
    icon: Satellite,
    title: "Satellite Imagery",
    description: "Process multispectral satellite data from Landsat, Sentinel-2, and other sources for comprehensive crop analysis.",
  },
  {
    icon: BarChart3,
    title: "NDVI Analysis",
    description: "Calculate Normalized Difference Vegetation Index to assess crop health and vegetation density in real-time.",
  },
  {
    icon: Droplets,
    title: "Drought Detection",
    description: "AI-powered drought stress detection using advanced machine learning algorithms and time series analysis.",
  },
  {
    icon: Zap,
    title: "Real-time Processing",
    description: "Instant analysis of uploaded satellite imagery with results displayed in seconds, not hours.",
  },
  {
    icon: Shield,
    title: "Precision Agriculture",
    description: "Make data-driven decisions with accurate crop health assessments and irrigation recommendations.",
  },
  {
    icon: Globe,
    title: "Global Coverage",
    description: "Monitor agricultural lands anywhere in the world with comprehensive satellite coverage.",
  },
];

const stats = [
  { value: "FastAPI", label: "Backend Service" },
  { value: "PyTorch", label: "Model Inference" },
  { value: "NDVI", label: "Vegetation Signal" },
  { value: "User-Based", label: "Saved History" },
];

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 rounded-full blur-3xl" />
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24 md:pt-32 md:pb-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-sm font-medium text-primary">AI-Powered Agriculture Analytics</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 text-balance">
              Monitoring{" "}
              <span className="text-primary">Drought Stress</span>
              {" "}in Crop Lands
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-pretty">
              Using Multispectral Time Series analysis and advanced AI to detect drought stress, 
              assess crop health, and optimize irrigation strategies.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <Link href={getAuthRedirectHref("/upload")}>
                  Start Analysis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base border-border hover:bg-secondary">
                <Link href="/login">
                  Login First
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center p-4 rounded-xl bg-card/50 border border-border/50">
                <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Leaf className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Features</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
              Advanced Crop Monitoring Technology
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-pretty">
              Leverage cutting-edge satellite imagery analysis and machine learning 
              to monitor crop health and detect drought stress early.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card 
                key={feature.title} 
                className="p-6 bg-card border-border/50 hover:border-primary/50 transition-all duration-300 group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-pretty">
              Simple three-step process to analyze your crop lands for drought stress
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload Data",
                description: "Upload your satellite imagery or CSV datasets through our drag-and-drop interface.",
              },
              {
                step: "02",
                title: "AI Analysis",
                description: "Our AI processes multispectral data to calculate NDVI and detect drought stress patterns.",
              },
              {
                step: "03",
                title: "Get Insights",
                description: "Receive detailed reports with crop health status, recommendations, and visualizations.",
              },
            ].map((item, index) => (
              <div key={item.step} className="relative">
                {index < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-[2px] bg-gradient-to-r from-primary/50 to-transparent" />
                )}
                <div className="relative bg-card rounded-2xl border border-border/50 p-8 hover:border-primary/50 transition-all duration-300">
                  <div className="text-5xl font-bold text-primary/20 mb-4">{item.step}</div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-8 md:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
                Ready to Monitor Your Crops?
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto mb-8 text-pretty">
                Start analyzing your agricultural lands today with our advanced 
                AI-powered drought stress monitoring system.
              </p>
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8">
                <Link href={getRegisterRedirectHref("/upload")}>
                  Get Started Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
