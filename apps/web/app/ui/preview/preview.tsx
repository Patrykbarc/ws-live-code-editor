"use client";

import { useMemo, useState } from "react";
import { LockKeyhole, RotateCw } from "lucide-react";
import {
  CONSOLE_LEVELS,
  PREVIEW_CONSOLE_MESSAGE,
  PREVIEW_CONSOLE_RESET,
} from "./protocol";

type PreviewProps = {
  html: string;
  css: string;
  js: string;
};

const consoleBridgeScript = `{
  const TYPE = ${JSON.stringify(PREVIEW_CONSOLE_MESSAGE)};
  const RESET = ${JSON.stringify(PREVIEW_CONSOLE_RESET)};
  const LEVELS = ${JSON.stringify(CONSOLE_LEVELS)};

  const serialize = (arg) => {
    if (arg instanceof Error) return arg.stack ?? arg.message;
    if (arg === null || typeof arg !== "object") return String(arg);
    const seen = new WeakSet();
    try {
      return JSON.stringify(arg, (_k, v) => {
        if (v && typeof v === "object") {
          if (seen.has(v)) return "[Circular]";
          seen.add(v);
        }
        return v;
      }, 2);
    } catch {
      return String(arg);
    }
  };

  const send = (level, args) =>
    parent.postMessage({ type: TYPE, level, args: [...args].map(serialize) }, "*");

  parent.postMessage({ type: RESET }, "*");

  for (const level of LEVELS) {
    const original = console[level].bind(console);
    console[level] = (...args) => {
      send(level, args);
      original(...args);
    };
  }

  const report = (err, prefix = "") => {
    const message = err?.stack ?? err?.message ?? String(err);
    send("error", [prefix + message]);
  };

  addEventListener("error", (e) => report(e.error ?? e.message));
  addEventListener("unhandledrejection", (e) =>
    report(e.reason, "Unhandled promise rejection: "),
  );
}`;

export function Preview({ html, css, js }: PreviewProps) {
  const [reloadKey, setReloadKey] = useState(0);

  const srcDoc = useMemo(
    () => `<!doctype html>
<html>
  <head>
    <script>${consoleBridgeScript}</script>
    <style>${css}</style>
  </head>
  <body>
    ${html}
    <script>${js}</script>
  </body>
</html>`,
    [html, css, js],
  );

  return (
    <div className="flex min-h-0 h-dvh flex-col">
      <div className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-background px-3">
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-red-500" />
          <span className="size-3 rounded-full bg-yellow-500" />
          <span className="size-3 rounded-full bg-emerald-500" />
        </div>
        <div className="flex h-7 flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 text-xs text-muted-foreground">
          <LockKeyhole className="size-3" />
          <span className="font-mono">localhost:3000/preview</span>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          aria-label="Reload preview"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RotateCw className="size-3.5" />
        </button>
      </div>
      <iframe
        key={reloadKey}
        title="Preview"
        sandbox="allow-scripts"
        allow=""
        referrerPolicy="no-referrer"
        loading="lazy"
        srcDoc={srcDoc}
        className="min-h-0 flex-1 bg-white"
      />
    </div>
  );
}


