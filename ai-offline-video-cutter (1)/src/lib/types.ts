export interface CutSegment {
  id: string;
  start: number;
  end: number;
  label: string;
}

export interface AISuggestion {
  start: number;
  end: number;
  reason: string;
  confidence: number;
}

export interface Moment {
  id: string;
  start: number;
  end: number;
  title: string;
  description: string;
  type: "intro" | "highlight" | "action" | "dialogue" | "transition" | "outro" | "content";
  confidence: number;
  selected?: boolean;
  exported?: boolean;
  exporting?: boolean;
}

export interface VideoInfo {
  name: string;
  size: number;
  type: string;
  duration: number;
  url: string;
}

export interface ProjectData {
  id: number;
  name: string;
  originalFileName: string;
  originalFileSize: number;
  duration: number | null;
  cuts: { start: number; end: number; label: string }[] | null;
  aiSuggestions: { start: number; end: number; reason: string }[] | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export type ExportFormat = "mp4" | "webm";
export type ProcessingStatus = "idle" | "loading" | "analyzing" | "cutting" | "exporting" | "batch-exporting" | "done" | "error";

export interface BatchExportProgress {
  total: number;
  completed: number;
  current: number;
  currentMomentId: string | null;
  exportedFiles: { name: string; url: string; momentId: string }[];
}
