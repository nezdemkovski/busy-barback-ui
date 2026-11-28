import { Align, id, rect, text } from "./lib/elements";
import { inkBox, textWidth, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

const easeOut = (p: number) => 1 - (1 - p) ** 3;

export function rollValue(from: number, to: number, t: number, duration = 800): number {
  if (t >= duration) return to;
  return from + (to - from) * easeOut(Math.max(0, t) / duration);
}

export type OdometerProps = {
  value: string | number;
  previous?: string | number;
  t?: number;
  duration?: number;
  x: number;
  baseline: number;
  align?: Align;
  gap?: number;
  font?: MeasuredFont;
  color?: string;
  maskColor?: string;
  z?: number;
  key?: string;
};

export function odometer({
  value,
  previous,
  t = Infinity,
  duration = 350,
  x,
  baseline,
  align = Align.start,
  gap = 2,
  font = typography.title,
  color = colors.foreground,
  maskColor = colors.background,
  z = layer.content,
  key,
}: OdometerProps): Element[] {
  const now = String(value),
    before = previous === undefined ? now : String(previous);
  const box = inkBox(now, font);
  const top = baseline - box.capHeight;
  const left =
    (align === Align.end
      ? x - box.width
      : align === Align.center
        ? x - Math.floor(box.width / 2)
        : x) - box.left;
  const p = t >= duration ? 1 : easeOut(Math.max(0, t) / duration);
  const step = box.capHeight + gap;
  const els: Element[] = [];
  let cx = left;
  const chars = [...now],
    olds = [...before];
  chars.forEach((ch, i) => {
    const old = olds[olds.length - chars.length + i] ?? " ";
    const w = textWidth(ch, font);
    const rolling = p < 1 && old !== ch;
    const dy = rolling ? Math.round((1 - p) * step) : 0;
    const y = top - box.capTop;
    els.push(text(id(key, `odo${i}`), ch, font, color, cx, y + dy, z));
    if (rolling) {
      els.push(text(id(key, `odo${i}.old`), old, font, color, cx, y + dy - step, z));
      const mw = Math.max(w, textWidth(old, font));
      els.push(rect(id(key, `odo${i}.top`), cx, top - step, mw, step, maskColor, z + 1));
      els.push(rect(id(key, `odo${i}.bottom`), cx, baseline, mw, step, maskColor, z + 1));
    }
    cx += w;
  });
  return els;
}
