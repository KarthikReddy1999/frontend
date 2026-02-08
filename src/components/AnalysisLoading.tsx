"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const EDUCATIONAL_FACTS = [
  "AI images often lack realistic skin pores and texture",
  "Deepfakes struggle with consistent eye reflections and blinks",
  "Edited images show compression artifact inconsistencies",
  "Real photos contain unique camera sensor noise patterns",
];

export function AnalysisLoading({ imageSrc }: { imageSrc: string }) {
  const [factIndex, setFactIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFactIndex((i) => (i + 1) % EDUCATIONAL_FACTS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative rounded-2xl overflow-hidden shadow-2xl"
    >
      <img
        src={imageSrc}
        alt="Analyzing"
        className="w-full h-auto max-h-[500px] object-contain blur-md transition-all duration-500"
      />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm"
        style={{ backdropFilter: "blur(4px)" }}
      >
        <div className="flex flex-col items-center gap-6">
          <div
            className="h-16 w-16 rounded-full border-4 border-transparent border-t-blue-500 border-r-purple-500 animate-spin"
            style={{ borderStyle: "solid" }}
          />
          <div className="text-center">
            <p className="text-white text-lg font-semibold">Analyzing image forensics...</p>
            <p className="mt-2 text-slate-300 text-sm">~3-5 seconds remaining</p>
          </div>
          <motion.p
            key={factIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="max-w-md px-6 py-3 text-gray-300 text-sm italic text-center bg-black/30 rounded-lg"
          >
            💡 Did you know? {EDUCATIONAL_FACTS[factIndex]}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}
