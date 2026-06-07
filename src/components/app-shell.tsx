import { useEffect, useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { CrosshairIcon, LayersIcon, PlusIcon, RadarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useTasksStore } from "@/store/tasksStore"
import { isPipelineActive } from "@/lib/status"

const NAV = [
  { to: "/", label: "Tasks", icon: LayersIcon, end: true },
  { to: "/tasks/new", label: "New Task", icon: PlusIcon, end: false },
]

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

export function AppShell() {
  const navigate = useNavigate()
  const clock = useClock()
  const activeCount = useTasksStore(
    (s) => s.tasks.filter((t) => isPipelineActive(t.status)).length,
  )
  const reviewCount = useTasksStore(
    (s) => s.tasks.filter((t) => t.status === "review").length,
  )

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
        <div className="flex items-center gap-3 border-b border-border px-5 py-5">
          <div className="relative grid size-10 place-items-center rounded-md border border-primary/40 bg-primary/10">
            <CrosshairIcon className="size-5 text-primary" />
            <span className="absolute inset-0 rounded-md ring-1 ring-inset ring-primary/20" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-semibold tracking-wide">
              METRO<span className="text-primary">//</span>HEAD
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              SEM Metrology
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-4">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-all",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <item.icon className="size-4" />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-border px-5 py-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Running</span>
            <span className="tabular font-mono text-primary">{activeCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Awaiting review</span>
            <span className="tabular font-mono text-chart-3">{reviewCount}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 rounded-md border border-border bg-card/60 px-3 py-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              system online
            </span>
            <span className="tabular ml-auto font-mono text-[11px] text-muted-foreground">
              {clock.toLocaleTimeString("en-US", { hour12: false })}
            </span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 md:hidden">
            <CrosshairIcon className="size-5 text-primary" />
            <span className="font-display font-semibold">METRO//HEAD</span>
          </div>
          <div className="hidden items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground md:flex">
            <RadarIcon className="size-3.5" />
            measurement control console
          </div>
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => navigate("/tasks/new")}
          >
            <PlusIcon data-icon="inline-start" />
            New Task
          </Button>
        </header>

        <main className="console-grid flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
