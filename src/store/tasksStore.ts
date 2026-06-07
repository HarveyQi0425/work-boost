import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

import type {
  FileEntry,
  MetricKey,
  Stage,
  StageKey,
  Task,
  TaskStatus,
} from "@/types"
import {
  createInitialStages,
  generateMeasurements,
  generateScannedFiles,
  mockTaskName,
  stageDetail,
  uid,
} from "@/lib/mock"

const STAGE_TO_STATUS: Record<StageKey, TaskStatus> = {
  uploadServer: "uploading",
  validate: "validating",
  uploadCloud: "uploadingCloud",
  processing: "processing",
  measuring: "measuring",
}

/** Wall-clock pace of the simulated pipeline. */
const TICK_MS = 450

interface TasksState {
  tasks: Task[]
  hydrated: boolean
  createTask: (args: {
    name: string
    source: "folder" | "files"
    files: FileEntry[]
  }) => string
  deleteTask: (id: string) => void
  updateMeasurement: (
    taskId: string,
    measurementId: string,
    metric: MetricKey,
    value: number,
  ) => void
  resetMeasurementRow: (taskId: string, measurementId: string) => void
  toggleRowReviewed: (taskId: string, measurementId: string, reviewed: boolean) => void
  completeTask: (taskId: string) => void
  resumePipelines: () => void
  seedIfEmpty: () => void
}

const timers = new Map<string, ReturnType<typeof setInterval>>()

