import { id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

export type TimelineEvent = { from: number; to: number; color?: string };

export type DayTimelineProps = {
  events: TimelineEvent[];
  now?: number;
  start?: number;
  end?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  every?: number;
  color?: string;
  trackColor?: string;
  nowColor?: string;
  tickColor?: string;
  pastColor?: string;
  z?: number;
  key?: string;
};

export function dayTimeline({
  events,
  now,
  start = 0,
  end = 24,
  x = 0,
  y = grid.height - 4,
  width = grid.width,
  height = 4,
  every = 3,
  color = colors.info,
  trackColor = colors.track,
  nowColor = colors.foreground,
  tickColor = colors.muted,
  pastColor,
  z = layer.content,
  key,
}: DayTimelineProps): Element[] {
  const span = end - start || 1;
  const at = (v: number) => Math.round(((v - start) / span) * (width - 1));
  const px = pixels(width, height);
  px.rect(0, 0, width, height, trackColor);
  if (pastColor && now !== undefined) px.rect(0, 0, Math.max(0, at(now)), height, pastColor);
  if (every > 0)
    for (let v = Math.ceil(start / every) * every; v <= end; v += every)
      px.set(at(v), height - 1, tickColor);
  for (const e of events) {
    const a = Math.max(0, at(Math.max(start, e.from))),
      b = Math.min(width - 1, at(Math.min(end, e.to)));
    if (b >= a) px.rect(a, 0, Math.max(1, b - a), height, e.color ?? color);
  }
  if (now !== undefined && now >= start && now <= end) px.rect(at(now), 0, 1, height, nowColor);
  return [{ id: id(key, "timeline"), type: "xpmbitmap", data: px.xpm(), x, y, z_index: z }];
}
