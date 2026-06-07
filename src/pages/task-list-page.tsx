import { useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowRightIcon,
  FileImageIcon,
  FolderUpIcon,
  GaugeIcon,
  PlusIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { StatusBadge } from "@/components/status-badge"
import { useTasksStore } from "@/store/tasksStore"
import { isPipelineActive, overallProgress, reviewedCount } from "@/lib/status"
import { formatRelativeTime } from "@/lib/format"
import { STAGE_TEMPLATE } from "@/lib/mock"
import type { Task } from "@/types"

function currentStageLabel(task: Task): string | null {
  const running = task.stages.find((s) => s.status === "running")
  if (!running) return null
  return STAGE_TEMPLATE.find((s) => s.key === running.key)?.label ?? null
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent: string
}) {
  return (
    <Card className="border-border/70 bg-card/60">
      <CardContent className="flex flex-col gap-1 py-1">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className={`tabular font-display text-3xl font-semibold ${accent}`}>
          {value}
        </span>
      </CardContent>
    </Card>
  )
}

function TaskRow({ task }: { task: Task }) {
  const navigate = useNavigate()
  const progress = overallProgress(task)
  const imageCount = task.files.filter((f) => f.kind === "image").length
  const stageLabel = currentStageLabel(task)
  const reviewed = reviewedCount(task)

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/tasks/${task.id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate(`/tasks/${task.id}`)
      }}
      className="group cursor-pointer border-border/70 transition-colors hover:border-primary/50 hover:bg-card"
    >
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h3 className="truncate font-display text-lg font-semibold">
                {task.name}
              </h3>
              <StatusBadge status={task.status} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                {task.source === "folder" ? (
                  <FolderUpIcon className="size-3.5" />
                ) : (
                  <FileImageIcon className="size-3.5" />
                )}
                {imageCount} images
              </span>
              <span>{task.files.length} files</span>
              <span>{formatRelativeTime(task.createdAt)}</span>
            </div>
          </div>
          <ArrowRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-muted-foreground">
              {task.status === "completed"
                ? "Measurement confirmed"
                : task.status === "review"
                  ? `Review · confirmed ${reviewed}/${task.measurements.length}`
                  : (stageLabel ?? "Queued")}
            </span>
            <span className="tabular text-foreground">{progress}%</span>
          </div>
          <Progress
            value={progress}
            className={
              isPipelineActive(task.status) ? "[&>*]:animate-pulse" : undefined
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function TaskListPage() {
  const tasks = useTasksStore((s) => s.tasks)

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      active: tasks.filter((t) => isPipelineActive(t.status)).length,
      review: tasks.filter((t) => t.status === "review").length,
      completed: tasks.filter((t) => t.status === "completed").length,
    }
  }, [tasks])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Tasks
          </h1>
          <p className="mt-1 flex items-center gap-2 font-mono text-sm text-muted-foreground">
            <GaugeIcon className="size-4" />
            Batch SEM measurement and data correction for magnetic heads
          </p>
        </div>
        <Button asChild>
          <Link to="/tasks/new">
            <PlusIcon data-icon="inline-start" />
            New Task
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total" value={stats.total} accent="text-foreground" />
        <StatCard label="Running" value={stats.active} accent="text-primary" />
        <StatCard label="Review" value={stats.review} accent="text-amber-400" />
        <StatCard
          label="Completed"
          value={stats.completed}
          accent="text-emerald-400"
        />
      </div>

      {tasks.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="grid size-14 place-items-center rounded-full border border-border bg-secondary">
              <FolderUpIcon className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">No tasks yet</p>
              <p className="mt-1 font-mono text-sm text-muted-foreground">
                Upload SEM images and Excel data to start your first measurement
              </p>
            </div>
            <Button asChild>
              <Link to="/tasks/new">
                <PlusIcon data-icon="inline-start" />
                New Task
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  )
}
