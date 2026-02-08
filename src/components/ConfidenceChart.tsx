"use client";

import { motion } from "framer-motion";
import type { ClassificationBreakdown } from "@/types/analysis";

const CATEGORIES: {
  key: keyof ClassificationBreakdown;
  label: string;
  emoji: string;
  color: "green" | "yellow" | "red" | "blue";
}[] = [
  { key: "ai_generated", label: "AI-Generated", emoji: "🤖", color: "red" },
  { key: "real", label: "Real", emoji: "✅", color: "green" },
  { key: "edited", label: "Edited/Tampered", emoji: "✂️", color: "yellow" },
  { key: "screenshot", label: "Screenshot", emoji: "📱", color: "blue" },
  { key: "deepfake", label: "Deepfake", emoji: "👤", color: "red" },
  { key: "low_quality", label: "Low-Quality", emoji: "📉", color: "yellow" },
];

const COLOR_MAP = {
  green: "bg-emerald-500",
  yellow: "bg-amber-500",
  red: "bg-rose-500",
  blue: "bg-blue-500",
};

export function ConfidenceChart({ breakdown }: { breakdown: ClassificationBreakdown }) {
  return (
    <div className="space-y-4">
      {CATEGORIES.map((cat, i) => {
        const value = Math.round((breakdown[cat.key] || 0) * 100);
        return (
          <motion.div
            key={cat.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span>
                {cat.emoji} {cat.label}
              </span>
              <span className="font-medium">{value}%</span>
            </div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ duration: 0.8, delay: i * 0.05 }}
                className={`h-full rounded-full ${COLOR_MAP[cat.color]}`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
