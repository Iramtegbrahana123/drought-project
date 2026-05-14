import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  status?: "healthy" | "moderate" | "stress";
  trend?: {
    value: number;
    label: string;
  };
}

const statusConfig = {
  healthy: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-500",
    border: "border-emerald-500/20",
    glow: "shadow-emerald-500/10",
  },
  moderate: {
    bg: "bg-amber-500/10",
    text: "text-amber-500",
    border: "border-amber-500/20",
    glow: "shadow-amber-500/10",
  },
  stress: {
    bg: "bg-red-500/10",
    text: "text-red-500",
    border: "border-red-500/20",
    glow: "shadow-red-500/10",
  },
};

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  status = "healthy",
  trend,
}: MetricCardProps) {
  const config = statusConfig[status];

  return (
    <Card
      className={cn(
        "relative overflow-hidden p-6 bg-card border transition-all duration-300 hover:shadow-lg",
        config.border,
        config.glow
      )}
    >
      {/* Background gradient */}
      <div
        className={cn(
          "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20",
          status === "healthy" && "bg-emerald-500",
          status === "moderate" && "bg-amber-500",
          status === "stress" && "bg-red-500"
        )}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", config.bg)}>
            <Icon className={cn("h-6 w-6", config.text)} />
          </div>
          {trend && (
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg",
              trend.value >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
            )}>
              <span>{trend.value >= 0 ? "+" : ""}{trend.value}%</span>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className={cn("text-3xl font-bold", config.text)}>{value}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </Card>
  );
}
