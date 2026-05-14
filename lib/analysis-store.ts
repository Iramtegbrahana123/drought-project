export const ANALYSIS_STORAGE_KEY = "agri-vision-analyses";
export const SELECTED_ANALYSIS_KEY = "agri-vision-selected-analysis";
export const ANALYSIS_STORE_EVENT = "agri-vision-analysis-updated";

export type AnalysisMode = "rgb" | "multispectral";

export interface AnalysisResponse {
  mode: AnalysisMode;
  metadata: Record<string, unknown>;
  ndviSeries: Array<{ date: string; value: number }>;
  ndviValue: number;
  stressLevel: string;
  recommendations: string[];
  inferenceSummary: string;
  runStats: Record<string, unknown>;
}

export interface StoredAnalysis {
  id: string;
  createdAt: string;
  userId: string;
  upload: {
    fileName: string;
    fileSize: number;
    mode: AnalysisMode;
  };
  result: AnalysisResponse;
}

export function getApiBase() {
  return process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
}

export function getStoredAnalyses(): StoredAnalysis[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const sessionRaw = window.localStorage.getItem("agri-vision-session");
    const currentUserId = sessionRaw ? (JSON.parse(sessionRaw) as { id?: string }).id : null;
    const raw = window.localStorage.getItem(ANALYSIS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as StoredAnalysis[]) : [];
    const filtered = currentUserId ? parsed.filter((item) => item.userId === currentUserId) : [];
    return filtered.sort(
      (first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export function saveAnalysis(record: StoredAnalysis) {
  if (typeof window === "undefined") {
    return;
  }

  const nextRecords = [record, ...getStoredAnalyses()];
  window.localStorage.setItem(ANALYSIS_STORAGE_KEY, JSON.stringify(nextRecords));
  setSelectedAnalysisId(record.id);
  window.dispatchEvent(new Event(ANALYSIS_STORE_EVENT));
}

export function getSelectedAnalysisId() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(SELECTED_ANALYSIS_KEY);
}

export function setSelectedAnalysisId(id: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SELECTED_ANALYSIS_KEY, id);
  window.dispatchEvent(new Event(ANALYSIS_STORE_EVENT));
}

export function getSelectedAnalysis(records: StoredAnalysis[]) {
  const selectedId = getSelectedAnalysisId();
  return records.find((item) => item.id === selectedId) || records[0] || null;
}

export function createStoredAnalysis(file: File, mode: AnalysisMode, result: AnalysisResponse): StoredAnalysis {
  const sessionRaw = typeof window !== "undefined" ? window.localStorage.getItem("agri-vision-session") : null;
  const currentUserId = sessionRaw ? (JSON.parse(sessionRaw) as { id?: string }).id : null;

  if (!currentUserId) {
    throw new Error("Please login again before saving an analysis.");
  }

  return {
    id: `analysis-${Date.now()}`,
    createdAt: new Date().toISOString(),
    userId: currentUserId,
    upload: {
      fileName: file.name,
      fileSize: file.size,
      mode,
    },
    result,
  };
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRelativeDate(value: string) {
  const elapsedMs = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(elapsedMs / (1000 * 60));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function getStressStatus(stressLevel: string): "healthy" | "moderate" | "stress" {
  const normalized = stressLevel.toLowerCase();
  if (normalized.includes("low")) return "healthy";
  if (normalized.includes("moderate")) return "moderate";
  return "stress";
}
