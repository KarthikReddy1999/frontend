"use client";

import { motion } from "framer-motion";
import {
  ExternalLink,
  FileWarning,
  Download,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfidenceChart } from "./ConfidenceChart";
import type { AnalysisResult, ClassificationCategory } from "@/types/analysis";
import { cn } from "@/lib/utils";

const CATEGORY_INFO: Record<
  ClassificationCategory,
  { label: string; emoji: string; warning?: string; color: string }
> = {
  real: {
    label: "Real/Authentic Image",
    emoji: "✅",
    color: "text-emerald-600 dark:text-emerald-400 border-emerald-500/50",
  },
  ai_generated: {
    label: "AI-Generated",
    emoji: "🤖",
    warning: "High likelihood of synthetic content",
    color: "text-rose-600 dark:text-rose-400 border-rose-500/50",
  },
  edited: {
    label: "Edited/Tampered",
    emoji: "✂️",
    warning: "Signs of manipulation detected",
    color: "text-amber-600 dark:text-amber-400 border-amber-500/50",
  },
  screenshot: {
    label: "Screenshot",
    emoji: "📱",
    color: "text-blue-600 dark:text-blue-400 border-blue-500/50",
  },
  deepfake: {
    label: "Deepfake",
    emoji: "👤",
    warning: "Face-swapped or synthetic face detected",
    color: "text-rose-600 dark:text-rose-400 border-rose-500/50",
  },
  low_quality: {
    label: "Low-Quality/Compressed",
    emoji: "📉",
    warning: "Heavily compressed or degraded",
    color: "text-amber-600 dark:text-amber-400 border-amber-500/50",
  },
};

function getAuthenticityColor(score: number) {
  if (score >= 71) return "text-emerald-600";
  if (score >= 31) return "text-amber-600";
  return "text-rose-600";
}

function reverseSearchUrls() {
  return {
    google: "https://images.google.com/",
    tineye: "https://tineye.com/",
    yandex: "https://yandex.com/images/",
  };
}

interface ResultsDisplayProps {
  result: AnalysisResult;
  imagePreview: string;
}

