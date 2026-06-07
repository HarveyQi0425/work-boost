import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { STATUS_META, type StatusTone } from "@/lib/status"
import type { TaskStatus } from "@/types"

const TONE_CLASS: Record<StatusTone, string> = {
  active:
    "border-primary/40 bg-primary/10 text-primary",
  review:
    "border-amber-500/40 bg-amber-500/10 text-amber-400",
  done: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  error: "border-destructive/50 bg-destructive/10 text-destructive",
}

export function StatusBadge({
  status,
  className,
}: {
  status: TaskStatus
  className?: string
}) {
  const meta = STATUS_META[status]
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 font-mono text-[11px] uppercase tracking-wider",
        TONE_CLASS[meta.tone],
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full bg-current",
          meta.tone === "active" && "animate-pulse",
        )}
      />
      {meta.label}
    </Badge>
  )
}
