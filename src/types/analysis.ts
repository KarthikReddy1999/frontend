export type ClassificationCategory =
  | "real"
  | "ai_generated"
  | "edited"
  | "screenshot"
  | "deepfake"
  | "low_quality";

export interface ClassificationBreakdown {
  real: number;
  ai_generated: number;
  edited: number;
  screenshot: number;
  deepfake: number;
  low_quality: number;
}

export interface MetadataInfo {
  camera_make?: string;
  camera_model?: string;
  creation_date?: string;
  software_used?: string;
  gps_coordinates?: { lat: number; lng: number };
  dimensions?: { width: number; height: number };
  dpi?: number;
  color_space?: string;
  anomalies?: string[];
}

export interface ForensicIndicators {
  compression_artifacts_score: number;
  noise_pattern_consistency: "pass" | "fail";
  lighting_shadow_coherence: number;
  faces_detected?: number;
  per_face_deepfake_probability?: number[];
  edge_anomalies?: string[];
}

export interface SuspiciousRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  reason: string;
}

export interface AnalysisResult {
  primary_classification: ClassificationCategory;
  confidence: number;
  breakdown: ClassificationBreakdown;
  metadata?: MetadataInfo;
  forensic_indicators?: ForensicIndicators;
  authenticity_score: number;
  suspicious_regions?: SuspiciousRegion[];
  warning_message?: string;
}
