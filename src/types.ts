/** Domain types for the SEM measurement console. All data is mock-driven. */

export type FileKind = "image" | "data" | "unknown"

export type FileStatus = "valid" | "warning" | "invalid"

export interface FileEntry {
  id: string
  name: string
  kind: FileKind
  sizeKb: number
  status: FileStatus
  /** Human-readable validation note. */
  message?: string
}

/** Ordered automated pipeline stages (everything before user review). */
export type StageKey =
  | "uploadServer"
  | "validate"
  | "uploadCloud"
  | "processing"
  | "measuring"

export type StageStatus = "pending" | "running" | "done" | "error"

export interface Stage {
  key: StageKey
  label: string
  description: string
  status: StageStatus
  /** 0 - 100 */
  progress: number
  startedAt?: number
  finishedAt?: number
  /** Result summary shown when done. */
  detail?: string
}

/** Overall task status used across list and detail views. */
export type TaskStatus =
  | "uploading"
  | "validating"
  | "uploadingCloud"
  | "processing"
  | "measuring"
  | "review"
  | "completed"
  | "error"

export type MetricKey =
  | "throatHeight"
  | "poleWidth"
  | "stripeHeight"
  | "readerWidth"
  | "writeGap"

export interface MetricDef {
  key: MetricKey
  label: string
  short: string
  unit: string
  /** Acceptable nominal window for spec checking. */
  min: number
  max: number
}

export interface Measurement {
  id: string
  imageName: string
  /** User-editable values (nm). */
  values: Record<MetricKey, number>
  /** Original AI-predicted values, kept for diff/reset. */
  aiValues: Record<MetricKey, number>
  /** Model confidence 0 - 1. */
  confidence: number
  /** True when the model is unsure and a human should verify. */
  flagged: boolean
  /** User has confirmed this row. */
  reviewed: boolean
}

export interface Task {
  id: string
  name: string
  source: "folder" | "files"
  createdAt: number
  status: TaskStatus
  files: FileEntry[]
  stages: Stage[]
  measurements: Measurement[]
  completedAt?: number
}
