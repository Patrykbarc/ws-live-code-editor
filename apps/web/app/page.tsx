"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useDebounce } from "./hooks/use-debounce";
import { ConsolePanel } from "./ui/console-panel";
import { Preview } from "./ui/preview";

const CodeEditor = dynamic(
  () => import("./ui/code-editor").then((mod) => mod.CodeEditor),
  { ssr: false },
);

const initialHtml = "<h1>Your live preview will render here…!</h1>";
const initialCss = "h1 { color: tomato; }";
const initialJs = "console.log('hello world')";

export default function Home() {
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);

  const debouncedHtml = useDebounce(html);
  const debouncedCss = useDebounce(css);
  const debouncedJs = useDebounce(js);

  return (
    <main className="flex h-dvh flex-col">
      <div className="flex min-h-0 flex-1">
        <CodeEditor
          language="html"
          initialValue={initialHtml}
          onChange={setHtml}
        />
        <CodeEditor
          language="css"
          initialValue={initialCss}
          onChange={setCss}
        />
        <CodeEditor
          language="javascript"
          initialValue={initialJs}
          onChange={setJs}
        />
        <Preview html={debouncedHtml} css={debouncedCss} js={debouncedJs} />
      </div>
      <ConsolePanel />
    </main>
  );
}
