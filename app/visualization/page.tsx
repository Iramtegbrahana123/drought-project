"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Download, Filter, RefreshCw } from "lucide-react";
import {
  ANALYSIS_STORE_EVENT,
  StoredAnalysis,
  getSelectedAnalysis,
  getStoredAnalyses,
  getStressStatus,
  setSelectedAnalysisId,
} from "@/lib/analysis-store";
import { getCurrentUser } from "@/lib/auth-store";
import { getAuthRedirectHref } from "@/lib/route-guard";
import { toast } from "@/components/ui/use-toast";

const chartTabs = [
  { id: "ndvi", label: "NDVI Analysis" },
  { id: "history", label: "History Overview" },
  { id: "distribution", label: "Health Distribution" },
  { id: "stress", label: "Stress Trends" },
];

export default function VisualizationPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [activeTab, setActiveTab] = useState("ndvi");
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [isLiveDataActive, setIsLiveDataActive] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace(getAuthRedirectHref("/visualization"));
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

  const selectedAnalysis = useMemo(() => getSelectedAnalysis(analyses), [analyses]);

  const distributionData = useMemo(() => {
    const counts = { Healthy: 0, Moderate: 0, Stressed: 0 };
    analyses.forEach((analysis) => {
      const status = getStressStatus(analysis.result.stressLevel);
      if (status === "healthy") counts.Healthy += 1;
      else if (status === "moderate") counts.Moderate += 1;
      else counts.Stressed += 1;
    });

    return [
      { name: "Healthy", value: counts.Healthy, color: "#22c55e" },
      { name: "Moderate", value: counts.Moderate, color: "#f59e0b" },
      { name: "Stressed", value: counts.Stressed, color: "#ef4444" },
    ].filter((item) => item.value > 0);
  }, [analyses]);

  const comparisonData = useMemo(
    () =>
      analyses
        .slice(0, 6)
        .map((analysis) => ({
          label: analysis.upload.fileName.slice(0, 10),
          ndvi: Number(analysis.result.ndviValue.toFixed(2)),
          confidence: Math.round(Number(analysis.result.runStats.confidence || 0) * 100),
        }))
        .reverse(),
    [analyses]
  );

  const stressTrendData = useMemo(
    () =>
      analyses
        .slice(0, 8)
        .map((analysis, index) => {
          const status = getStressStatus(analysis.result.stressLevel);
          return {
            run: `R${index + 1}`,
            low: status === "healthy" ? 100 : 0,
            medium: status === "moderate" ? 100 : 0,
            high: status === "stress" ? 100 : 0,
          };
        })
        .reverse(),
    [analyses]
  );

  const ndviSeries = selectedAnalysis?.result.ndviSeries ?? [];
  const latestStats = selectedAnalysis?.result.runStats ?? {};
  const stressStatus = selectedAnalysis ? getStressStatus(selectedAnalysis.result.stressLevel) : "moderate";

  const buildNdviSvg = (series: Array<{ date: string; value: number }>) => {
    const width = 900;
    const height = 320;
    const padding = { top: 24, right: 24, bottom: 48, left: 48 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;

    if (!series.length) {
      return `<p style="color:#6b7280;">No NDVI data available for this run.</p>`;
    }

    const points = series.map((item, index) => {
      const x = padding.left + (index / Math.max(series.length - 1, 1)) * innerWidth;
      const y = padding.top + (1 - Math.min(Math.max(item.value, 0), 1)) * innerHeight;
      return { ...item, x, y };
    });

    const linePath = points
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(" ");

    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(height - padding.bottom).toFixed(
      2
    )} L ${points[0].x.toFixed(2)} ${(height - padding.bottom).toFixed(2)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1];

    return `
      <svg width="100%" viewBox="0 0 ${width} ${height}" role="img" aria-label="NDVI chart" style="display:block;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;">
        <defs>
          <linearGradient id="ndviFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#22c55e" stop-opacity="0.30" />
            <stop offset="100%" stop-color="#22c55e" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        ${yTicks
          .map((tick) => {
            const y = padding.top + (1 - tick) * innerHeight;
            return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="4 4" />
              <text x="${padding.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b7280">${tick.toFixed(
                2
              )}</text>`;
          })
          .join("")}

        <path d="${areaPath}" fill="url(#ndviFill)" />
        <path d="${linePath}" fill="none" stroke="#16a34a" stroke-width="3" />

        ${points
          .map(
            (point) =>
              `<circle cx="${point.x}" cy="${point.y}" r="4" fill="#16a34a" /><text x="${point.x}" y="${
                point.y - 10
              }" text-anchor="middle" font-size="10" fill="#166534">${point.value.toFixed(2)}</text>`
          )
          .join("")}

        ${points
          .map((point) => {
            const label = point.date.slice(5);
            return `<text x="${point.x}" y="${height - 20}" text-anchor="middle" font-size="10" fill="#6b7280">${label}</text>`;
          })
          .join("")}

        <line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${
      height - padding.bottom
    }" stroke="#9ca3af" />
        <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${height - padding.bottom}" stroke="#9ca3af" />
      </svg>
    `;
  };

  const escapePdfText = (value: unknown) =>
    String(value ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");

  const wrapPdfText = (value: unknown, maxLength = 92) => {
    const words = String(value ?? "").replace(/\s+/g, " ").trim().split(" ");
    const lines: string[] = [];
    let current = "";

    words.forEach((word) => {
      const next = current ? `${current} ${word}` : word;
      if (next.length > maxLength && current) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    });

    if (current) lines.push(current);
    return lines.length ? lines : [""];
  };

  const formatPdfValue = (value: unknown) => {
    if (value === null || value === undefined || value === "") return "N/A";
    if (typeof value === "number") return Number.isFinite(value) ? value.toFixed(value % 1 ? 2 : 0) : "N/A";
    return String(value);
  };

  const buildPdfReport = (analysis: StoredAnalysis) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 46;
    const contentWidth = pageWidth - margin * 2;
    let y = pageHeight - margin;
    let pageLimitReached = false;

    const setFill = (rgb: [number, number, number]) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    const setDraw = (rgb: [number, number, number]) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
    const setText = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    const textLine = (x: number, text: unknown, size = 10, style: "normal" | "bold" = "normal", fill: [number, number, number] = [17, 24, 39]) => {
      doc.setFont("helvetica", style);
      doc.setFontSize(size);
      setText(fill);
      doc.text(escapePdfText(text), x, y);
    };
    const footer = (pageNumber: number) => {
      const savedY = y;
      setDraw([203, 213, 225]);
      doc.setLineWidth(0.6);
      doc.line(margin, pageHeight - 34, pageWidth - margin, pageHeight - 34);
      y = pageHeight - 20;
      textLine(margin, "AgriVisionAI Drought Stress Analysis", 8, "normal", [100, 116, 139]);
      textLine(pageWidth - margin - 42, `Page ${pageNumber}`, 8, "normal", [100, 116, 139]);
      y = savedY;
    };
    const addPage = (withNewPage = true) => {
      footer(doc.getNumberOfPages());
      if (withNewPage && doc.getNumberOfPages() < 2) {
        doc.addPage();
      } else if (withNewPage) {
        pageLimitReached = true;
      }
      y = margin;
    };
    const ensureSpace = (height = 16) => {
      if (!pageLimitReached && y + height > pageHeight - margin - 24) addPage();
      return !pageLimitReached;
    };
    const section = (title: string, reserveHeight = 34) => {
      if (!ensureSpace(reserveHeight)) return false;
      y += 4;
      textLine(margin, title.toUpperCase(), 11, "bold", [15, 82, 55]);
      y += 8;
      setDraw([187, 199, 191]);
      doc.setLineWidth(0.8);
      doc.line(margin, y, pageWidth - margin, y);
      y += 17;
      return true;
    };
    const paragraph = (value: unknown, maxLength = 92) => {
      doc.splitTextToSize(formatPdfValue(value), contentWidth).forEach((lineText: string) => {
        if (!ensureSpace(14)) return;
        textLine(margin, lineText, 9, "normal", [51, 65, 85]);
        y += 13;
      });
      y += 3;
    };
    const metricCard = (x: number, title: string, value: string, caption: string, accent: [number, number, number]) => {
      const cardY = y;
      setFill([248, 250, 252]);
      doc.roundedRect(x, cardY, 154, 62, 5, 5, "F");
      setFill(accent);
      doc.rect(x, cardY, 154, 4, "F");
      const savedY = y;
      y = cardY + 20;
      textLine(x + 12, title.toUpperCase(), 7.5, "bold", [100, 116, 139]);
      y = cardY + 40;
      textLine(x + 12, value, value.length > 18 ? 10 : 15, "bold", [15, 23, 42]);
      y = cardY + 55;
      textLine(x + 12, caption, 7.5, "normal", [100, 116, 139]);
      y = savedY;
    };
    const keyValueRows = (rows: Array<[string, unknown]>) => {
      const rowHeight = 18;
      if (!ensureSpace(rows.length * rowHeight + 14)) return;
      const tableTop = y;
      rows.forEach(([key, value], index) => {
        const rowY = tableTop + index * rowHeight;
        if (index % 2 === 0) {
          setFill([248, 250, 252]);
          doc.rect(margin, rowY - 10, contentWidth, rowHeight, "F");
        }
        const savedY = y;
        y = rowY + 3;
        textLine(margin + 10, key, 8.5, "bold", [51, 65, 85]);
        textLine(margin + 160, formatPdfValue(value), 8.5, "normal", [15, 23, 42]);
        y = savedY;
      });
      setDraw([226, 232, 240]);
      doc.line(margin, tableTop - 10, pageWidth - margin, tableTop - 10);
      doc.line(margin, tableTop + rows.length * rowHeight - 10, pageWidth - margin, tableTop + rows.length * rowHeight - 10);
      y = tableTop + rows.length * rowHeight + 12;
    };
    const ndviChart = (series: Array<{ date: string; value: number }>) => {
      if (!series.length) {
        paragraph("No NDVI data available for this run.", 86);
        return;
      }

      if (!ensureSpace(160)) return;
      const chartX = margin;
      const chartY = y;
      const chartWidth = contentWidth;
      const chartHeight = 138;
      const leftPad = 38;
      const bottomPad = 34;
      const innerWidth = chartWidth - leftPad - 18;
      const innerHeight = chartHeight - 34 - bottomPad;
      const baseX = chartX + leftPad;
      const baseY = chartY + bottomPad;
      const topY = baseY + innerHeight;
      const points = series.map((item, index) => {
        const x = baseX + (index / Math.max(series.length - 1, 1)) * innerWidth;
        const normalized = Math.min(Math.max(item.value, 0), 1);
        const pointY = baseY + normalized * innerHeight;
        return { ...item, x, y: pointY };
      });

      setFill([246, 251, 248]);
      doc.roundedRect(chartX, chartY, chartWidth, chartHeight, 5, 5, "F");
      setFill([232, 246, 239]);
      doc.rect(chartX, chartY, chartWidth, 28, "F");
      const savedY = y;
      y = chartY + 18;
      textLine(chartX + 14, "NDVI Time Series", 10, "bold", [15, 82, 55]);
      textLine(chartX + chartWidth - 116, "Vegetation index: 0 - 1", 8, "normal", [71, 85, 105]);
      y = savedY;

      [0, 0.25, 0.5, 0.75, 1].forEach((tick) => {
        const tickY = topY - tick * innerHeight;
        setDraw([220, 230, 224]);
        doc.setLineWidth(0.5);
        doc.line(baseX, tickY, baseX + innerWidth, tickY);
        y = tickY - 3;
        textLine(chartX + 8, tick.toFixed(2), 7.5, "normal", [100, 116, 139]);
      });
      setDraw([120, 139, 129]);
      doc.line(baseX, baseY, baseX + innerWidth, baseY);
      doc.line(baseX, baseY, baseX, topY);
      setDraw([22, 163, 74]);
      doc.setLineWidth(2.2);
      points.forEach((point, index) => {
        if (index > 0) doc.line(points[index - 1].x, points[index - 1].y, point.x, point.y);
      });
      setFill([22, 163, 74]);
      points.forEach((point) => {
        doc.circle(point.x, point.y, 2.6, "F");
        y = point.y + 8;
        textLine(point.x - 7, point.value.toFixed(2), 7, "normal", [15, 118, 67]);
      });
      y = chartY + chartHeight + 16;
    };

    setFill([14, 82, 58]);
    doc.rect(0, 0, pageWidth, 116, "F");
    setFill([34, 197, 94]);
    doc.rect(0, 116, pageWidth, 6, "F");
    y = 48;
    textLine(margin, "Drought Analysis Visual Report", 23, "bold", [255, 255, 255]);
    y += 21;
    textLine(margin, `Generated for ${analysis.upload.fileName}`, 10, "normal", [220, 252, 231]);
    y += 15;
    textLine(margin, new Date().toLocaleString(), 9, "normal", [187, 247, 208]);
    y = 69;
    textLine(pageWidth - margin - 112, "AgriVisionAI", 14, "bold", [255, 255, 255]);
    y = 142;

    metricCard(margin, "Latest NDVI", analysis.result.ndviValue.toFixed(2), "Current vegetation signal", [34, 197, 94]);
    metricCard(margin + 174, "Stress Level", analysis.result.stressLevel, "Model classification", [245, 158, 11]);
    metricCard(margin + 348, "Confidence", `${Math.round(Number(analysis.result.runStats.confidence || 0) * 100)}%`, "Prediction confidence", [59, 130, 246]);
    y += 82;

    const metadataRows: Array<[string, unknown]> = [
      ["Analysis Mode", analysis.result.mode.toUpperCase()],
      ["Model", String(analysis.result.runStats.modelName || "N/A")],
      ["Scene ID", analysis.result.metadata.sceneId],
      ["Sensor", analysis.result.metadata.sensor],
      ["Predicted Class", analysis.result.metadata.predictedClass],
      ["Acquisition Date", analysis.result.metadata.acquisitionDate],
      ["Spatial Resolution", analysis.result.metadata.spatialResolution],
    ];
    if (section("Metadata", 34 + metadataRows.length * 18 + 14)) {
      keyValueRows(metadataRows);
    }

    const ndviRows = analysis.result.ndviSeries
      .slice(0, 4)
      .map((item, index): [string, unknown] => [`Run ${index + 1} (${item.date})`, item.value.toFixed(2)]);
    if (section("NDVI Time Series", 34 + 160 + ndviRows.length * 18 + 14)) {
      ndviChart(analysis.result.ndviSeries);
      keyValueRows(ndviRows);
    }

    if (section("Recommendations", 70)) analysis.result.recommendations.slice(0, 3).forEach((item, index) => {
      const lines = wrapPdfText(`${index + 1}. ${item}`, 88);
      const boxHeight = Math.max(28, lines.length * 11 + 17);
      if (!ensureSpace(boxHeight + 8)) return;
      setFill([250, 252, 250]);
      doc.roundedRect(margin, y - 8, contentWidth, boxHeight, 4, 4, "F");
      setFill([34, 197, 94]);
      doc.rect(margin, y - 8, 4, boxHeight, "F");
      y += 8;
      lines.forEach((line) => {
        textLine(margin + 14, line, 8.7, "normal", [31, 41, 55]);
        y += 11;
      });
      y += boxHeight - lines.length * 11 + 4;
    });

    if (section("Inference Summary", 58)) {
      paragraph(analysis.result.inferenceSummary, 90);
    }

    addPage(false);
    const totalPages = doc.getNumberOfPages();
    for (let pageNumber = totalPages; pageNumber > 2; pageNumber -= 1) {
      doc.deletePage(pageNumber);
    }
    return doc.output("blob");
  };

  const refreshAnalyses = () => {
    const latestAnalyses = getStoredAnalyses();
    setAnalyses(latestAnalyses);

    if (!latestAnalyses.length) {
      toast({
        title: "No analysis data",
        description: "Upload and analyze an image first to populate visualization data.",
      });
      return;
    }

    toast({
      title: "Visualization refreshed",
      description: `${latestAnalyses.length} saved analysis${latestAnalyses.length === 1 ? "" : "es"} loaded.`,
    });
  };

  const handleLiveData = () => {
    const latestAnalyses = getStoredAnalyses();
    setAnalyses(latestAnalyses);
    setIsLiveDataActive(true);

    if (!latestAnalyses.length) {
      toast({
        title: "No live data found",
        description: "Run a new upload analysis to see live visualization data.",
      });
      return;
    }

    setSelectedAnalysisId(latestAnalyses[0].id);
    setActiveTab("ndvi");
    toast({
      title: "Live data loaded",
      description: "Showing the latest saved analysis from this session.",
    });
  };

  const handleDownloadResult = () => {
    if (!selectedAnalysis) {
      return;
    }

    const dateTag = new Date(selectedAnalysis.createdAt).toISOString().slice(0, 10);
    const timeTag = new Date()
      .toISOString()
      .slice(11, 19)
      .replace(/:/g, "");
    const blob = buildPdfReport(selectedAnalysis);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `drought-visual-report-${selectedAnalysis.upload.mode}-${dateTag}-${timeTag}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  if (!isReady) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Data Visualization</h1>
            <p className="text-muted-foreground">
              Interactive charts generated from the real analyses stored in your frontend session.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant={isLiveDataActive ? "default" : "outline"}
              size="sm"
              onClick={handleLiveData}
            >
              <Filter className="mr-2 h-4 w-4" />
              Live Data
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadResult} disabled={!selectedAnalysis}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Button variant="outline" size="sm" onClick={refreshAnalyses}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {chartTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/50"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!selectedAnalysis ? (
          <Card className="bg-card border-border/50 p-8 text-center">
            <h3 className="text-xl font-semibold mb-2">No analysis data available</h3>
            <p className="text-muted-foreground">
              Run an upload first so the visualization screen can render your real backend outputs.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeTab === "ndvi" && (
              <>
                <Card className="lg:col-span-2 bg-card border-border/50 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold">NDVI Time Series</h3>
                      <p className="text-sm text-muted-foreground">
                        Returned by the backend for {selectedAnalysis.upload.fileName}
                      </p>
                    </div>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium",
                      stressStatus === "healthy" && "bg-emerald-500/10 text-emerald-500",
                      stressStatus === "moderate" && "bg-amber-500/10 text-amber-500",
                      stressStatus === "stress" && "bg-red-500/10 text-red-500"
                    )}>
                      {selectedAnalysis.result.stressLevel}
                    </div>
                  </div>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={ndviSeries}>
                        <defs>
                          <linearGradient id="ndviGradientFull" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => value.slice(5)} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={[0, 1]} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} fill="url(#ndviGradientFull)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Current Run Metrics</h3>
                    <p className="text-sm text-muted-foreground">Key values from the latest backend response</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Latest NDVI", value: selectedAnalysis.result.ndviValue.toFixed(2) },
                      { label: "Confidence", value: `${Math.round(Number(latestStats.confidence || 0) * 100)}%` },
                      { label: "Mode", value: selectedAnalysis.result.mode.toUpperCase() },
                      { label: "Model", value: String(latestStats.modelName || "N/A") },
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 rounded-xl bg-secondary/50 border border-border/50">
                        <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Recommendations</h3>
                    <p className="text-sm text-muted-foreground">Returned by the model for this run</p>
                  </div>
                  <div className="space-y-3">
                    {selectedAnalysis.result.recommendations.map((item) => (
                      <div key={item} className="rounded-xl border border-border/50 bg-secondary/30 p-4 text-sm text-muted-foreground">
                        {item}
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}

            {activeTab === "history" && (
              <>
                <Card className="lg:col-span-2 bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">NDVI and Confidence by Run</h3>
                    <p className="text-sm text-muted-foreground">Comparison across your latest completed analyses</p>
                  </div>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={[0, 1]} />
                        <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Legend />
                        <Bar yAxisId="right" dataKey="confidence" fill="#3b82f6" name="Confidence %" radius={[4, 4, 0, 0]} opacity={0.75} />
                        <Line yAxisId="left" type="monotone" dataKey="ndvi" stroke="#22c55e" strokeWidth={3} name="NDVI" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </>
            )}

            {activeTab === "distribution" && (
              <>
                <Card className="bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Crop Health Distribution</h3>
                    <p className="text-sm text-muted-foreground">Based on your completed analyses</p>
                  </div>
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={distributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={110}
                          paddingAngle={4}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {distributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Status Counts</h3>
                    <p className="text-sm text-muted-foreground">How many runs fall into each class</p>
                  </div>
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={distributionData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={90} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {distributionData.map((entry, index) => (
                            <Cell key={`bar-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </>
            )}

            {activeTab === "stress" && (
              <>
                <Card className="lg:col-span-2 bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Stress Trend Timeline</h3>
                    <p className="text-sm text-muted-foreground">Stress category distribution across saved runs</p>
                  </div>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stressTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="run" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="low" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} name="Low Stress" />
                        <Area type="monotone" dataKey="medium" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name="Moderate Stress" />
                        <Area type="monotone" dataKey="high" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} name="High Stress" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="bg-card border-border/50 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Current Stress Indicators</h3>
                    <p className="text-sm text-muted-foreground">Derived from the selected analysis</p>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: "Vegetation Signal", value: selectedAnalysis.result.ndviValue, status: stressStatus },
                      { label: "Model Confidence", value: Number(latestStats.confidence || 0), status: stressStatus },
                      {
                        label: "Scene Complexity",
                        value: String(latestStats.sceneComplexity || "Medium") === "Low" ? 0.25 : 0.65,
                        status: String(latestStats.sceneComplexity || "Medium") === "Low" ? "healthy" : "moderate",
                      },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">{metric.label}</span>
                          <span
                            className={cn(
                              "text-sm font-semibold",
                              metric.status === "healthy" && "text-emerald-500",
                              metric.status === "moderate" && "text-amber-500",
                              metric.status === "stress" && "text-red-500"
                            )}
                          >
                            {metric.value.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              metric.status === "healthy" && "bg-emerald-500",
                              metric.status === "moderate" && "bg-amber-500",
                              metric.status === "stress" && "bg-red-500"
                            )}
                            style={{ width: `${Math.max(metric.value * 100, 8)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
