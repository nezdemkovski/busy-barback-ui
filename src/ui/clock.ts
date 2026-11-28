import { formatTime } from "@busy-app/busy-lib";
import { Align, id, text, offsetOf, type Offset } from "./lib/elements";
import { withAlpha } from "./lib/color";
import { inkBox, textWidth, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type ClockProps = {
  time: Date;
  hour12?: boolean;
  x: number;
  baseline: number;
  align?: Align;
  colonOn?: boolean;
  font?: MeasuredFont;
  color?: string;
  colonOffColor?: string;
  suffixFont?: MeasuredFont;
  suffixColor?: string;
  z?: number;
  suffixOffset?: Offset;
  key?: string;
};

export function clock({
  time,
  hour12 = false,
  x,
  baseline,
  align = Align.start,
  colonOn = true,
  font = typography.title,
  color = colors.foreground,
  colonOffColor = withAlpha(color, 0.2),
  suffixFont = typography.body,
  suffixColor = colors.muted,
  suffixOffset,
  z = layer.content,
  key,
}: ClockProps): Element[] {
  const { time: value, suffix } = formatTime(time, { hour12 });
  const [h = "", m = ""] = value.split(":");
  const timeInk = inkBox(value, font);
  const suffixInk = suffix ? inkBox(suffix, suffixFont) : null;
  const total = timeInk.width + (suffixInk ? 2 + suffixInk.width : 0);
  const left =
    (align === Align.end ? x - total : align === Align.center ? x - Math.floor(total / 2) : x) -
    timeInk.left;
  const y = baseline - timeInk.capTop - timeInk.capHeight;
  const els = [
    text(id(key, "clock.h"), h, font, color, left, y, z),
    text(
      id(key, "clock.colon"),
      ":",
      font,
      colonOn ? color : colonOffColor,
      left + textWidth(h, font),
      y,
      z,
    ),
    text(id(key, "clock.m"), m, font, color, left + textWidth(`${h}:`, font), y, z),
  ];
  const { dx, dy } = offsetOf(suffixOffset);
  if (suffix && suffixInk)
    els.push(
      text(
        id(key, "clock.suffix"),
        suffix,
        suffixFont,
        suffixColor,
        left + timeInk.left + timeInk.width + 2 - suffixInk.left + dx,
        baseline - suffixInk.capTop - suffixInk.capHeight + dy,
        z,
      ),
    );
  return els;
}
