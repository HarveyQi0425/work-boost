import type { Task, TaskStatus } from "@/types"

export type StatusTone = "active" | "review" | "done" | "error"

interface StatusMeta {
  label: string
  tone: StatusTone
}

export const STATUS_META: Record<TaskStatus, StatusMeta> = {
  uploading: { label: "Uploading", tone: "active" },
  validating: { label: "Validating", tone: "active" },
  uploadingCloud: { label: "Cloud Upload", tone: "active" },
  processing: { label: "Processing", tone: "active" },
  measuring: { label: "Measuring", tone: "active" },
  review: { label: "Review", tone: "review" },
  completed: { label: "Completed", tone: "done" },
  error: { label: "Error", tone: "error" },
}

const PIPELINE: TaskStatus[] = [
  "uploading",
  "validating",
  "uploadingCloud",
  "processing",
  "measuring",
]

export function isPipelineActive(status: TaskStatus): boolean {
  return PIPELINE.includes(status)
}

/** Overall progress 0-100 across the whole task lifecycle. */
export function overallProgress(task: Task): number {
  if (task.status === "completed") return 100
  if (task.status === "review") return 92

  const total = task.stages.length
  const sum = task.stages.reduce((acc, s) => acc + s.progress, 0)
  // Reserve the final 8% for the review/complete step.
  return Math.round((sum / (total * 100)) * 92)
}

export function reviewedCount(task: Task): number {
  return task.measurements.filter((m) => m.reviewed).length
}
