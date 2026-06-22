"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp, Trash2, TriangleAlert } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  PREVIEW_CONSOLE_MESSAGE,
  PREVIEW_CONSOLE_RESET,
  type ConsoleLevel,
  type IncomingMessage
} from "../preview/protocol"

type ConsoleEntry = {
  id: number
  level: ConsoleLevel
  args: string[]
  timestamp: string
}

const MAX_ENTRIES = 500

const levelClass: Record<ConsoleLevel, string> = {
  log: "text-foreground",
  info: "text-sky-300",
  warn: "text-yellow-300",
  error: "text-red-400",
  debug: "text-muted-foreground"
}

function formatTimestamp(date: Date) {
  return date.toTimeString().slice(0, "00:00:00".length)
}

function isIncomingMessage(value: unknown): value is IncomingMessage {
  if (typeof value !== "object" || value === null) return false
  const type = (value as { type?: unknown }).type
  return type === PREVIEW_CONSOLE_MESSAGE || type === PREVIEW_CONSOLE_RESET
}

type ConsolePanelProps = {
  collapsed: boolean
  onToggle: () => void
}

export function ConsolePanel({ collapsed, onToggle }: ConsolePanelProps) {
  const [entries, setEntries] = useState<ConsoleEntry[]>([])

  const nextIdRef = useRef(0)

  useEffect(() => {
    function handler(event: MessageEvent) {
      if (!isIncomingMessage(event.data)) return

      if (event.data.type === PREVIEW_CONSOLE_RESET) {
        setEntries([])
        return
      }

      const { level, args } = event.data
      const entry: ConsoleEntry = {
        id: nextIdRef.current++,
        level,
        args,
        timestamp: formatTimestamp(new Date())
      }
      setEntries((prev) =>
        prev.length >= MAX_ENTRIES
          ? [...prev.slice(prev.length - MAX_ENTRIES + 1), entry]
          : [...prev, entry]
      )
    }

    window.addEventListener("message", handler)
    return () => window.removeEventListener("message", handler)
  }, [])

  return (
    <section className="flex h-full min-h-0 w-full flex-col bg-background">
      <header
        onClick={onToggle}
        className="flex h-10 shrink-0 cursor-pointer items-center justify-between border-b border-border px-3 hover:bg-muted/40"
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground">
          <span>CONSOLE</span>
          <Badge
            variant="secondary"
            className="h-4 min-w-4 rounded-full px-1.5 text-[10px] tabular-nums"
          >
            {entries.length}
          </Badge>
          {collapsed ? (
            <ChevronUp className="size-3.5" />
          ) : (
            <ChevronDown className="size-3.5" />
          )}
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            setEntries([])
          }}
          aria-label="Clear console"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Trash2 className="size-3.5" />
        </button>
      </header>
      {!collapsed && (
        <ul className="flex-1 overflow-auto font-mono text-xs">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-3 border-b border-border/40 px-3 py-1.5"
            >
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {entry.timestamp}
              </span>
              <span
                className={cn(
                  "shrink-0",
                  entry.level === "warn"
                    ? "text-yellow-300"
                    : entry.level === "error"
                      ? "text-red-400"
                      : "text-muted-foreground"
                )}
              >
                {entry.level === "warn" || entry.level === "error" ? (
                  <TriangleAlert className="size-3.5" />
                ) : (
                  ">"
                )}
              </span>
              <span
                className={cn(
                  "whitespace-pre-wrap break-words",
                  levelClass[entry.level]
                )}
              >
                {entry.args.join(" ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
