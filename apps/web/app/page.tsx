"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import type { PanelImperativeHandle } from "react-resizable-panels"
import { useDebounce } from "./hooks/use-debounce"
import { AppHeader } from "./ui/header/app-header"
import { ConsolePanel } from "./ui/console/console-panel"
import { Preview } from "./ui/preview/preview"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@/components/ui/resizable"

const CodeEditor = dynamic(
  () => import("./ui/editor/code-editor").then((mod) => mod.CodeEditor),
  {
    ssr: false
  }
)

const initialHtml = `<!-- Entry point -->
<div class="app">
  <h1>Hello, LiveCode</h1>
  <button id="go">Run</button>
</div>`

const initialCss = `.app {
  display: grid;
  place-items: center;
}
h1 { color: #10b981; }`

const initialJs = `const btn = document.getElementById("go");
btn.addEventListener("click", () => {
  console.log("Rendered \\u2728");
});
// Live reload enabled`

const COLLAPSE_ANIMATION_MS = 200

export default function Home() {
  const [html, setHtml] = useState(initialHtml)
  const [css, setCss] = useState(initialCss)
  const [js, setJs] = useState(initialJs)

  const [consoleCollapsed, setConsoleCollapsed] = useState(false)
  const consolePanelRef = useRef<PanelImperativeHandle>(null)
  const consoleElementRef = useRef<HTMLDivElement>(null)
  const transitionTimerRef = useRef<number | null>(null)

  const toggleConsole = () => {
    const panel = consolePanelRef.current
    const element = consoleElementRef.current
    if (!panel || !element) return

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
    }

    element.style.transition = `flex ${COLLAPSE_ANIMATION_MS}ms ease-out`
    if (panel.isCollapsed()) panel.expand()
    else panel.collapse()

    transitionTimerRef.current = window.setTimeout(() => {
      element.style.transition = ""
      transitionTimerRef.current = null
    }, COLLAPSE_ANIMATION_MS)
  }

  const debouncedHtml = useDebounce(html)
  const debouncedCss = useDebounce(css)
  const debouncedJs = useDebounce(js)

  return (
    <main className="flex h-dvh flex-col bg-background text-foreground">
      <AppHeader />
      <ResizablePanelGroup orientation="vertical" className="min-h-0 flex-1">
        <ResizablePanel defaultSize={85}>
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize={20}>
              <CodeEditor
                language="html"
                filename="index.html"
                initialValue={initialHtml}
                onChange={setHtml}
              />
            </ResizablePanel>

            <ResizableHandle />

            <ResizablePanel defaultSize={20}>
              <CodeEditor
                language="css"
                filename="styles.css"
                initialValue={initialCss}
                onChange={setCss}
              />
            </ResizablePanel>

            <ResizableHandle />

            <ResizablePanel defaultSize={20}>
              <CodeEditor
                language="javascript"
                filename="script.js"
                initialValue={initialJs}
                onChange={setJs}
              />
            </ResizablePanel>

            <ResizableHandle />

            <ResizablePanel defaultSize={40}>
              <Preview
                html={debouncedHtml}
                css={debouncedCss}
                js={debouncedJs}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel
          panelRef={consolePanelRef}
          elementRef={consoleElementRef}
          defaultSize={30}
          collapsible
          collapsedSize="40px"
          onResize={() => {
            const panel = consolePanelRef.current
            if (panel) setConsoleCollapsed(panel.isCollapsed())
          }}
        >
          <ConsolePanel collapsed={consoleCollapsed} onToggle={toggleConsole} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  )
}
