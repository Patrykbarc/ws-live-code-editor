import { CodeEditor } from "./ui/code-editor";

export default function Home() {
  return (
    <main>
      <CodeEditor initialValue="console.log('hello world')" />
    </main>
  );
}
