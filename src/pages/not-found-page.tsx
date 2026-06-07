import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <div className="font-display text-6xl font-bold text-primary">404</div>
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
        signal lost — page not found
      </p>
      <Button asChild variant="outline">
        <Link to="/">Back to Tasks</Link>
      </Button>
    </div>
  )
}
