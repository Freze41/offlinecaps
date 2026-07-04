"use client";

import { formatTime } from "@/lib/utils";
import type { CutSegment } from "@/lib/types";

interface CutsListProps {
  cuts: CutSegment[];
  onRemoveCut: (id: string) => void;
  onAddCut: () => void;
  trimStart: number;
  trimEnd: number;
}

export default function CutsList({ cuts, onRemoveCut, onAddCut, trimStart, trimEnd }: CutsListProps) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-7 7m7-7l-7-7" />
          </svg>
          Daftar Potongan ({cuts.length})
        </h3>
        <button
          onClick={onAddCut}
          className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors flex items-center gap-1"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Potongan
        </button>
      </div>

      {/* Current selection info */}
      <div className="mb-3 p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
        <p className="text-xs text-indigo-300">
          Seleksi saat ini: {formatTime(trimStart)} → {formatTime(trimEnd)} (durasi: {formatTime(trimEnd - trimStart)})
        </p>
      </div>

      {cuts.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <p className="text-sm">Belum ada potongan</p>
          <p className="text-xs mt-1">Atur trim pada timeline lalu klik &quot;Tambah Potongan&quot;</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {cuts.map((cut, index) => (
            <div
              key={cut.id}
              className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 group"
            >
              <span className="w-6 h-6 flex items-center justify-center bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full flex-shrink-0">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-200 truncate">{cut.label}</p>
                <p className="text-xs text-gray-400 font-mono">
                  {formatTime(cut.start)} → {formatTime(cut.end)} ({formatTime(cut.end - cut.start)})
                </p>
              </div>
              <button
                onClick={() => onRemoveCut(cut.id)}
                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all opacity-60 group-hover:opacity-100"
                title="Hapus potongan"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
