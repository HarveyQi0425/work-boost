import { useState } from "react"
import { CheckIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { METRICS, isWithinSpec } from "@/lib/mock"
import type { Measurement, MetricKey } from "@/types"

function EditableCell({
  value,
  inSpec,
  edited,
  editable,
  onCommit,
}: {
  value: number
  inSpec: boolean
  edited: boolean
  editable: boolean
  onCommit: (v: number) => void
}) {
  const [draft, setDraft] = useState("")
  const [focused, setFocused] = useState(false)

  if (!editable) {
    return (
      <span
        className={cn(
          "tabular font-mono text-sm",
          !inSpec && "text-destructive",
        )}
      >
        {value.toFixed(1)}
      </span>
    )
  }

  return (
    <input
      inputMode="decimal"
      value={focused ? draft : String(value)}
      onFocus={() => {
        setDraft(String(value))
        setFocused(true)
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        setFocused(false)
        const parsed = Number.parseFloat(draft)
        if (Number.isFinite(parsed)) onCommit(Math.round(parsed * 10) / 10)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur()
      }}
      className={cn(
        "tabular w-16 rounded-md border bg-transparent px-2 py-1 text-right font-mono text-sm outline-none transition-colors",
        "border-transparent hover:border-border focus:border-primary focus:bg-card",
        !inSpec && "text-destructive",
        edited && "border-primary/40 bg-primary/5",
      )}
    />
  )
}

export function MeasurementTable({
  measurements,
  editable,
  onChange,
  onReset,
  onToggleReviewed,
}: {
  measurements: Measurement[]
  editable: boolean
  onChange: (id: string, metric: MetricKey, value: number) => void
  onReset: (id: string) => void
  onToggleReviewed: (id: string, reviewed: boolean) => void
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/40 hover:bg-secondary/40">
            <TableHead className="min-w-44">Image</TableHead>
            {METRICS.map((m) => (
              <TableHead key={m.key} className="text-right">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-help font-mono text-xs">
                      {m.short}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {m.label} · spec {m.min}-{m.max} {m.unit}
                  </TooltipContent>
                </Tooltip>
              </TableHead>
            ))}
            <TableHead className="text-right">Confidence</TableHead>
            <TableHead className="text-center">Status</TableHead>
            {editable ? <TableHead className="text-right">Actions</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {measurements.map((row) => {
            const dirty = METRICS.some(
              (m) => row.values[m.key] !== row.aiValues[m.key],
            )
            return (
              <TableRow
                key={row.id}
                className={cn(row.flagged && !row.reviewed && "bg-amber-500/5")}
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    {row.flagged && !row.reviewed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <TriangleAlertIcon className="size-3.5 shrink-0 text-amber-400" />
                        </TooltipTrigger>
                        <TooltipContent>Low confidence, manual review recommended</TooltipContent>
                      </Tooltip>
                    ) : null}
                    <span className="truncate font-mono text-sm">
                      {row.imageName}
                    </span>
                  </div>
                </TableCell>

                {METRICS.map((m) => (
                  <TableCell key={m.key} className="text-right">
                    <EditableCell
                      value={row.values[m.key]}
                      inSpec={isWithinSpec(m.key, row.values[m.key])}
                      edited={row.values[m.key] !== row.aiValues[m.key]}
                      editable={editable}
                      onCommit={(v) => onChange(row.id, m.key, v)}
                    />
                  </TableCell>
                ))}

                <TableCell className="text-right">
                  <span
                    className={cn(
                      "tabular font-mono text-sm",
                      row.confidence < 0.8
                        ? "text-amber-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {(row.confidence * 100).toFixed(0)}%
                  </span>
                </TableCell>

                <TableCell className="text-center">
                  {row.reviewed ? (
                    <Badge
                      variant="outline"
                      className="border-emerald-500/40 bg-emerald-500/10 text-[10px] uppercase text-emerald-400"
                    >
                      Confirmed
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-[10px] uppercase text-muted-foreground"
                    >
                      Pending
                    </Badge>
                  )}
                </TableCell>

                {editable ? (
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {dirty ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8 text-muted-foreground"
                              onClick={() => onReset(row.id)}
                            >
                              <RotateCcwIcon className="size-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Reset to model prediction</TooltipContent>
                        </Tooltip>
                      ) : null}
                      <Button
                        size="sm"
                        variant={row.reviewed ? "secondary" : "outline"}
                        className="h-8"
                        onClick={() => onToggleReviewed(row.id, !row.reviewed)}
                      >
                        <CheckIcon data-icon="inline-start" />
                        {row.reviewed ? "Undo" : "Confirm"}
                      </Button>
                    </div>
                  </TableCell>
                ) : null}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
