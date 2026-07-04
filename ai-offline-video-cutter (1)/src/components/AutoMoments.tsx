"use client";

import { useState } from "react";
import { formatTime } from "@/lib/utils";
import type { Moment, BatchExportProgress } from "@/lib/types";

interface AutoMomentsProps {
  moments: Moment[];
  isAnalyzing: boolean;
  onAnalyze: (count: number) => void;
  onSelectMoment: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onBatchExport: () => void;
  batchProgress: BatchExportProgress | null;
  isExporting: boolean;
}

export default function AutoMoments({
  moments,
  isAnalyzing,
  onAnalyze,
  onSelectMoment,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onBatchExport,
  batchProgress,
  isExporting,
}: AutoMomentsProps) {
  const [momentCount, setMomentCount] = useState(12);
  const selectedCount = moments.filter((m) => m.selected).length;

  const getTypeColor = (type: Moment["type"]) => {
    switch (type) {
      case "intro":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "outro":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "highlight":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "action":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "dialogue":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "content":
        return "bg-indigo-500/20 text-indigo-400 border-indigo-500/30";
      case "transition":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Auto Moments ({moments.length})
        </h3>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
          <label className="text-xs text-gray-400">Jumlah:</label>
          <input
            type="number"
            min={10}
            max={15}
            value={momentCount}
            onChange={(e) => setMomentCount(Math.max(10, Math.min(15, parseInt(e.target.value) || 12)))}
            className="w-12 bg-gray-700 border border-gray-600 rounded px-2 py-0.5 text-xs text-gray-200 text-center focus:outline-none focus:border-indigo-500"
            disabled={isAnalyzing || isExporting}
          />
        </div>
        <button
          onClick={() => onAnalyze(momentCount)}
          disabled={isAnalyzing || isExporting}
          className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-2 ${
            isAnalyzing
              ? "bg-amber-500/20 text-amber-300 cursor-wait"
              : "bg-amber-600 hover:bg-amber-500 text-white"
          }`}
        >
          {isAnalyzing ? (
            <>
              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Menganalisis...
            </>
          ) : (
            <>⚡ Generate {momentCount} Moments</>
          )}
        </button>
      </div>

      {moments.length === 0 && !isAnalyzing ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-3">⚡</div>
          <p className="text-sm font-medium mb-1">Auto Moments Generator</p>
          <p className="text-xs">
            Klik tombol di atas untuk otomatis membagi video menjadi 10-15 klip
          </p>
        </div>
      ) : isAnalyzing ? (
        <div className="text-center py-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-500/10 flex items-center justify-center animate-pulse-glow">
            <svg className="w-7 h-7 text-amber-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <p className="text-sm text-gray-400">AI sedang menganalisis video...</p>
          <p className="text-xs text-gray-500 mt-1">Mendeteksi scene changes & key moments</p>
        </div>
      ) : (
        <>
          {/* Selection controls */}
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-800">
            <div className="flex gap-2">
              <button
                onClick={onSelectAll}
                disabled={isExporting}
                className="px-2 py-1 text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors"
              >
                Pilih Semua
              </button>
              <button
                onClick={onDeselectAll}
                disabled={isExporting}
                className="px-2 py-1 text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors"
              >
                Batal Pilih
              </button>
            </div>
            <span className="text-xs text-gray-400">
              {selectedCount}/{moments.length} dipilih
            </span>
          </div>

          {/* Moments list */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1 mb-4">
            {moments.map((moment, idx) => (
              <div
                key={moment.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer group ${
                  moment.selected
                    ? "bg-indigo-500/10 border-indigo-500/40"
                    : "bg-gray-800/50 border-gray-700/50 hover:border-gray-600"
                } ${moment.exporting ? "animate-pulse" : ""} ${moment.exported ? "opacity-60" : ""}`}
                onClick={() => !isExporting && onSelectMoment(moment.id)}
              >
                {/* Checkbox */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isExporting) onToggleSelect(moment.id);
                  }}
                  disabled={isExporting}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    moment.selected
                      ? "bg-indigo-600 border-indigo-600"
                      : "border-gray-600 hover:border-gray-500"
                  }`}
                >
                  {moment.selected && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                {/* Number */}
                <span className="w-6 h-6 flex items-center justify-center bg-gray-700 text-gray-300 text-xs font-bold rounded-full flex-shrink-0">
                  {idx + 1}
                </span>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm text-gray-200 truncate">{moment.title}</p>
                    <span className={`px-1.5 py-0.5 text-[9px] rounded border ${getTypeColor(moment.type)}`}>
                      {moment.type}
                    </span>
                    {moment.exported && (
                      <span className="px-1.5 py-0.5 text-[9px] rounded bg-emerald-500/20 text-emerald-400">
                        ✓ Exported
                      </span>
                    )}
                    {moment.exporting && (
                      <span className="px-1.5 py-0.5 text-[9px] rounded bg-amber-500/20 text-amber-400 animate-pulse">
                        Exporting...
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono text-gray-400">
                      {formatTime(moment.start)} → {formatTime(moment.end)}
                    </span>
                    <span className="text-gray-500">
                      ({formatTime(moment.end - moment.start)})
                    </span>
                    <span className="px-1.5 py-0.5 bg-gray-700 text-gray-400 rounded text-[10px]">
                      {Math.round(moment.confidence * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Batch export progress */}
          {batchProgress && isExporting && (
            <div className="mb-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
              <div className="flex items-center justify-between text-xs text-gray-300 mb-2">
                <span>Mengekspor moment {batchProgress.completed + 1} dari {batchProgress.total}...</span>
                <span>{Math.round((batchProgress.completed / batchProgress.total) * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                  style={{ width: `${(batchProgress.completed / batchProgress.total) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Export button */}
          <button
            onClick={onBatchExport}
            disabled={selectedCount === 0 || isExporting}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
              selectedCount === 0 || isExporting
                ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40"
            }`}
          >
            {isExporting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Mengekspor {selectedCount} Moment...
              </>
            ) : (
              <>
                ⚡ Ekspor {selectedCount} Moment Sekaligus
              </>
            )}
          </button>

          {/* Exported files */}
          {batchProgress && batchProgress.exportedFiles.length > 0 && (
            <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <p className="text-xs text-emerald-400 font-medium mb-2">
                ✅ {batchProgress.exportedFiles.length} video berhasil diekspor:
              </p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {batchProgress.exportedFiles.map((file, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-gray-300 truncate flex-1">{file.name}</span>
                    <a
                      href={file.url}
                      download={file.name}
                      className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors ml-2"
                    >
                      ⬇️
                    </a>
                  </div>
                ))}
              </div>
              {batchProgress.exportedFiles.length > 1 && (
                <button
                  onClick={() => {
                    batchProgress.exportedFiles.forEach((file, i) => {
                      setTimeout(() => {
                        const a = document.createElement("a");
                        a.href = file.url;
                        a.download = file.name;
                        a.click();
                      }, i * 500);
                    });
                  }}
                  className="mt-2 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  ⬇️ Download Semua ({batchProgress.exportedFiles.length} file)
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
