"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Leaf,
  CloudRain,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Cpu,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/metric-card";
import { cn } from "@/lib/utils";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ANALYSIS_STORE_EVENT,
  StoredAnalysis,
  formatRelativeDate,
  getApiBase,
  getSelectedAnalysis,
  getStoredAnalyses,
  getStressStatus,
  setSelectedAnalysisId,
} from "@/lib/analysis-store";
import { getCurrentUser } from "@/lib/auth-store";
import { getAuthRedirectHref } from "@/lib/route-guard";

const statusLabels = {
  healthy: "Healthy",
  moderate: "Moderate Stress",
  stress: "High Stress",
};

const statusColors = {
  healthy: "text-emerald-500 bg-emerald-500/10",
  moderate: "text-amber-500 bg-amber-500/10",
  stress: "text-red-500 bg-red-500/10",
};

export default function DashboardPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [health, setHealth] = useState<{ status: "loading" | "online" | "offline"; detail: string }>({
    status: "loading",
    detail: "Checking backend health",
  });
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace(getAuthRedirectHref("/dashboard"));
      return;
    }
    setIsReady(true);
  }, [router]);

  useEffect(() => {
    const sync = () => setAnalyses(getStoredAnalyses());
    sync();
    window.addEventListener(ANALYSIS_STORE_EVENT, sync);
    return () => window.removeEventListener(ANALYSIS_STORE_EVENT, sync);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function checkHealth() {
      try {
        const response = await fetch(`${getApiBase()}/api/health`);
        const payload = await response.json();
        if (!cancelled) {
          setHealth({
            status: "online",
            detail: `${payload.device} • RGB ${payload.rgb_model_found ? "ready" : "missing"} • Multi ${
              payload.multispectral_model_found ? "ready" : "missing"
            }`,
          });
        }
      } catch {
        if (!cancelled) {
          setHealth({
            status: "offline",
            detail: "Backend is offline. Start FastAPI to receive live model output.",
          });
        }
      }
    }

    checkHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAnalyses = useMemo(() => {
    if (selectedPeriod === "all") {
      return analyses;
    }

    const maxAgeHours = selectedPeriod === "24h" ? 24 : selectedPeriod === "7d" ? 24 * 7 : 24 * 30;
    return analyses.filter((item) => Date.now() - new Date(item.createdAt).getTime() <= maxAgeHours * 60 * 60 * 1000);
  }, [analyses, selectedPeriod]);

  const selectedAnalysis = useMemo(() => getSelectedAnalysis(filteredAnalyses), [filteredAnalyses]);
  const chartData = selectedAnalysis?.result.ndviSeries ?? [];
  const stressStatus = selectedAnalysis ? getStressStatus(selectedAnalysis.result.stressLevel) : "moderate";
  const averageSignal = filteredAnalyses.length
    ? (
        filteredAnalyses.reduce((sum, item) => sum + Number(item.result.ndviValue || 0), 0) / filteredAnalyses.length
      ).toFixed(2)
    : "0.00";
  const averageConfidence = filteredAnalyses.length
    ? Math.round(
        (filteredAnalyses.reduce((sum, item) => sum + Number(item.result.runStats.confidence || 0), 0) /
          filteredAnalyses.length) *
          100
      )
    : 0;

  const recommendations = selectedAnalysis?.result.recommendations ?? [];
  const recentAnalyses = filteredAnalyses.slice(0, 6);

  if (!isReady) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Crop Health Dashboard</h1>
            <p className="text-muted-foreground">
              Live dashboard powered by your actual uploads and model inference outputs.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center bg-card border border-border/50 rounded-lg p-1">
              {["24h", "7d", "30d", "all"].map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={cn(
                    "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                    selectedPeriod === period
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {period}
                </button>
              ))}
            </div>
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href="/upload">New Analysis</Link>
            </Button>
          </div>
        </div>

        <Card className="bg-card border-border/50 p-4 mb-8">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "h-3 w-3 rounded-full",
                health.status === "online" ? "bg-emerald-500" : health.status === "loading" ? "bg-amber-500" : "bg-red-500"
              )}
            />
            <div>
              <p className="font-medium">
                {health.status === "online" ? "Backend connected" : health.status === "loading" ? "Checking backend" : "Backend offline"}
              </p>
              <p className="text-sm text-muted-foreground">{health.detail}</p>
            </div>
          </div>
        </Card>

        {selectedAnalysis ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <MetricCard
                title="NDVI Value"
                value={selectedAnalysis.result.ndviValue.toFixed(2)}
                subtitle="Latest Vegetation Index"
                icon={Leaf}
                status={stressStatus}
              />
              <MetricCard
                title="Stress Level"
                value={selectedAnalysis.result.stressLevel.replace(" Drought Stress", "")}
                subtitle="Current Prediction"
                icon={TrendingUp}
                status={stressStatus}
              />
              <MetricCard
                title="Model Confidence"
                value={`${Math.round(Number(selectedAnalysis.result.runStats.confidence || 0) * 100)}%`}
                subtitle={String(selectedAnalysis.result.runStats.modelName || "Live model")}
                icon={Cpu}
                status={stressStatus}
              />
              <MetricCard
                title="Saved Analyses"
                value={String(filteredAnalyses.length)}
                subtitle={`Avg signal ${averageSignal}`}
                icon={CloudRain}
                status={filteredAnalyses.length > 0 ? "healthy" : "moderate"}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <Card className="lg:col-span-2 bg-card border-border/50 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold">NDVI Time Series</h3>
                    <p className="text-sm text-muted-foreground">
                      Returned directly by the backend for {selectedAnalysis.upload.fileName}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/visualization">
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="ndviGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="date"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(value) => value.slice(5)}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        domain={[0, 1]}
                        tickFormatter={(value) => value.toFixed(1)}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} fill="url(#ndviGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="bg-card border-border/50 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">Recommendations</h3>
                  <span className="text-xs text-muted-foreground">From model output</span>
                </div>
                <div className="space-y-4">
                  {recommendations.map((recommendation) => (
                    <div
                      key={recommendation}
                      className={cn(
                        "p-4 rounded-xl border transition-all duration-200 hover:shadow-md",
                        stressStatus === "stress" && "bg-red-500/5 border-red-500/20",
                        stressStatus === "moderate" && "bg-amber-500/5 border-amber-500/20",
                        stressStatus === "healthy" && "bg-emerald-500/5 border-emerald-500/20"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0",
                            stressStatus === "stress" && "bg-red-500/10 text-red-500",
                            stressStatus === "moderate" && "bg-amber-500/10 text-amber-500",
                            stressStatus === "healthy" && "bg-emerald-500/10 text-emerald-500"
                          )}
                        >
                          {stressStatus === "healthy" ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <AlertTriangle className="h-5 w-5" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{recommendation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card className="bg-card border-border/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Recent Analyses</h3>
                  <p className="text-sm text-muted-foreground">Completed runs stored in this browser session</p>
                </div>
                <div className="text-sm text-muted-foreground">Avg confidence {averageConfidence}%</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left text-sm font-medium text-muted-foreground py-3 pr-4">Location</th>
                      <th className="text-left text-sm font-medium text-muted-foreground py-3 px-4">NDVI</th>
                      <th className="text-left text-sm font-medium text-muted-foreground py-3 px-4">Status</th>
                      <th className="text-left text-sm font-medium text-muted-foreground py-3 pl-4">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAnalyses.map((analysis) => {
                      const status = getStressStatus(analysis.result.stressLevel);
                      return (
                        <tr
                          key={analysis.id}
                          className="border-b border-border/50 last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer"
                          onClick={() => setSelectedAnalysisId(analysis.id)}
                        >
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                <MapPin className="h-4 w-4 text-primary" />
                              </div>
                              <span className="font-medium text-sm">{analysis.upload.fileName}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm font-mono">{analysis.result.ndviValue.toFixed(2)}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium", statusColors[status])}>
                              {status !== "healthy" ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                              {statusLabels[status]}
                            </span>
                          </td>
                          <td className="py-4 pl-4">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-3.5 w-3.5" />
                              {formatRelativeDate(analysis.createdAt)}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <Card className="bg-card border-border/50 p-8 text-center">
            <h3 className="text-xl font-semibold mb-2">No live analyses yet</h3>
            <p className="text-muted-foreground mb-6">
              Upload an image first so the dashboard can populate with real model predictions and charts.
            </p>
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href="/upload">Upload First Scene</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
