"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileImage,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Layers3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  AnalysisMode,
  createStoredAnalysis,
  formatFileSize,
  getApiBase,
  saveAnalysis,
} from "@/lib/analysis-store";
import { getCurrentUser } from "@/lib/auth-store";
import { getAuthRedirectHref } from "@/lib/route-guard";

interface UploadedFile {
  file: File;
  name: string;
  size: number;
}

export default function UploadPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [mode, setMode] = useState<AnalysisMode>("rgb");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace(getAuthRedirectHref("/upload"));
      return;
    }
    setIsReady(true);
  }, [router]);

  const isSupportedFile = useCallback((file: File) => {
    const lowerName = file.name.toLowerCase();
    return (
      file.type.startsWith("image/") ||
      lowerName.endsWith(".tif") ||
      lowerName.endsWith(".tiff")
    );
  }, []);

  const applyFile = useCallback(
    (file: File) => {
      if (!isSupportedFile(file)) {
        setError("Please upload an RGB image or multispectral TIFF file.");
        return;
      }

      setUploadedFile({
        file,
        name: file.name,
        size: file.size,
      });
      setAnalysisComplete(false);
      setError("");
    },
    [isSupportedFile]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);

      const file = event.dataTransfer.files[0];
      if (file) {
        applyFile(file);
      }
    },
    [applyFile]
  );

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        applyFile(file);
      }
    },
    [applyFile]
  );

  const handleAnalyze = async () => {
    if (!uploadedFile) {
      setError("Please upload a file before running analysis.");
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile.file);
      formData.append("mode", mode);

      const response = await fetch(`${getApiBase()}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.detail || "Analysis request failed.");
      }

      const record = createStoredAnalysis(uploadedFile.file, mode, payload);
      saveAnalysis(record);
      setAnalysisComplete(true);
      router.push("/dashboard");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to analyze the file.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isReady) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 md:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Upload Satellite Data</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Upload your RGB crop image or multispectral TIFF and send it directly to the drought stress model.
          </p>
        </div>

        <Card className="bg-card border-border/50 p-6 md:p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setMode("rgb")}
              className={cn(
                "rounded-xl border p-4 text-left transition-all duration-200",
                mode === "rgb"
                  ? "border-primary bg-primary/10"
                  : "border-border/50 bg-secondary/30 hover:border-primary/30"
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <FileImage className="h-5 w-5 text-primary" />
                <span className="font-semibold">RGB Mode</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Use standard crop photographs or RGB field imagery.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("multispectral")}
              className={cn(
                "rounded-xl border p-4 text-left transition-all duration-200",
                mode === "multispectral"
                  ? "border-primary bg-primary/10"
                  : "border-border/50 bg-secondary/30 hover:border-primary/30"
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <Layers3 className="h-5 w-5 text-primary" />
                <span className="font-semibold">Multispectral Mode</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Use TIFF stacks with multispectral bands for vegetation signal analysis.
              </p>
            </button>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative rounded-xl border-2 border-dashed transition-all duration-300 p-12 text-center",
              isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-card"
            )}
          >
            <input
              type="file"
              accept="image/*,.tif,.tiff"
              onChange={handleFileSelect}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />

            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-16 w-16 items-center justify-center rounded-full mb-6 transition-colors",
                  isDragging ? "bg-primary/20" : "bg-primary/10"
                )}
              >
                <Upload className={cn("h-8 w-8", isDragging ? "text-primary" : "text-muted-foreground")} />
              </div>

              <h3 className="text-lg font-semibold mb-2">Drop your imagery here</h3>
              <p className="text-sm text-muted-foreground mb-4">or click to browse from your computer</p>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FileImage className="h-4 w-4" />
                  RGB Images
                </span>
                <span className="flex items-center gap-1">
                  <Layers3 className="h-4 w-4" />
                  TIFF Stacks
                </span>
              </div>
            </div>
          </div>
        </Card>

        {uploadedFile && (
          <Card className="bg-card border-border/50 p-6 mb-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  {mode === "rgb" ? (
                    <FileImage className="h-6 w-6 text-primary" />
                  ) : (
                    <Layers3 className="h-6 w-6 text-primary" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{uploadedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(uploadedFile.size)} • {mode === "rgb" ? "RGB" : "Multispectral"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {analysisComplete && (
                  <span className="flex items-center gap-1 text-sm text-primary">
                    <CheckCircle2 className="h-4 w-4" />
                    Analysis Complete
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFile(null);
                    setAnalysisComplete(false);
                    setError("");
                  }}
                  className="rounded-lg p-2 transition-colors hover:bg-secondary"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </Card>
        )}

        {error && (
          <Card className="mb-8 border-red-500/20 bg-red-500/5 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 text-red-400" />
              <div>
                <h4 className="text-sm font-medium text-red-300">Analysis Error</h4>
                <p className="text-sm text-red-200/80">{error}</p>
              </div>
            </div>
          </Card>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={handleAnalyze}
            disabled={!uploadedFile || isAnalyzing}
            size="lg"
            className="w-full min-w-[220px] bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending to model...
              </>
            ) : (
              "Analyze with Model"
            )}
          </Button>
        </div>

        {isAnalyzing && (
          <Card className="mt-8 bg-card border-primary/20 p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <div className="h-16 w-16 rounded-full border-4 border-primary/20 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Running live backend inference...</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                The uploaded scene is being sent to the FastAPI backend and processed by the selected PyTorch model.
              </p>
            </div>
          </Card>
        )}

        <Card className="mt-8 bg-primary/5 border-primary/20 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium mb-1">Backend Requirements</h4>
              <p className="text-sm text-muted-foreground">
                Start the FastAPI backend and make sure the RGB or multispectral model weights are present so this
                upload page can call the real inference endpoint.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
