import {
  CircleAlertIcon,
  FileSpreadsheetIcon,
  FileWarningIcon,
  ImageIcon,
  RefreshCwIcon,
  RotateCwIcon,
  Trash2Icon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatSize } from "@/lib/format"
import type { FileEntry, FileStatus } from "@/types"

const STATUS_BADGE: Record<FileStatus, { label: string; className: string }> = {
  valid: {
    label: "OK",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  },
  warning: {
    label: "Warning",
    className: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  },
  invalid: {
    label: "Invalid",
    className: "border-destructive/50 bg-destructive/10 text-destructive",
  },
}

function FileItem({
  file,
  onDelete,
  onReupload,
}: {
  file: FileEntry
  onDelete: (id: string) => void
  onReupload: (id: string) => void
}) {
  const Icon =
    file.kind === "image"
      ? ImageIcon
      : file.kind === "data"
        ? FileSpreadsheetIcon
        : FileWarningIcon
  const badge = STATUS_BADGE[file.status]

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/70 bg-card/50 px-3 py-2.5">
      <div
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-md border",
          file.kind === "unknown"
            ? "border-border bg-secondary text-muted-foreground"
            : "border-primary/20 bg-primary/10 text-primary",
        )}
      >
        <Icon className="size-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-mono text-sm">{file.name}</span>
          <Badge
            variant="outline"
            className={cn("shrink-0 text-[10px] uppercase", badge.className)}
          >
            {badge.label}
          </Badge>
        </div>
        <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span className="tabular">{formatSize(file.sizeKb)}</span>
          {file.message ? (
            <>
              <span className="text-border">·</span>
              <span className="truncate">{file.message}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {file.kind !== "unknown" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="size-8 text-muted-foreground hover:text-foreground"
                onClick={() => onReupload(file.id)}
              >
                <RotateCwIcon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Re-upload this file</TooltipContent>
          </Tooltip>
        ) : null}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="size-8 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(file.id)}
            >
              <Trash2Icon className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Remove</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

function Group({
  title,
  count,
  tone,
  children,
}: {
  title: string
  count: number
  tone: "primary" | "muted"
  children: React.ReactNode
}) {
  if (count === 0) return null
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h4
          className={cn(
            "font-mono text-xs uppercase tracking-wider",
            tone === "primary" ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {title}
        </h4>
        <span className="tabular font-mono text-xs text-muted-foreground">
          ({count})
        </span>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  )
}

export function ValidationPanel({
  files,
  onDeleteFile,
  onReuploadFile,
  onRescan,
}: {
  files: FileEntry[]
  onDeleteFile: (id: string) => void
  onReuploadFile: (id: string) => void
  onRescan: () => void
}) {
  const images = files.filter((f) => f.kind === "image" && f.status !== "invalid")
  const data = files.filter((f) => f.kind === "data" && f.status !== "invalid")
  const rejected = files.filter(
    (f) => f.status === "invalid" || f.kind === "unknown",
  )
  const uploadable = images.length + data.length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/60 px-4 py-3">
        <div className="flex items-center gap-4 font-mono text-sm">
          <span className="flex items-center gap-1.5">
            <ImageIcon className="size-4 text-primary" />
            <span className="tabular">{images.length}</span> images
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span className="flex items-center gap-1.5">
            <FileSpreadsheetIcon className="size-4 text-primary" />
            <span className="tabular">{data.length}</span> data
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <CircleAlertIcon className="size-4" />
            <span className="tabular">{rejected.length}</span> ignored
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={onRescan}>
          <RefreshCwIcon data-icon="inline-start" />
          Re-scan Folder
        </Button>
      </div>

      <div className="flex flex-col gap-5">
        <Group title="Uploadable · SEM Images" count={images.length} tone="primary">
          {images.map((f) => (
            <FileItem
              key={f.id}
              file={f}
              onDelete={onDeleteFile}
              onReupload={onReuploadFile}
            />
          ))}
        </Group>

        <Group title="Uploadable · Measurement Data" count={data.length} tone="primary">
          {data.map((f) => (
            <FileItem
              key={f.id}
              file={f}
              onDelete={onDeleteFile}
              onReupload={onReuploadFile}
            />
          ))}
        </Group>

        <Group title="Irrelevant / Invalid Files" count={rejected.length} tone="muted">
          {rejected.map((f) => (
            <FileItem
              key={f.id}
              file={f}
              onDelete={onDeleteFile}
              onReupload={onReuploadFile}
            />
          ))}
        </Group>
      </div>

      {uploadable === 0 ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 font-mono text-sm text-destructive">
          No valid files to upload. Please re-select.
        </p>
      ) : null}
    </div>
  )
}
