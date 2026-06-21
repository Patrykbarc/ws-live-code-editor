import { useMemo } from "react";
import {
  CONSOLE_LEVELS,
  PREVIEW_CONSOLE_MESSAGE,
  PREVIEW_CONSOLE_RESET,
} from "./preview-protocol";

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
    <iframe
      title="Preview"
      sandbox="allow-scripts"
      allow=""
      referrerPolicy="no-referrer"
      loading="lazy"
      srcDoc={srcDoc}
      className="size-full bg-white"
    />
  );
}
