export const Key = { wheel: "wheel", ok: "ok", start: "start", back: "back" } as const;
export type Key = (typeof Key)[keyof typeof Key];

export type InputEvent = { key: Key; delta?: number; at: number };

export type Input = { events: InputEvent[] };

export const NO_INPUT: Input = { events: [] };

export const touched = (input: Input | undefined) => !!input?.events.length;

export function wheelIndex(input: Input | undefined, count: number, start = 0) {
  let i = start;
  for (const e of input?.events ?? [])
    if (e.key === Key.wheel) i = Math.max(0, Math.min(count - 1, i + (e.delta ?? 0)));
  return i;
}

export const presses = (input: Input | undefined, key: Key) =>
  (input?.events ?? []).filter((e) => e.key === key).length;

export const bounce = (t: number, count: number, ms = 1000) => {
  const k = Math.floor(t / ms) % Math.max(1, 2 * count - 2);
  return k < count ? k : 2 * count - 2 - k;
};

export const pick = (input: Input | undefined, t: number, count: number, ms = 1000, start = 0) =>
  touched(input) ? wheelIndex(input, count, start) : bounce(t, count, ms);
