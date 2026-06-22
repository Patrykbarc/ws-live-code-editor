"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useDebounce } from "./hooks/use-debounce";
import { AppHeader } from "./ui/header/app-header";
import { ConsolePanel } from "./ui/console/console-panel";
import { Preview } from "./ui/preview/preview";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

const CodeEditor = dynamic(
  () => import("./ui/editor/code-editor").then((mod) => mod.CodeEditor),
  { ssr: false },
);

const initialHtml = `<!-- Entry point -->
<div class="app">
  <h1>Hello, LiveCode</h1>
  <button id="go">Run</button>
</div>`;

const initialCss = `.app {
  display: grid;
  place-items: center;
  min-height: 100vh;
}
h1 { color: #10b981; }`;

const initialJs = `const btn = document.getElementById("go");
btn.addEventListener("click", () => {
  console.log("Rendered \\u2728");
});
// Live reload enabled`;

export default function Home() {
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);

  const debouncedHtml = useDebounce(html);
  const debouncedCss = useDebounce(css);
  const debouncedJs = useDebounce(js);

  return (
    <main className="flex h-dvh flex-col bg-background text-foreground">
      <AppHeader />
      <ResizablePanelGroup className="grid min-h-0 flex-1 grid-cols-[1fr_1fr_1fr_3fr]">
        <ResizablePanel>
          <CodeEditor
            language="html"
            filename="index.html"
            initialValue={initialHtml}
            onChange={setHtml}
          />
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel>
          <CodeEditor
            language="css"
            filename="styles.css"
            initialValue={initialCss}
            onChange={setCss}
          />
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel>
          <CodeEditor
            language="javascript"
            filename="script.js"
            initialValue={initialJs}
            onChange={setJs}
          />
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel>
          <Preview html={debouncedHtml} css={debouncedCss} js={debouncedJs} />
        </ResizablePanel>
      </ResizablePanelGroup>
      <ConsolePanel />
    </main>
  );
}