export function ResultsDisplay({ result, imagePreview }: ResultsDisplayProps) {
  const [showMetadata, setShowMetadata] = useState(false);
  const [showForensics, setShowForensics] = useState(false);

  const info = CATEGORY_INFO[result.primary_classification];
  const urls = reverseSearchUrls();

  const handleReverseSearch = (provider: "google" | "tineye" | "yandex") => {
    window.open(urls[provider], "_blank");
  };

  const handleDownloadReport = () => {
    // Basic text report - can be enhanced with PDF
    const report = `
Fake Image Detection Report
==========================
Primary Classification: ${info.label} ${info.emoji}
Confidence: ${Math.round(result.confidence * 100)}%
Authenticity Score: ${result.authenticity_score}/100

Breakdown:
- AI-Generated: ${Math.round((result.breakdown.ai_generated || 0) * 100)}%
- Real: ${Math.round((result.breakdown.real || 0) * 100)}%
- Edited: ${Math.round((result.breakdown.edited || 0) * 100)}%
- Screenshot: ${Math.round((result.breakdown.screenshot || 0) * 100)}%
- Deepfake: ${Math.round((result.breakdown.deepfake || 0) * 100)}%
- Low-Quality: ${Math.round((result.breakdown.low_quality || 0) * 100)}%

Generated at: ${new Date().toISOString()}
    `.trim();
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "image-analysis-report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <img
            src={imagePreview}
            alt="Analyzed"
            className="w-full h-64 object-contain bg-slate-100 dark:bg-slate-900"
          />
        </Card>

        <Card className={cn("border-l-4", info.color.replace("text-", "border-l-"))}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              {info.emoji} {info.label}
            </CardTitle>
            <p className="text-2xl font-bold">Confidence: {Math.round(result.confidence * 100)}%</p>
            {info.warning && (
              <p className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                <ShieldAlert className="h-4 w-4" />
                {info.warning}
              </p>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm font-medium">Authenticity Score</p>
              <div className="flex items-center gap-4">
                <div className="flex-1 h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.authenticity_score}%` }}
                    transition={{ duration: 0.8 }}
                    className={cn(
                      "h-full rounded-full",
                      result.authenticity_score >= 71 && "bg-emerald-500",
                      result.authenticity_score >= 31 &&
                        result.authenticity_score < 71 &&
                        "bg-amber-500",
                      result.authenticity_score < 31 && "bg-rose-500"
                    )}
                  />
                </div>
                <span className={cn("font-bold", getAuthenticityColor(result.authenticity_score))}>
                  {result.authenticity_score}/100
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {result.authenticity_score >= 71 && "Green: Likely authentic"}
                {result.authenticity_score >= 31 &&
                  result.authenticity_score < 71 &&
                  "Yellow: Uncertain"}
                {result.authenticity_score < 31 && "Red: Likely fake/manipulated"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Confidence Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <ConfidenceChart breakdown={result.breakdown} />
        </CardContent>
      </Card>

      {(result.metadata || result.forensic_indicators) && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.metadata && (
              <div>
                <button
                  onClick={() => setShowMetadata(!showMetadata)}
                  className="flex items-center justify-between w-full text-left font-medium py-2"
                >
                  Metadata & EXIF
                  {showMetadata ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showMetadata && result.metadata && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="text-sm text-slate-600 dark:text-slate-400 space-y-1 pl-4"
                  >
                    {result.metadata.camera_make && (
                      <p>Camera: {result.metadata.camera_make} {result.metadata.camera_model}</p>
                    )}
                    {result.metadata.creation_date && (
                      <p>Created: {result.metadata.creation_date}</p>
                    )}
                    {result.metadata.software_used && (
                      <p>Software: {result.metadata.software_used}</p>
                    )}
                    {result.metadata.dimensions && (
                      <p>
                        Dimensions: {result.metadata.dimensions.width}×
                        {result.metadata.dimensions.height}
                      </p>
                    )}
                    {result.metadata.color_space && (
                      <p>Color space: {result.metadata.color_space}</p>
                    )}
                    {result.metadata.anomalies?.length ? (
                      <p className="text-rose-600">
                        Anomalies: {result.metadata.anomalies.join(", ")}
                      </p>
                    ) : null}
                  </motion.div>
                )}
              </div>
            )}
            {result.forensic_indicators && (
              <div>
                <button
                  onClick={() => setShowForensics(!showForensics)}
                  className="flex items-center justify-between w-full text-left font-medium py-2"
                >
                  Forensic Indicators
                  {showForensics ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showForensics && result.forensic_indicators && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="text-sm text-slate-600 dark:text-slate-400 space-y-1 pl-4"
                  >
                    <p>
                      Compression artifacts:{" "}
                      {result.forensic_indicators.compression_artifacts_score}/100
                    </p>
                    <p>
                      Noise pattern: {result.forensic_indicators.noise_pattern_consistency}
                    </p>
                    <p>
                      Lighting coherence:{" "}
                      {result.forensic_indicators.lighting_shadow_coherence}%
                    </p>
                    {result.forensic_indicators.faces_detected !== undefined && (
                      <p>Faces detected: {result.forensic_indicators.faces_detected}</p>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <>
            <Button
                variant="outline"
                className="gap-2"
                onClick={() => handleReverseSearch("google")}
              >
                <ExternalLink className="h-4 w-4" />
                Google Reverse Search
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => handleReverseSearch("tineye")}
              >
                <ExternalLink className="h-4 w-4" />
                TinEye
              </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => handleReverseSearch("yandex")}
            >
              <ExternalLink className="h-4 w-4" />
              Yandex Images
            </Button>
          </>
          <Button variant="outline" className="gap-2" onClick={handleDownloadReport}>
            <Download className="h-4 w-4" />
            Download Report
          </Button>
          <Button variant="outline" className="gap-2" disabled title="Coming soon">
            <FileWarning className="h-4 w-4" />
            Report to Fact-Checkers
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
