"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import UploadZone from "./UploadZone";
import VideoPlayer from "./VideoPlayer";
import Timeline from "./Timeline";
import AISuggestions from "./AISuggestions";
import AutoMoments from "./AutoMoments";
import CutsList from "./CutsList";
import ExportPanel from "./ExportPanel";
import ProjectHistory from "./ProjectHistory";
import { formatFileSize } from "@/lib/utils";
import type { CutSegment, AISuggestion, Moment, VideoInfo, ProjectData, ProcessingStatus, BatchExportProgress } from "@/lib/types";

export default function VideoEditor() {
  // Video state
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  // Cuts
  const [cuts, setCuts] = useState<CutSegment[]>([]);

  // AI
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAnalyzingMoments, setIsAnalyzingMoments] = useState(false);

  // Export
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedFileName, setExportedFileName] = useState<string | null>(null);
  
  // Batch export
  const [batchProgress, setBatchProgress] = useState<BatchExportProgress | null>(null);
  const [isBatchExporting, setIsBatchExporting] = useState(false);

  // Projects
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [currentProjectId, setCurrentProjectId] = useState<number | null>(null);

  // Loading
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  
  // Tab
  const [activeTab, setActiveTab] = useState<"manual" | "auto">("auto");

  // File ref for export
  const fileRef = useRef<File | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Load projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoadingFile(true);
    setExportedUrl(null);
    setExportedFileName(null);
    setCuts([]);
    setAiSuggestions([]);
    setMoments([]);
    setProcessingStatus("idle");
    setProgress(0);
    setBatchProgress(null);

    const url = URL.createObjectURL(file);
    fileRef.current = file;

    setVideoInfo({
      name: file.name,
      size: file.size,
      type: file.type,
      duration: 0,
      url,
    });

    setIsLoadingFile(false);
  }, []);

  const handleDurationChange = useCallback(async (dur: number) => {
    setDuration(dur);
    setTrimEnd(dur);
    setVideoInfo((prev) => prev ? { ...prev, duration: dur } : null);

    // Create project in DB
    if (fileRef.current) {
      try {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fileRef.current.name,
            originalFileName: fileRef.current.name,
            originalFileSize: fileRef.current.size,
            duration: dur,
          }),
        });
        if (res.ok) {
          const project = await res.json();
          setCurrentProjectId(project.id);
          fetchProjects();
        }
      } catch (err) {
        console.error("Failed to create project:", err);
      }
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!videoInfo || duration <= 0) return;
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          duration,
          fileName: videoInfo.name,
          fileSize: videoInfo.size,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiSuggestions(data.suggestions);

        if (currentProjectId) {
          await fetch(`/api/projects/${currentProjectId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              aiSuggestions: data.suggestions.map((s: AISuggestion) => ({
                start: s.start,
                end: s.end,
                reason: s.reason,
              })),
            }),
          });
        }
      }
    } catch (err) {
      console.error("AI analysis failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [videoInfo, duration, currentProjectId]);

  const handleAnalyzeMoments = useCallback(async (count: number) => {
    if (!videoInfo || duration <= 0) return;
    setIsAnalyzingMoments(true);

    try {
      const res = await fetch("/api/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          duration,
          fileName: videoInfo.name,
          fileSize: videoInfo.size,
          autoMoments: true,
          momentCount: count,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Initialize moments with selected = true
        const momentsWithSelection = data.moments.map((m: Moment) => ({
          ...m,
          selected: true,
          exported: false,
          exporting: false,
        }));
        setMoments(momentsWithSelection);
      }
    } catch (err) {
      console.error("Moments analysis failed:", err);
    } finally {
      setIsAnalyzingMoments(false);
    }
  }, [videoInfo, duration]);

  const handleApplySuggestion = useCallback((start: number, end: number) => {
    setTrimStart(start);
    setTrimEnd(end);
  }, []);

  const handleSelectMoment = useCallback((id: string) => {
    const moment = moments.find((m) => m.id === id);
    if (moment) {
      setTrimStart(moment.start);
      setTrimEnd(moment.end);
    }
  }, [moments]);

  const handleToggleSelect = useCallback((id: string) => {
    setMoments((prev) =>
      prev.map((m) => (m.id === id ? { ...m, selected: !m.selected } : m))
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setMoments((prev) => prev.map((m) => ({ ...m, selected: true })));
  }, []);

  const handleDeselectAll = useCallback(() => {
    setMoments((prev) => prev.map((m) => ({ ...m, selected: false })));
  }, []);

  const handleAddCut = useCallback(() => {
    const newCut: CutSegment = {
      id: uuidv4(),
      start: trimStart,
      end: trimEnd,
      label: `Potongan ${cuts.length + 1}`,
    };
    setCuts((prev) => [...prev, newCut]);
  }, [trimStart, trimEnd, cuts.length]);

  const handleRemoveCut = useCallback((id: string) => {
    setCuts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // Export a single segment
  const exportSegment = useCallback(async (
    start: number,
    end: number,
    fileName: string,
    onProgress?: (pct: number) => void
  ): Promise<{ url: string; name: string } | null> => {
    if (!videoInfo) return null;

    try {
      const video = document.createElement("video");
      video.src = videoInfo.url;
      video.muted = true;
      video.playsInline = true;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Failed to load video"));
      });

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Canvas context not available");

      const stream = canvas.captureStream(30);

      // Try to capture audio
      try {
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        source.connect(audioCtx.destination);
        dest.stream.getAudioTracks().forEach((track) => {
          stream.addTrack(track);
        });
      } catch {
        // Continue without audio
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const exportPromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          resolve(blob);
        };
      });

      video.currentTime = start;
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
      });

      recorder.start(100);
      video.play();

      const totalDuration = end - start;
      const checkProgress = setInterval(() => {
        const elapsed = video.currentTime - start;
        const pct = Math.min(100, (elapsed / totalDuration) * 100);
        if (onProgress) onProgress(pct);

        // Draw frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (video.currentTime >= end) {
          clearInterval(checkProgress);
          video.pause();
          recorder.stop();
        }
      }, 33); // ~30fps

      const blob = await exportPromise;
      clearInterval(checkProgress);

      const downloadUrl = URL.createObjectURL(blob);
      return { url: downloadUrl, name: fileName };
    } catch (err) {
      console.error("Export segment failed:", err);
      return null;
    }
  }, [videoInfo]);

  const handleExport = useCallback(async () => {
    if (!fileRef.current || !videoInfo) return;

    setProcessingStatus("cutting");
    setProgress(0);

    const baseName = videoInfo.name.replace(/\.[^/.]+$/, "");
    const fileName = `${baseName}_trimmed.webm`;

    const result = await exportSegment(trimStart, trimEnd, fileName, (pct) => {
      setProgress(pct);
      if (pct > 50) setProcessingStatus("exporting");
    });

    if (result) {
      setExportedUrl(result.url);
      setExportedFileName(result.name);
      setProcessingStatus("done");
      setProgress(100);

      if (currentProjectId) {
        await fetch(`/api/projects/${currentProjectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "completed",
            cuts: cuts.map((c) => ({ start: c.start, end: c.end, label: c.label })),
          }),
        });
        fetchProjects();
      }
    } else {
      setProcessingStatus("error");
    }
  }, [videoInfo, trimStart, trimEnd, cuts, currentProjectId, exportSegment]);

  const handleBatchExport = useCallback(async () => {
    const selectedMoments = moments.filter((m) => m.selected && !m.exported);
    if (selectedMoments.length === 0 || !videoInfo) return;

    setIsBatchExporting(true);
    setProcessingStatus("batch-exporting");
    setBatchProgress({
      total: selectedMoments.length,
      completed: 0,
      current: 0,
      currentMomentId: null,
      exportedFiles: [],
    });

    const baseName = videoInfo.name.replace(/\.[^/.]+$/, "");
    const exportedFiles: { name: string; url: string; momentId: string }[] = [];

    for (let i = 0; i < selectedMoments.length; i++) {
      const moment = selectedMoments[i];
      
      // Update moment as exporting
      setMoments((prev) =>
        prev.map((m) => (m.id === moment.id ? { ...m, exporting: true } : m))
      );

      setBatchProgress((prev) => prev ? {
        ...prev,
        current: i + 1,
        currentMomentId: moment.id,
      } : null);

      const fileName = `${baseName}_moment${i + 1}_${moment.type}.webm`;
      const result = await exportSegment(moment.start, moment.end, fileName);

      if (result) {
        exportedFiles.push({ ...result, momentId: moment.id });
        
        // Update moment as exported
        setMoments((prev) =>
          prev.map((m) =>
            m.id === moment.id ? { ...m, exporting: false, exported: true } : m
          )
        );

        setBatchProgress((prev) => prev ? {
          ...prev,
          completed: i + 1,
          exportedFiles: [...prev.exportedFiles, { ...result, momentId: moment.id }],
        } : null);
      } else {
        // Mark as not exporting on error
        setMoments((prev) =>
          prev.map((m) => (m.id === moment.id ? { ...m, exporting: false } : m))
        );
      }
    }

    setIsBatchExporting(false);
    setProcessingStatus("done");

    if (currentProjectId) {
      await fetch(`/api/projects/${currentProjectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
      fetchProjects();
    }
  }, [moments, videoInfo, exportSegment, currentProjectId]);

  const handleDeleteProject = useCallback(async (id: number) => {
    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      fetchProjects();
    } catch (err) {
      console.error("Failed to delete project:", err);
    }
  }, []);

  const handleNewProject = useCallback(() => {
    if (videoInfo?.url) {
      URL.revokeObjectURL(videoInfo.url);
    }
    if (exportedUrl) {
      URL.revokeObjectURL(exportedUrl);
    }
    // Clean up batch exported files
    if (batchProgress) {
      batchProgress.exportedFiles.forEach((f) => URL.revokeObjectURL(f.url));
    }
    setVideoInfo(null);
    setDuration(0);
    setCurrentTime(0);
    setTrimStart(0);
    setTrimEnd(0);
    setCuts([]);
    setAiSuggestions([]);
    setMoments([]);
    setProcessingStatus("idle");
    setProgress(0);
    setExportedUrl(null);
    setExportedFileName(null);
    setBatchProgress(null);
    setCurrentProjectId(null);
    fileRef.current = null;
  }, [videoInfo, exportedUrl, batchProgress]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-lg">✂️</span>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                AI Video Cutter
              </h1>
              <p className="text-[10px] text-gray-500 -mt-0.5">Auto Multi-Moment Generator</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {videoInfo && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-lg">
                <span className="text-xs text-gray-400 truncate max-w-40">{videoInfo.name}</span>
                <span className="text-[10px] text-gray-500">{formatFileSize(videoInfo.size)}</span>
              </div>
            )}
            {videoInfo && (
              <button
                onClick={handleNewProject}
                className="px-3 py-1.5 text-xs font-medium bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
              >
                + Proyek Baru
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {!videoInfo ? (
          /* Upload Screen */
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Hero section */}
            <div className="text-center py-8 animate-fade-in">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                <span className="text-4xl">🎬</span>
              </div>
              <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Potong Video Otomatis dengan AI
              </h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Otomatis membagi video menjadi 10-15 moment/klip terpisah. 
                Semua proses di browser - privasi terjamin.
              </p>
            </div>

            <UploadZone onFileSelect={handleFileSelect} isLoading={isLoadingFile} />

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 animate-slide-up">
              <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 text-center">
                <div className="text-2xl mb-2">⚡</div>
                <h3 className="text-sm font-semibold text-gray-200 mb-1">Auto 10-15 Moments</h3>
                <p className="text-xs text-gray-400">Otomatis bagi video jadi banyak klip</p>
              </div>
              <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 text-center">
                <div className="text-2xl mb-2">🤖</div>
                <h3 className="text-sm font-semibold text-gray-200 mb-1">AI Detection</h3>
                <p className="text-xs text-gray-400">Deteksi intro, highlight, outro otomatis</p>
              </div>
              <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 text-center">
                <div className="text-2xl mb-2">📦</div>
                <h3 className="text-sm font-semibold text-gray-200 mb-1">Batch Export</h3>
                <p className="text-xs text-gray-400">Ekspor semua klip sekaligus</p>
              </div>
            </div>

            {/* Project History */}
            <div className="mt-6">
              <ProjectHistory
                projects={projects}
                onDelete={handleDeleteProject}
                isLoading={isLoadingProjects}
              />
            </div>
          </div>
        ) : (
          /* Editor Screen */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main area */}
            <div className="lg:col-span-2 space-y-4">
              <VideoPlayer
                videoUrl={videoInfo.url}
                currentTime={currentTime}
                onTimeUpdate={setCurrentTime}
                onDurationChange={handleDurationChange}
                trimStart={trimStart}
                trimEnd={trimEnd}
                duration={duration}
              />

              {duration > 0 && (
                <Timeline
                  duration={duration}
                  trimStart={trimStart}
                  trimEnd={trimEnd}
                  onTrimStartChange={setTrimStart}
                  onTrimEndChange={setTrimEnd}
                  currentTime={currentTime}
                  cuts={cuts}
                />
              )}

              {/* Tabs */}
              {duration > 0 && (
                <div className="flex gap-1 bg-gray-900 p-1 rounded-xl border border-gray-800">
                  <button
                    onClick={() => setActiveTab("auto")}
                    className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all ${
                      activeTab === "auto"
                        ? "bg-indigo-600 text-white"
                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                    }`}
                  >
                    ⚡ Auto Moments (10-15 Klip)
                  </button>
                  <button
                    onClick={() => setActiveTab("manual")}
                    className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all ${
                      activeTab === "manual"
                        ? "bg-indigo-600 text-white"
                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                    }`}
                  >
                    ✂️ Manual Cut
                  </button>
                </div>
              )}

              {duration > 0 && activeTab === "manual" && (
                <CutsList
                  cuts={cuts}
                  onRemoveCut={handleRemoveCut}
                  onAddCut={handleAddCut}
                  trimStart={trimStart}
                  trimEnd={trimEnd}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {duration > 0 && activeTab === "auto" && (
                <AutoMoments
                  moments={moments}
                  isAnalyzing={isAnalyzingMoments}
                  onAnalyze={handleAnalyzeMoments}
                  onSelectMoment={handleSelectMoment}
                  onToggleSelect={handleToggleSelect}
                  onSelectAll={handleSelectAll}
                  onDeselectAll={handleDeselectAll}
                  onBatchExport={handleBatchExport}
                  batchProgress={batchProgress}
                  isExporting={isBatchExporting}
                />
              )}

              {duration > 0 && activeTab === "manual" && (
                <>
                  <AISuggestions
                    suggestions={aiSuggestions}
                    isAnalyzing={isAnalyzing}
                    onApplySuggestion={handleApplySuggestion}
                    onAnalyze={handleAnalyze}
                  />

                  <ExportPanel
                    trimStart={trimStart}
                    trimEnd={trimEnd}
                    onExport={handleExport}
                    processingStatus={processingStatus}
                    progress={progress}
                    exportedUrl={exportedUrl}
                    exportedFileName={exportedFileName}
                  />
                </>
              )}

              <ProjectHistory
                projects={projects}
                onDelete={handleDeleteProject}
                isLoading={isLoadingProjects}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">© 2025 AI Video Cutter • Semua pemrosesan dilakukan di browser Anda</p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full" />
              Offline Ready
            </span>
            <span>v2.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
