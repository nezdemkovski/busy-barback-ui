import { useRef, useState } from "react";
import { BarDisplay } from "@/display/bar-display";
import { NO_INPUT, type Input } from "@/display/input";
import { example } from "@/examples";
import { CodeBlock } from "./code-block";
import { DeviceControls } from "./device-controls";

export function ComponentPreview({ name, scale }: { name: string; scale?: number }) {
  const ex = example(name);
  const [input, setInput] = useState<Input>(NO_INPUT);
  const inputRef = useRef(input);
  inputRef.current = input;
  return (
    <div className="mt-4 mb-12 flex flex-col overflow-hidden rounded-2xl border">
      <div className="flex h-auto flex-col items-center justify-center gap-6 p-6 sm:min-h-72">
        <BarDisplay
          draw={(t) => ex.draw(t, inputRef.current)}
          scale={scale ?? (ex.side === "back" ? 3 : 7)}
          side={ex.side}
        />
        {ex.interactive && (
          <DeviceControls
            touched={input.events.length > 0}
            onInput={(e) => setInput((s) => ({ events: [...s.events, e] }))}
            onReset={() => setInput(NO_INPUT)}
          />
        )}
      </div>
      <CodeBlock key={name} code={ex.code} collapsible bare className="border-t" />
    </div>
  );
}
