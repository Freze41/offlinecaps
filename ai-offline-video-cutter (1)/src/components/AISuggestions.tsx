"use client";

import { formatTime } from "@/lib/utils";
import type { AISuggestion } from "@/lib/types";

interface AISuggestionsProps {
  suggestions: AISuggestion[];
  isAnalyzing: boolean;
  onApplySuggestion: (start: number, end: number) => void;
  onAnalyze: () => void;
}

export default function AISuggestions({
  suggestions,
  isAnalyzing,
  onApplySuggestion,
  onAnalyze,
}: AISuggestionsProps) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Suggestions
        </h3>
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all ${
            isAnalyzing
              ? "bg-purple-500/20 text-purple-300 cursor-wait"
              : "bg-purple-600 hover:bg-purple-500 text-white"
          }`}
        >
          {isAnalyzing ? (
            <span className="flex items-center gap-2">
              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Menganalisis...
            </span>
          ) : (
            "🤖 Analisis AI"
          )}
        </button>
      </div>

      {suggestions.length === 0 && !isAnalyzing ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-3xl mb-2">🤖</div>
          <p className="text-sm">Klik &quot;Analisis AI&quot; untuk mendapatkan saran pemotongan cerdas</p>
        </div>
      ) : isAnalyzing ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-purple-500/10 flex items-center justify-center animate-pulse-glow">
            <svg className="w-6 h-6 text-purple-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <p className="text-sm text-gray-400">AI sedang menganalisis video Anda...</p>
          <p className="text-xs text-gray-500 mt-1">Mendeteksi scene, intro, outro, dan konten utama</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-purple-500/30 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-200 mb-1">{s.reason}</p>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-gray-400">
                    {formatTime(s.start)} → {formatTime(s.end)}
                  </span>
                  <span className="px-2 py-0.5 bg-purple-500/10 text-purple-300 rounded-full">
                    {Math.round(s.confidence * 100)}% yakin
                  </span>
                </div>
              </div>
              <button
                onClick={() => onApplySuggestion(s.start, s.end)}
                className="flex-shrink-0 px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg opacity-70 group-hover:opacity-100 transition-all"
              >
                Terapkan
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
