import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CornerUpLeftIcon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Key, type InputEvent } from "@/display/input";
import { cn } from "@/lib/utils";

const DETENT = 18;
const LABEL: Record<Key, string> = { wheel: "Wheel", ok: "OK", start: "Start", back: "Back" };

export function DeviceControls({
  onInput,
  onReset,
  touched,
}: {
  onInput: (e: InputEvent) => void;
  onReset: () => void;
  touched: boolean;
}) {
  const [angle, setAngle] = useState(0);
  const [flash, setFlash] = useState<{ key: Key; text: string; n: number } | null>(null);
  const [pressed, setPressed] = useState<Key | null>(null);
  const wheelAcc = useRef(0);
  const drag = useRef<{ y: number; acc: number } | null>(null);
  const knob = useRef<HTMLDivElement>(null);

  const send = (key: Key, delta?: number) => {
    onInput({ key, delta, at: Date.now() });
    if (key === Key.wheel) setAngle((a) => a + (delta ?? 0) * DETENT);
    setFlash((f) => ({
      key,
      text: key === Key.wheel ? `Wheel ${delta! > 0 ? "+1" : "−1"}` : LABEL[key],
      n: (f?.n ?? 0) + 1,
    }));
    setPressed(key);
    window.setTimeout(() => setPressed((p) => (p === key ? null : p)), 140);
  };

  useEffect(() => {
    const el = knob.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelAcc.current += e.deltaY;
      while (Math.abs(wheelAcc.current) >= 40) {
        const d = wheelAcc.current > 0 ? 1 : -1;
        wheelAcc.current -= d * 40;
        send(Key.wheel, d);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, () => void> = {
      ArrowRight: () => send(Key.wheel, 1),
      ArrowDown: () => send(Key.wheel, 1),
      ArrowLeft: () => send(Key.wheel, -1),
      ArrowUp: () => send(Key.wheel, -1),
      Enter: () => send(Key.ok),
      " ": () => send(Key.start),
      Escape: () => send(Key.back),
      Backspace: () => send(Key.back),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  const pill = (key: Key) =>
    cn(
      "flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-all select-none sm:px-4",
      "hover:bg-accent active:scale-95",
      pressed === key && "scale-95 bg-accent",
    );

  return (
    <div
      tabIndex={0}
      onKeyDown={onKey}
      className="group/device relative flex w-full flex-col items-center gap-3 rounded-xl outline-none"
    >
      <div className="flex items-center gap-2 sm:gap-5">
        <button type="button" className={pill(Key.back)} onClick={() => send(Key.back)}>
          <CornerUpLeftIcon className="size-4" />
          Back
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            aria-label="Turn left"
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:scale-90"
            onClick={() => send(Key.wheel, -1)}
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          <div
            ref={knob}
            onPointerDown={(e) => {
              drag.current = { y: e.clientY, acc: 0 };
              (e.target as Element).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const dy = e.clientY - drag.current.y;
              drag.current.y = e.clientY;
              drag.current.acc += dy;
              while (Math.abs(drag.current.acc) >= 14) {
                const d = drag.current.acc > 0 ? 1 : -1;
                drag.current.acc -= d * 14;
                send(Key.wheel, d);
              }
            }}
            onPointerUp={() => (drag.current = null)}
            className="relative size-16 cursor-ns-resize touch-none rounded-full p-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_2px_6px_rgb(0_0_0/0.35)] select-none"
            style={{ background: "linear-gradient(160deg, var(--muted), var(--background))" }}
          >
            <div
              className="absolute inset-1 rounded-full transition-transform duration-150 ease-out"
              style={{
                transform: `rotate(${angle}deg)`,
                background:
                  "repeating-conic-gradient(from 0deg, color-mix(in oklch, var(--foreground) 22%, transparent) 0deg 3deg, transparent 3deg 12deg)",
              }}
            >
              <span className="absolute top-1 left-1/2 h-2 w-0.5 -translate-x-1/2 rounded-full bg-foreground/70" />
            </div>
            <button
              type="button"
              aria-label="OK"
              onClick={() => send(Key.ok)}
              onPointerDown={(e) => e.stopPropagation()}
              className={cn(
                "absolute inset-[22%] grid place-items-center rounded-full border bg-background text-[11px] font-semibold tracking-wide shadow-sm transition-all hover:bg-accent active:scale-90",
                pressed === Key.ok && "scale-90 bg-accent",
              )}
            >
              OK
            </button>
          </div>
          <button
            type="button"
            aria-label="Turn right"
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:scale-90"
            onClick={() => send(Key.wheel, 1)}
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>

        <button
          type="button"
          className={cn(
            pill(Key.start),
            "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
          )}
          onClick={() => send(Key.start)}
        >
          <PlayIcon className="size-3.5 fill-current" />
          Start
        </button>
      </div>

      <div className="flex h-5 items-center gap-3 text-xs text-muted-foreground">
        {flash ? (
          <span
            key={flash.n}
            className="animate-pop rounded-md bg-muted px-1.5 py-0.5 font-mono text-foreground"
          >
            {flash.text}
          </span>
        ) : (
          <span className="hidden opacity-70 sm:inline">
            <kbd className="font-mono">←→</kbd> wheel · <kbd className="font-mono">Enter</kbd> OK ·{" "}
            <kbd className="font-mono">Space</kbd> start · <kbd className="font-mono">Esc</kbd> back
          </span>
        )}
        {touched && (
          <button
            type="button"
            onClick={() => {
              setFlash(null);
              onReset();
            }}
            className="flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcwIcon className="size-3" />
            Auto
          </button>
        )}
      </div>
    </div>
  );
}
