import { CodeXml, Rocket, Share2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader() {
  return (
    <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-emerald-500 text-emerald-950">
            <CodeXml className="size-4" />
          </span>
          <span className="font-heading text-base font-semibold tracking-tight">
            LiveCode
          </span>
        </div>

        <Badge
          variant="outline"
          className="h-8 gap-2 rounded-md border-border bg-card px-3 text-muted-foreground"
        >
          <Users className="size-3.5" />
          <span>Room:</span>
          <span className="font-mono text-foreground">local-dev</span>
          <span className="ml-1 flex items-center gap-1.5 text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Sharing Active
          </span>
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button variant="outline" size="default" className="rounded-md">
          <Share2 />
          Share Session
        </Button>
        <Button
          size="default"
          className="rounded-md bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
        >
          <Rocket />
          Deploy
        </Button>
      </div>
    </header>
  );
}
