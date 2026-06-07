import { useState } from "react"
import { FolderUpIcon, ImageUpIcon, Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function FileDropzone({
  scanning,
  onPick,
}: {
  scanning: boolean
  onPick: (source: "folder" | "files") => void
}) {
  const [dragging, setDragging] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        if (!scanning) onPick("folder")
      }}
      className={cn(
        "relative flex flex-col items-center justify-center gap-5 rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors",
        dragging
          ? "border-primary bg-primary/5"
          : "border-border bg-card/40 hover:border-primary/40",
      )}
    >
      <div className="pointer-events-none absolute inset-0 rounded-xl [background:radial-gradient(circle_at_center,color-mix(in_oklch,var(--primary)_8%,transparent),transparent_60%)]" />

      <div className="relative grid size-16 place-items-center rounded-full border border-primary/30 bg-primary/10">
        {scanning ? (
          <Loader2Icon className="size-7 animate-spin text-primary" />
        ) : (
          <FolderUpIcon className="size-7 text-primary" />
        )}
      </div>

      <div className="relative">
        <p className="font-display text-lg font-semibold">
          {scanning ? "正在扫描文件夹…" : "拖拽文件夹到此处，或选择上传方式"}
        </p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          支持 SEM 图片（.tif / .png）与测量数据（.xlsx / .csv），无关文件将被自动识别
        </p>
      </div>

      <div className="relative flex flex-wrap items-center justify-center gap-3">
        <Button disabled={scanning} onClick={() => onPick("folder")}>
          <FolderUpIcon data-icon="inline-start" />
          选择文件夹
        </Button>
        <Button
          variant="outline"
          disabled={scanning}
          onClick={() => onPick("files")}
        >
          <ImageUpIcon data-icon="inline-start" />
          逐个上传文件
        </Button>
      </div>
    </div>
  )
}
