"use client";

import { useEffect, useRef, useState } from "react";
import {
  PREVIEW_CONSOLE_MESSAGE,
  PREVIEW_CONSOLE_RESET,
  type ConsoleLevel,
  type IncomingMessage,
} from "./preview-protocol";

type ConsoleEntry = {
  id: number;
  level: ConsoleLevel;
  args: string[];
};

const MAX_ENTRIES = 500;

const levelClass: Record<ConsoleLevel, string> = {
  log: "text-gray-200",
  info: "text-blue-300",
  warn: "text-yellow-300",
  error: "text-red-400",
  debug: "text-gray-400",
};

function isIncomingMessage(value: unknown): value is IncomingMessage {
  if (typeof value !== "object" || value === null) return false;
  const type = (value as { type?: unknown }).type;
  return type === PREVIEW_CONSOLE_MESSAGE || type === PREVIEW_CONSOLE_RESET;
}

export function ConsolePanel() {
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    function handler(event: MessageEvent) {
      if (!isIncomingMessage(event.data)) return;

      if (event.data.type === PREVIEW_CONSOLE_RESET) {
        setEntries([]);
        return;
      }

      const { level, args } = event.data;
      const entry: ConsoleEntry = { id: nextIdRef.current++, level, args };
      setEntries((prev) =>
        prev.length >= MAX_ENTRIES
          ? [...prev.slice(prev.length - MAX_ENTRIES + 1), entry]
          : [...prev, entry],
      );
    }

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  return (
    <div className="flex h-48 flex-col border-t border-gray-700 bg-gray-900 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-gray-700 px-2 py-1">
        <span className="text-gray-400">Console</span>
        <button
          type="button"
          onClick={() => setEntries([])}
          className="text-gray-400 hover:text-gray-200"
        >
          Clear
        </button>
      </div>
      <ul className="flex-1 overflow-auto">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className={`whitespace-pre-wrap border-b border-gray-800 px-2 py-1 ${levelClass[entry.level]}`}
          >
            {entry.args.join(" ")}
          </li>
        ))}
      </ul>
    </div>
  );
}
