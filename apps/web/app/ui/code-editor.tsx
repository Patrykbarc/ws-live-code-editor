"use client";

import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";

type Language = "html" | "css" | "javascript";

type CodeEditorProps = {
  initialValue?: string;
  language: Language;
  onChange?: (value: string) => void;
};

const languageExtensions = {
  html,
  css,
  javascript,
} as const;

const fillHeightTheme = EditorView.theme({
  "&": { height: "100%" },
  ".cm-scroller": { overflow: "auto" },
});

export function CodeEditor({
  initialValue = "",
  language,
  onChange,
}: CodeEditorProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const initialValueRef = useRef(initialValue);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!parentRef.current) return;

    const view = new EditorView({
      doc: initialValueRef.current,
      extensions: [
        basicSetup,
        languageExtensions[language](),
        fillHeightTheme,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
      ],
      parent: parentRef.current,
    });

    return () => view.destroy();
  }, [language]);

  return <div className="size-full" ref={parentRef} />;
}