function nextRunningStage(stages: Stage[]): number {
  return stages.findIndex((s) => s.status === "running")
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => {
      function patchTask(id: string, patch: (t: Task) => Task) {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? patch(t) : t)),
        }))
      }

      function stopTimer(id: string) {
        const handle = timers.get(id)
        if (handle) {
          clearInterval(handle)
          timers.delete(id)
        }
      }

      function tick(id: string) {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) {
          stopTimer(id)
          return
        }
        const idx = nextRunningStage(task.stages)
        if (idx === -1) {
          stopTimer(id)
          return
        }

        const stages = task.stages.map((s) => ({ ...s }))
        const current = stages[idx]
        const step =
          current.key === "measuring" || current.key === "processing"
            ? 4 + Math.random() * 9
            : 8 + Math.random() * 16
        current.progress = Math.min(100, current.progress + step)

        if (current.progress >= 100) {
          current.progress = 100
          current.status = "done"
          current.finishedAt = Date.now()
          current.detail = stageDetail(current.key)

          const next = stages[idx + 1]
          if (next) {
            next.status = "running"
            next.startedAt = Date.now()
            patchTask(id, (t) => ({
              ...t,
              stages,
              status: STAGE_TO_STATUS[next.key],
            }))
          } else {
            // Pipeline finished -> generate measurements, await user review.
            const measurements = generateMeasurements(task.files)
            patchTask(id, (t) => ({
              ...t,
              stages,
              status: "review",
              measurements,
            }))
            stopTimer(id)
          }
        } else {
          patchTask(id, (t) => ({ ...t, stages }))
        }
      }

      function ensureTimer(id: string) {
        if (timers.has(id)) return
        const handle = setInterval(() => tick(id), TICK_MS)
        timers.set(id, handle)
      }

      return {
        tasks: [],
        hydrated: false,

        createTask: ({ name, source, files }) => {
          const id = uid("task")
          const task: Task = {
            id,
            name,
            source,
            createdAt: Date.now(),
            status: "uploading",
            files,
            stages: createInitialStages(),
            measurements: [],
          }
          set((state) => ({ tasks: [task, ...state.tasks] }))
          ensureTimer(id)
          return id
        },

        deleteTask: (id) => {
          stopTimer(id)
          set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
        },

        updateMeasurement: (taskId, measurementId, metric, value) => {
          patchTask(taskId, (t) => ({
            ...t,
            measurements: t.measurements.map((m) =>
              m.id === measurementId
                ? { ...m, values: { ...m.values, [metric]: value } }
                : m,
            ),
          }))
        },

        resetMeasurementRow: (taskId, measurementId) => {
          patchTask(taskId, (t) => ({
            ...t,
            measurements: t.measurements.map((m) =>
              m.id === measurementId ? { ...m, values: { ...m.aiValues } } : m,
            ),
          }))
        },

        toggleRowReviewed: (taskId, measurementId, reviewed) => {
          patchTask(taskId, (t) => ({
            ...t,
            measurements: t.measurements.map((m) =>
              m.id === measurementId ? { ...m, reviewed } : m,
            ),
          }))
        },

        completeTask: (taskId) => {
          stopTimer(taskId)
          patchTask(taskId, (t) => ({
            ...t,
            status: "completed",
            completedAt: Date.now(),
            measurements: t.measurements.map((m) => ({ ...m, reviewed: true })),
          }))
        },

        resumePipelines: () => {
          const pipelineStatuses: TaskStatus[] = [
            "uploading",
            "validating",
            "uploadingCloud",
            "processing",
            "measuring",
          ]
          for (const t of get().tasks) {
            if (pipelineStatuses.includes(t.status)) ensureTimer(t.id)
          }
          set({ hydrated: true })
        },

        seedIfEmpty: () => {
          if (get().tasks.length > 0) return
          const now = Date.now()

          // A completed task with reviewed measurements.
          const doneFiles = generateScannedFiles("folder").filter(
            (f) => f.status !== "invalid",
          )
          const doneStages = createInitialStages().map((s) => ({
            ...s,
            status: "done" as const,
            progress: 100,
            startedAt: now - 9_000_000,
            finishedAt: now - 8_800_000,
            detail: stageDetail(s.key),
          }))
          const doneMeasurements = generateMeasurements(doneFiles).map((m) => ({
            ...m,
            reviewed: true,
          }))
          const completed: Task = {
            id: uid("task"),
            name: "Head Lot W12A-04",
            source: "folder",
            createdAt: now - 9_200_000,
            status: "completed",
            completedAt: now - 8_400_000,
            files: doneFiles,
            stages: doneStages,
            measurements: doneMeasurements,
          }

          // A task awaiting user review.
          const reviewFiles = generateScannedFiles("folder").filter(
            (f) => f.status !== "invalid",
          )
          const reviewStages = createInitialStages().map((s) => ({
            ...s,
            status: "done" as const,
            progress: 100,
            startedAt: now - 600_000,
            finishedAt: now - 540_000,
            detail: stageDetail(s.key),
          }))
          const review: Task = {
            id: uid("task"),
            name: "Head Lot X11-17",
            source: "folder",
            createdAt: now - 720_000,
            status: "review",
            files: reviewFiles,
            stages: reviewStages,
            measurements: generateMeasurements(reviewFiles),
          }

          // A task mid-pipeline (timer resumes on init).
          const runningFiles = generateScannedFiles("files")
          const runningStages = createInitialStages()
          runningStages[0] = {
            ...runningStages[0],
            status: "done",
            progress: 100,
            finishedAt: now - 30_000,
            detail: stageDetail("uploadServer"),
          }
          runningStages[1] = {
            ...runningStages[1],
            status: "done",
            progress: 100,
            finishedAt: now - 20_000,
            detail: stageDetail("validate"),
          }
          runningStages[2] = { ...runningStages[2], status: "running", progress: 38, startedAt: now }
          const running: Task = {
            id: uid("task"),
            name: mockTaskName(),
            source: "files",
            createdAt: now - 120_000,
            status: "uploadingCloud",
            files: runningFiles,
            stages: runningStages,
            measurements: [],
          }

          set({ tasks: [running, review, completed] })
          ensureTimer(running.id)
        },
      }
    },
    {
      name: "metrohead.tasks.v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tasks: state.tasks }),
    },
  ),
)
