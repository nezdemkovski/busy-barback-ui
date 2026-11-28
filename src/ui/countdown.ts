import { Align, id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { color as colors, layer } from "./lib/theme";

export const CountdownDirection = { left: "time_left", since: "time_since" } as const;
export type CountdownDirection = (typeof CountdownDirection)[keyof typeof CountdownDirection];

export const CountdownHours = { auto: "when_non_zero", always: "always" } as const;
export type CountdownHours = (typeof CountdownHours)[keyof typeof CountdownHours];

export const COUNTDOWN_FONT = { capTop: 2, capHeight: 5, digit: 4, colon: 2 };

export const countdownWidth = (hours: boolean) =>
  (hours ? 6 : 4) * COUNTDOWN_FONT.digit + (hours ? 2 : 1) * COUNTDOWN_FONT.colon - 1;

const ANCHOR = {
  [Align.start]: "top_left",
  [Align.center]: "top_mid",
  [Align.end]: "top_right",
} as const;

export type CountdownProps = {
  at: number;
  direction?: CountdownDirection;
  hours?: CountdownHours;
  x?: number;
  y?: number;
  align?: Align;
  color?: string;
  z?: number;
  key?: string;
};

export function countdown({
  at,
  direction = CountdownDirection.left,
  hours = CountdownHours.auto,
  x = 0,
  y = 0,
  align = Align.start,
  color = colors.foreground,
  z = layer.content,
  key,
}: CountdownProps): Element[] {
  return [
    {
      id: id(key, "countdown"),
      type: "countdown",
      timestamp: String(Math.round(at / 1000)),
      direction,
      show_hours: hours,
      color,
      x: align === Align.start ? x : x + 1,
      y: y - COUNTDOWN_FONT.capTop,
      align: ANCHOR[align],
      z_index: z,
    },
  ];
}
