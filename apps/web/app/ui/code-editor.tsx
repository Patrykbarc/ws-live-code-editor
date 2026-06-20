"use client";

import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";

type CodeEditorProps = {
  initialValue?: string;
};

export function CodeEditor({ initialValue = "" }: CodeEditorProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parentRef.current) return;

    const view = new EditorView({
      doc: initialValue,
      extensions: [basicSetup, javascript()],
      parent: parentRef.current,
    });

    return () => view.destroy();
  }, [initialValue]);

  return <div ref={parentRef} />;
}
