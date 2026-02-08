"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, RotateCcw } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { AnalysisLoading } from "@/components/AnalysisLoading";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { Button } from "@/components/ui/button";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import type { AnalysisResult } from "@/types/analysis";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const {
    state,
    imagePreview,
    analysisResult,
    error,
    setState,
    setImagePreview,
    setAnalysisResult,
    setError,
    reset,
  } = useAnalysisStore();

  const [isUploading, setIsUploading] = useState(false);

  const analyzeImage = useCallback(
    async (file: File) => {
      setState("uploading");
      setError(null);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setState("analyzing");

      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${API_BASE}/api/analyze`, {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || err.message || `Analysis failed (${res.status})`);
        }

        const data: AnalysisResult = await res.json();
        setAnalysisResult(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to analyze image. Is the backend running?"
        );
        setState("error");
      } finally {
        setIsUploading(false);
      }
    },
    [setState, setImagePreview, setAnalysisResult, setError]
  );

  const handleReset = () => {
    reset();
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-200/50 dark:bg-slate-800/50 mb-4">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium">AI-Powered Detection</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            Fake Image Detector
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Upload an image to detect if it&apos;s real, AI-generated, edited, or manipulated.
            Combat misinformation with forensic analysis.
          </p>
        </motion.header>

        <AnimatePresence mode="wait">
          {state === "idle" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ImageUpload onFileSelect={analyzeImage} />
            </motion.div>
          )}

          {(state === "uploading" || state === "analyzing") && imagePreview && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto"
            >
              <AnalysisLoading imageSrc={imagePreview} />
            </motion.div>
          )}

          {state === "complete" && analysisResult && imagePreview && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex justify-end mb-4">
                <Button variant="outline" onClick={handleReset} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Analyze Another
                </Button>
              </div>
              <ResultsDisplay result={analysisResult} imagePreview={imagePreview} />
            </motion.div>
          )}

          {state === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-xl mx-auto text-center"
            >
              <div className="rounded-2xl border-2 border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-8">
                <p className="text-rose-700 dark:text-rose-400 font-medium">
                  {error}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Make sure the backend is running at {API_BASE}
                </p>
                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="mt-6 gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
