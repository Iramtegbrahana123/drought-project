import {
  Satellite,
  Brain,
  Database,
  LineChart,
  Target,
  Users,
  Award,
  BookOpen,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const technologies = [
  {
    icon: Satellite,
    title: "Multispectral Imaging",
    description:
      "Utilizes multiple spectral bands including RED, NIR, and SWIR for comprehensive vegetation analysis.",
  },
  {
    icon: Brain,
    title: "Machine Learning",
    description:
      "Advanced ML algorithms trained on thousands of satellite images for accurate drought stress detection.",
  },
  {
    icon: Database,
    title: "Time Series Analysis",
    description:
      "Analyzes temporal patterns in NDVI data to detect trends and predict future stress conditions.",
  },
  {
    icon: LineChart,
    title: "Statistical Modeling",
    description:
      "Employs robust statistical methods for correlation analysis between environmental factors.",
  },
];

const methodology = [
  {
    step: "01",
    title: "Data Acquisition",
    description:
      "Satellite imagery is acquired from sources like Landsat 8/9, Sentinel-2, and MODIS at regular intervals.",
  },
  {
    step: "02",
    title: "Preprocessing",
    description:
      "Images undergo atmospheric correction, cloud masking, and radiometric calibration for accurate analysis.",
  },
  {
    step: "03",
    title: "NDVI Calculation",
    description:
      "Normalized Difference Vegetation Index is computed using the formula: NDVI = (NIR - RED) / (NIR + RED).",
  },
  {
    step: "04",
    title: "Stress Classification",
    description:
      "Machine learning models classify vegetation health into categories based on NDVI thresholds and patterns.",
  },
  {
    step: "05",
    title: "Trend Analysis",
    description:
      "Time series analysis identifies temporal patterns and detects anomalies in vegetation health.",
  },
  {
    step: "06",
    title: "Report Generation",
    description:
      "Comprehensive reports with visualizations and actionable recommendations are generated automatically.",
  },
];

const objectives = [
  "Develop an automated system for drought stress monitoring using satellite imagery",
  "Implement real-time NDVI calculation and vegetation health assessment",
  "Create time series analysis for detecting temporal patterns in crop health",
  "Build an intuitive dashboard for agricultural decision support",
  "Provide actionable recommendations for irrigation and crop management",
];

const projectModules = [
  {
    title: "Frontend Workflow",
    journal: "Home, login, register, upload, dashboard, and visualization flow",
    year: "Module 01",
  },
  {
    title: "Backend Integration",
    journal: "FastAPI health checks and image analysis endpoint",
    year: "Module 02",
  },
  {
    title: "Model Output Layer",
    journal: "NDVI series, stress labels, confidence, and recommendations",
    year: "Module 03",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <BookOpen className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">About The Project</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-6 text-balance">
            Monitoring Drought Stress in Crop Lands Using{" "}
            <span className="text-primary">Multispectral Time Series</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto text-pretty">
            An advanced AI-powered system for real-time agricultural monitoring, 
            leveraging satellite imagery and machine learning to detect drought stress 
            and support precision farming decisions.
          </p>
        </div>

        {/* Project Overview */}
        <Card className="bg-card border-border/50 p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold mb-4">Project Overview</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                This research project focuses on developing an automated system for monitoring 
                drought stress in agricultural lands using multispectral satellite imagery and 
                time series analysis. By analyzing vegetation indices like NDVI over time, 
                we can detect early signs of water stress and provide farmers with actionable 
                insights for better crop management.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The system processes satellite data from multiple sources, applies advanced 
                machine learning algorithms, and generates comprehensive reports with 
                visualizations that help agricultural stakeholders make informed decisions 
                about irrigation, fertilization, and other farming practices.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Research Objectives
              </h3>
              <ul className="space-y-3">
                {objectives.map((objective, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-muted-foreground">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* Technologies */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Technologies & Methods
            </h2>
            <p className="text-muted-foreground">
              Advanced technologies powering our drought monitoring system
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {technologies.map((tech) => (
              <Card
                key={tech.title}
                className="bg-card border-border/50 p-6 hover:border-primary/50 transition-all duration-300 group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors mb-4">
                  <tech.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{tech.title}</h3>
                <p className="text-sm text-muted-foreground">{tech.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Methodology */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Methodology
            </h2>
            <p className="text-muted-foreground">
              Our systematic approach to drought stress monitoring
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {methodology.map((item) => (
              <Card
                key={item.step}
                className="bg-card border-border/50 p-6 hover:border-primary/50 transition-all duration-300"
              >
                <div className="text-4xl font-bold text-primary/20 mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* NDVI Explanation */}
        <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20 p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <Lightbulb className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Key Concept</span>
              </div>
              <h2 className="text-2xl font-bold mb-4">
                Understanding NDVI
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The Normalized Difference Vegetation Index (NDVI) is a standardized index 
                that quantifies vegetation greenness by measuring the difference between 
                near-infrared (which vegetation strongly reflects) and red light 
                (which vegetation absorbs).
              </p>
              <div className="bg-card/50 rounded-xl p-4 border border-border/50 mb-4">
                <p className="text-sm text-muted-foreground mb-2">Formula:</p>
                <p className="font-mono text-lg text-primary">
                  NDVI = (NIR - RED) / (NIR + RED)
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                NDVI values range from -1 to +1, where values close to +1 indicate 
                dense, healthy vegetation, while values near 0 indicate bare soil 
                or sparse vegetation.
              </p>
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold mb-4">NDVI Value Interpretation</h3>
              {[
                { range: "0.6 - 1.0", label: "Dense, healthy vegetation", color: "bg-emerald-500" },
                { range: "0.4 - 0.6", label: "Moderate vegetation", color: "bg-lime-500" },
                { range: "0.2 - 0.4", label: "Sparse vegetation / stress", color: "bg-amber-500" },
                { range: "0.0 - 0.2", label: "Bare soil / severe stress", color: "bg-red-500" },
                { range: "-1.0 - 0.0", label: "Water / non-vegetation", color: "bg-blue-500" },
              ].map((item) => (
                <div key={item.range} className="flex items-center gap-4">
                  <div className={`w-4 h-4 rounded ${item.color}`} />
                  <div>
                    <span className="font-mono text-sm">{item.range}</span>
                    <span className="text-sm text-muted-foreground ml-3">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Project Modules */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Project Modules
            </h2>
            <p className="text-muted-foreground">
              Core implementation areas currently included in this project
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projectModules.map((pub, index) => (
              <Card
                key={index}
                className="bg-card border-border/50 p-6 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-center gap-2 text-sm text-primary mb-3">
                  <BookOpen className="h-4 w-4" />
                  <span>{pub.year}</span>
                </div>
                <h3 className="font-semibold mb-2">{pub.title}</h3>
                <p className="text-sm text-muted-foreground">{pub.journal}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Card className="bg-card border-border/50 p-8 md:p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mx-auto mb-6">
            <Award className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-4">
            Experience the Technology
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            Ready to see how our AI-powered drought monitoring system can help 
            optimize your agricultural operations? Start your analysis today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href="/upload">
                Start Analysis
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/dashboard">
                View Dashboard
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
