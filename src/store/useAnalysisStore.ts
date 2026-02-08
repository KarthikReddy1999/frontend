import { create } from "zustand";
import type { AnalysisResult } from "@/types/analysis";

type AppState = "idle" | "uploading" | "analyzing" | "complete" | "error";

interface AnalysisState {
  state: AppState;
  imagePreview: string | null;
  analysisResult: AnalysisResult | null;
  error: string | null;

  setState: (state: AppState) => void;
  setImagePreview: (url: string | null) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  state: "idle",
  imagePreview: null,
  analysisResult: null,
  error: null,

  setState: (state) => set({ state }),
  setImagePreview: (imagePreview) => set({ imagePreview }),
  setAnalysisResult: (analysisResult) => set({ analysisResult, state: "complete", error: null }),
  setError: (error) => set({ error, state: "error" }),
  reset: () =>
    set({
      state: "idle",
      imagePreview: null,
      analysisResult: null,
      error: null,
    }),
}));
