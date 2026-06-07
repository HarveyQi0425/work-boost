import {
  CheckIcon,
  CircleDashedIcon,
  LoaderIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { formatDateTime } from "@/lib/format"
import { MEASURE_SCRIPT_VERSION } from "@/lib/mock"
import type { Stage, Task } from "@/types"

function StageIcon({ status }: { status: Stage["status"] }) {
  if (status === "done")
    return (
      <span className="grid size-7 place-items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
        <CheckIcon className="size-4" />
      </span>
    )
  if (status === "running")
    return (
      <span className="grid size-7 place-items-center rounded-full border border-primary/50 bg-primary/10 text-primary">
        <LoaderIcon className="size-4 animate-spin" />
      </span>
    )
  if (status === "error")
    return (
      <span className="grid size-7 place-items-center rounded-full border border-destructive/50 bg-destructive/10 text-destructive">
        <XIcon className="size-4" />
      </span>
    )
  return (
    <span className="grid size-7 place-items-center rounded-full border border-border bg-secondary text-muted-foreground">
      <CircleDashedIcon className="size-4" />
    </span>
  )
}

function ReviewIcon({ active, done }: { active: boolean; done: boolean }) {
  return (
    <span
      className={cn(
        "grid size-7 place-items-center rounded-full border",
        done
          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
          : active
            ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
            : "border-border bg-secondary text-muted-foreground",
      )}
    >
      {done ? <CheckIcon className="size-4" /> : <CircleDashedIcon className="size-4" />}
    </span>
  )
}

export function StageTimeline({ task }: { task: Task }) {
  const reviewActive = task.status === "review"
  const completed = task.status === "completed"

  return (
    <ol className="flex flex-col">
      {task.stages.map((stage, i) => {
        const last = i === task.stages.length - 1
        return (
          <li key={stage.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <StageIcon status={stage.status} />
              <span
                className={cn(
                  "w-px flex-1",
                  stage.status === "done" ? "bg-emerald-500/30" : "bg-border",
                  last && "hidden",
                )}
              />
            </div>

            <div className={cn("flex-1 pb-6", last && "pb-0")}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-medium",
                      stage.status === "pending" && "text-muted-foreground",
                    )}
                  >
                    {stage.label}
                  </span>
                  {stage.key === "measuring" ? (
                    <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                      script {MEASURE_SCRIPT_VERSION}
                    </span>
                  ) : null}
                </span>
                {stage.finishedAt ? (
                  <span className="tabular font-mono text-xs text-muted-foreground">
                    {formatDateTime(stage.finishedAt)}
                  </span>
                ) : null}
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {stage.detail ?? stage.description}
              </p>
              {stage.status === "running" ? (
                <div className="mt-2 flex items-center gap-3">
                  <Progress value={stage.progress} className="h-1.5" />
                  <span className="tabular font-mono text-xs text-primary">
                    {Math.round(stage.progress)}%
                  </span>
                </div>
              ) : null}
            </div>
          </li>
        )
      })}

      <li className="flex gap-4">
        <div className="flex flex-col items-center">
          <ReviewIcon active={reviewActive} done={completed} />
        </div>
        <div className="flex-1">
          <span
            className={cn(
              "font-medium",
              !reviewActive && !completed && "text-muted-foreground",
            )}
          >
            Review &amp; Complete
          </span>
          <p className="font-mono text-xs text-muted-foreground">
            {completed
              ? "Measurement data confirmed, task completed"
              : reviewActive
                ? "Measurement done, awaiting manual review and correction"
                : "Waiting for measurement to finish"}
          </p>
        </div>
      </li>
    </ol>
  )
}
