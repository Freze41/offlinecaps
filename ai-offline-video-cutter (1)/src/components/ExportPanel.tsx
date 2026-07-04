"use client";

import { formatTime } from "@/lib/utils";
import type { ProcessingStatus } from "@/lib/types";

interface ExportPanelProps {
  trimStart: number;
  trimEnd: number;
  onExport: () => void;
  processingStatus: ProcessingStatus;
  progress: number;
  exportedUrl: string | null;
  exportedFileName: string | null;
}

export default function ExportPanel({
  trimStart,
  trimEnd,
  onExport,
  processingStatus,
  progress,
  exportedUrl,
  exportedFileName,
}: ExportPanelProps) {
  const isProcessing = processingStatus === "cutting" || processingStatus === "exporting";

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 animate-fade-in">
      <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2 mb-4">
        <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Ekspor Video
      </h3>

      <div className="space-y-4">
        {/* Info */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Mulai</p>
            <p className="font-mono text-green-400">{formatTime(trimStart)}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Akhir</p>
            <p className="font-mono text-red-400">{formatTime(trimEnd)}</p>
          </div>
          <div className="col-span-2 bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Durasi Hasil</p>
            <p className="font-mono text-indigo-400">{formatTime(trimEnd - trimStart)}</p>
          </div>
        </div>

        {/* Progress */}
        {isProcessing && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{processingStatus === "cutting" ? "Memotong video..." : "Mengekspor..."}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Export button */}
        <button
          onClick={onExport}
          disabled={isProcessing}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
            isProcessing
              ? "bg-gray-700 text-gray-400 cursor-wait"
              : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
          }`}
        >
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Memproses...
            </span>
          ) : (
            "✂️ Potong & Ekspor Video"
          )}
        </button>

        <p className="text-xs text-gray-500 text-center">
          Video diproses secara lokal di browser Anda - tidak ada data yang diupload ke server
        </p>

        {/* Download link */}
        {exportedUrl && (
          <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-emerald-300 font-medium">Video berhasil diekspor!</p>
                <p className="text-xs text-gray-400 truncate">{exportedFileName}</p>
              </div>
              <a
                href={exportedUrl}
                download={exportedFileName || "exported-video.mp4"}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors flex-shrink-0"
              >
                ⬇️ Download
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
