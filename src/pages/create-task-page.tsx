import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import {
  ArrowLeftIcon,
  CheckIcon,
  CloudUploadIcon,
  FileSpreadsheetIcon,
  ImageIcon,
  RocketIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FileDropzone } from "@/components/file-dropzone"
import { ValidationPanel } from "@/components/validation-panel"
import {
  generateScannedFiles,
  mockTaskName,
  reuploadFile,
} from "@/lib/mock"
import { useTasksStore } from "@/store/tasksStore"
import type { FileEntry } from "@/types"

const STEPS = ["Select Files", "Validation", "Confirm Upload"] as const

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2">
      {STEPS.map((label, i) => {
        const index = i + 1
        const done = index < step
        const active = index === step
        return (
          <li key={label} className="flex items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 transition-colors",
                active && "border-primary/50 bg-primary/10 text-primary",
                done && "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
                !active && !done && "border-border text-muted-foreground",
              )}
            >
              <span className="tabular grid size-5 place-items-center rounded-full bg-current/15 font-mono text-xs">
                {done ? <CheckIcon className="size-3.5" /> : index}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider">
                {label}
              </span>
            </div>
            {index < STEPS.length ? (
              <span
                className={cn(
                  "h-px w-6",
                  done ? "bg-emerald-500/40" : "bg-border",
                )}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

export function CreateTaskPage() {
  const navigate = useNavigate()
  const createTask = useTasksStore((s) => s.createTask)

  const [step, setStep] = useState(1)
  const [scanning, setScanning] = useState(false)
  const [source, setSource] = useState<"folder" | "files">("folder")
  const [files, setFiles] = useState<FileEntry[]>([])
  const [taskName, setTaskName] = useState("")

  const images = files.filter((f) => f.kind === "image" && f.status !== "invalid")
  const data = files.filter((f) => f.kind === "data" && f.status !== "invalid")
  const canConfirm = images.length > 0

  function handlePick(picked: "folder" | "files") {
    setSource(picked)
    setScanning(true)
    // Simulate the folder scan + content read.
    window.setTimeout(() => {
      const scanned = generateScannedFiles(picked)
      setFiles(scanned)
      setTaskName((prev) => prev || mockTaskName())
      setScanning(false)
      setStep(2)
    }, 900)
  }

  function handleRescan() {
    const scanned = generateScannedFiles(source)
    setFiles(scanned)
    toast.info("Folder re-scanned")
  }

  function handleConfirm() {
    const accepted = files.filter((f) => f.status !== "invalid" && f.kind !== "unknown")
    const id = createTask({
      name: taskName.trim() || mockTaskName(),
      source,
      files: accepted,
    })
    toast.success("Task created, uploading in the background", {
      description:
        "You can close the page or create other tasks — the upload won't be affected.",
    })
    navigate(`/tasks/${id}`)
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
            Back to Tasks
          </Link>
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Create Measurement Task
          </h1>
          <Stepper step={step} />
        </div>
      </div>

      {step === 1 ? (
        <FileDropzone scanning={scanning} onPick={handlePick} />
      ) : null}

      {step === 2 ? (
        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-2">
              <Label htmlFor="task-name" className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Task Name
              </Label>
              <Input
                id="task-name"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="e.g. Head Lot W12A-04"
                className="font-mono"
              />
            </CardContent>
          </Card>

          <ValidationPanel
            files={files}
            onDeleteFile={(id) =>
              setFiles((prev) => prev.filter((f) => f.id !== id))
            }
            onReuploadFile={(id) =>
              setFiles((prev) =>
                prev.map((f) => (f.id === id ? reuploadFile(f) : f)),
              )
            }
            onRescan={handleRescan}
          />

          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>
              <ArrowLeftIcon data-icon="inline-start" />
              Re-select
            </Button>
            <Button disabled={!canConfirm} onClick={() => setStep(3)}>
              Next · Confirm Upload
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-md border border-primary/30 bg-primary/10">
                  <CloudUploadIcon className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold">
                    {taskName.trim() || "Untitled task"}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    Confirming starts the background upload and measurement
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-4 py-3">
                  <ImageIcon className="size-5 text-primary" />
                  <div>
                    <div className="tabular font-display text-2xl font-semibold">
                      {images.length}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground">
                      SEM images
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-4 py-3">
                  <FileSpreadsheetIcon className="size-5 text-primary" />
                  <div>
                    <div className="tabular font-display text-2xl font-semibold">
                      {data.length}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground">
                      data files
                    </div>
                  </div>
                </div>
              </div>

              <p className="rounded-lg border border-border bg-secondary/40 px-4 py-3 font-mono text-xs leading-relaxed text-muted-foreground">
                Upload runs as a background async operation: server intake →
                validation → cloud archive → ingest → deep-learning measurement.
                You'll be notified to review and correct the data when it's done.
              </p>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep(2)}>
              <ArrowLeftIcon data-icon="inline-start" />
              Back
            </Button>
            <Button onClick={handleConfirm}>
              <RocketIcon data-icon="inline-start" />
              Confirm &amp; Start Upload
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
