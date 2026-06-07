import { useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  FileSpreadsheetIcon,
  FlagTriangleRightIcon,
  ImageIcon,
  MoreVerticalIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/status-badge"
import { StageTimeline } from "@/components/stage-timeline"
import { MeasurementTable } from "@/components/measurement-table"
import { useTasksStore } from "@/store/tasksStore"
import { overallProgress } from "@/lib/status"
import { formatDateTime } from "@/lib/format"
import { METRICS, isWithinSpec } from "@/lib/mock"
import { NotFoundPage } from "@/pages/not-found-page"

export function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const task = useTasksStore((s) => s.tasks.find((t) => t.id === id))
  const updateMeasurement = useTasksStore((s) => s.updateMeasurement)
  const resetMeasurementRow = useTasksStore((s) => s.resetMeasurementRow)
  const toggleRowReviewed = useTasksStore((s) => s.toggleRowReviewed)
  const completeTask = useTasksStore((s) => s.completeTask)
  const deleteTask = useTasksStore((s) => s.deleteTask)

  const [confirmOpen, setConfirmOpen] = useState(false)

  const summary = useMemo(() => {
    if (!task) return { unreviewed: 0, outOfSpec: 0 }
    let outOfSpec = 0
    for (const row of task.measurements) {
      for (const m of METRICS) {
        if (!isWithinSpec(m.key, row.values[m.key])) outOfSpec += 1
      }
    }
    return {
      unreviewed: task.measurements.filter((m) => !m.reviewed).length,
      outOfSpec,
    }
  }, [task])

  if (!task) return <NotFoundPage />

  const progress = overallProgress(task)
  const imageCount = task.files.filter((f) => f.kind === "image").length
  const dataCount = task.files.filter((f) => f.kind === "data").length
  const isReview = task.status === "review"
  const isCompleted = task.status === "completed"
  const showMeasurements = isReview || isCompleted

  function handleComplete() {
    if (!task) return
    completeTask(task.id)
    setConfirmOpen(false)
    toast.success("任务已完成", { description: "测量数据已确认并归档。" })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit text-muted-foreground"
        >
          <Link to="/">
            <ArrowLeftIcon data-icon="inline-start" />
            返回总览
          </Link>
        </Button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-bold tracking-tight">
                {task.name}
              </h1>
              <StatusBadge status={task.status} />
            </div>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              创建于 {formatDateTime(task.createdAt)} ·{" "}
              {task.source === "folder" ? "文件夹上传" : "逐个上传"}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVerticalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    deleteTask(task.id)
                    toast.success("任务已删除")
                    navigate("/")
                  }}
                >
                  <Trash2Icon data-icon="inline-start" />
                  删除任务
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Card className="border-border/70 bg-card/60">
          <CardContent className="flex flex-col gap-2 py-1">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-muted-foreground">整体进度</span>
              <span className="tabular text-foreground">{progress}%</span>
            </div>
            <Progress value={progress} />
          </CardContent>
        </Card>
      </div>

      {isReview ? (
        <Alert className="border-amber-500/40 bg-amber-500/5">
          <FlagTriangleRightIcon className="text-amber-400" />
          <AlertTitle className="text-amber-300">测量完成，等待修正</AlertTitle>
          <AlertDescription>
            模型已生成测量数据。请复核（尤其标记为低置信度的行），修正后确认并完成任务。
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="font-display">处理流水线</CardTitle>
          </CardHeader>
          <CardContent>
            <StageTimeline task={task} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">文件清单</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card/50 px-3 py-2.5">
                <ImageIcon className="size-4 text-primary" />
                <div>
                  <div className="tabular font-display text-xl font-semibold">
                    {imageCount}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    图片
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card/50 px-3 py-2.5">
                <FileSpreadsheetIcon className="size-4 text-primary" />
                <div>
                  <div className="tabular font-display text-xl font-semibold">
                    {dataCount}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    数据
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <ScrollArea className="h-48">
              <div className="flex flex-col gap-1.5 pr-3">
                {task.files.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 font-mono text-xs"
                  >
                    <span className="truncate text-muted-foreground">
                      {f.name}
                    </span>
                    <span className="tabular shrink-0 text-muted-foreground/70">
                      {f.sizeKb} KB
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {showMeasurements ? (
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="font-display">测量数据</CardTitle>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {task.measurements.length} 条记录 · {summary.unreviewed} 条待复核 ·{" "}
                <span className={summary.outOfSpec > 0 ? "text-destructive" : ""}>
                  {summary.outOfSpec} 项超规格
                </span>
              </p>
            </div>
            {isReview ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.success("已保存修正", {
                      description: "测量数据已实时保存到本地。",
                    })
                  }
                >
                  <SaveIcon data-icon="inline-start" />
                  保存修正
                </Button>
                <Button onClick={() => setConfirmOpen(true)}>
                  <ClipboardCheckIcon data-icon="inline-start" />
                  完成任务
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                <CheckCircle2Icon className="size-4" />
                已确认完成
              </div>
            )}
          </CardHeader>
          <CardContent>
            <MeasurementTable
              measurements={task.measurements}
              editable={isReview}
              onChange={(mid, metric, value) =>
                updateMeasurement(task.id, mid, metric, value)
              }
              onReset={(mid) => resetMeasurementRow(task.id, mid)}
              onToggleReviewed={(mid, reviewed) =>
                toggleRowReviewed(task.id, mid, reviewed)
              }
            />
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>完成任务</DialogTitle>
            <DialogDescription>
              {summary.unreviewed > 0
                ? `仍有 ${summary.unreviewed} 条记录未确认复核。确认后将一并标记为已确认并完成任务。`
                : "所有记录已复核。确认完成该测量任务？"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={handleComplete}>
              <CheckCircle2Icon data-icon="inline-start" />
              确认完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
