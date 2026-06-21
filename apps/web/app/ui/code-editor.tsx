"use client";

import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, type Extension } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { oneDark } from "@codemirror/theme-one-dark";
import { Braces, FileCode, Hash } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type Language = "html" | "css" | "javascript";

type CodeEditorProps = {
  initialValue?: string;
  language: Language;
  filename: string;
  onChange?: (value: string) => void;
};

const languageExtensions = {
  html,
  css,
  javascript,
} as const;

const languageMeta: Record<
  Language,
  { label: string; icon: typeof FileCode; iconClass: string }
> = {
  html: { label: "HTML", icon: FileCode, iconClass: "text-orange-400" },
  css: { label: "CSS", icon: Hash, iconClass: "text-sky-400" },
  javascript: { label: "JS", icon: Braces, iconClass: "text-yellow-400" },
};

const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "transparent",
    color: "var(--color-foreground)",
    fontSize: "13px",
  },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily: "var(--font-mono)",
  },
  ".cm-content": { caretColor: "var(--color-foreground)" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    color: "var(--color-muted-foreground)",
    border: "none",
  },
  ".cm-activeLine": { backgroundColor: "transparent" },
  ".cm-activeLineGutter": { backgroundColor: "transparent" },
  "&.cm-focused": { outline: "none" },
});

function themeExtension(resolvedTheme: string | undefined): Extension {
  return resolvedTheme === "dark" ? oneDark : [];
}

export function CodeEditor({
  initialValue = "",
  language,
  filename,
  onChange,
}: CodeEditorProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const initialValueRef = useRef(initialValue);
  const { resolvedTheme } = useTheme();
  const resolvedThemeRef = useRef(resolvedTheme);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!parentRef.current) return;

    const themeCompartment = themeCompartmentRef.current;
    const view = new EditorView({
      doc: initialValueRef.current,
      extensions: [
        basicSetup,
        languageExtensions[language](),
        editorTheme,
        themeCompartment.of(themeExtension(resolvedThemeRef.current)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
      ],
      parent: parentRef.current,
    });

    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [language]);

  useEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        themeExtension(resolvedTheme),
      ),
    });
  }, [resolvedTheme]);

  const meta = languageMeta[language];
  const Icon = meta.icon;

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3">
        <div className="flex items-center gap-2">
          <Icon className={cn("size-4", meta.iconClass)} />
          <span className="text-xs font-semibold tracking-wide">
            {meta.label}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {filename}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden" ref={parentRef} />
    </div>
  );
}
