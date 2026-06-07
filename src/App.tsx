import { useEffect } from "react"
import { Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/app-shell"
import { TaskListPage } from "@/pages/task-list-page"
import { CreateTaskPage } from "@/pages/create-task-page"
import { TaskDetailPage } from "@/pages/task-detail-page"
import { NotFoundPage } from "@/pages/not-found-page"
import { useTasksStore } from "@/store/tasksStore"

export default function App() {
  const seedIfEmpty = useTasksStore((s) => s.seedIfEmpty)
  const resumePipelines = useTasksStore((s) => s.resumePipelines)

  useEffect(() => {
    seedIfEmpty()
    resumePipelines()
  }, [seedIfEmpty, resumePipelines])

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<TaskListPage />} />
        <Route path="/tasks/new" element={<CreateTaskPage />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
