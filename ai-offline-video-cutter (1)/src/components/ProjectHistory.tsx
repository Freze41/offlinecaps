"use client";

import { formatFileSize } from "@/lib/utils";
import type { ProjectData } from "@/lib/types";

interface ProjectHistoryProps {
  projects: ProjectData[];
  onDelete: (id: number) => void;
  isLoading: boolean;
}

export default function ProjectHistory({ projects, onDelete, isLoading }: ProjectHistoryProps) {
  if (isLoading) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-800 rounded w-1/3" />
          <div className="h-12 bg-gray-800 rounded" />
          <div className="h-12 bg-gray-800 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 animate-fade-in">
      <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2 mb-4">
        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Riwayat Proyek
      </h3>

      {projects.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <p className="text-sm">Belum ada riwayat proyek</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 group"
            >
              <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-200 truncate">{p.name}</p>
                <div className="flex gap-3 text-xs text-gray-400">
                  <span>{formatFileSize(p.originalFileSize)}</span>
                  <span>{new Date(p.createdAt).toLocaleDateString("id-ID")}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                    p.status === "completed" ? "bg-emerald-500/20 text-emerald-400" : "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    {p.status === "completed" ? "Selesai" : "Pending"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onDelete(p.id)}
                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all opacity-0 group-hover:opacity-100"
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
