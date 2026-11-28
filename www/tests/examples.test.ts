import { registerFontMaps } from "@busy-app/busy-lib";
import * as fonts from "@busy-app/busy-lib/fonts";
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Element } from "@ui/lib/screen";
import { xpmSize } from "@ui/lib/xpm";

for (const map of Object.values(fonts)) registerFontMaps(map);

const SIZE = { front: { width: 72, height: 16 }, back: { width: 160, height: 80 } };
const NUMBERS = ["x", "y", "width", "height", "z_index", "radius", "border_width", "opacity"];
const TIMES = [0, 700, 2600, 5300, 7900];

const files = ["examples", "blocks"].flatMap((dir) =>
  readdirSync(join(import.meta.dir, "../src", dir))
    .filter((f) => f.endsWith(".ts") && f !== "index.ts" && f !== "data.ts")
    .map((f) => `${dir}/${f.replace(/\.ts$/, "")}`),
);

function problems(elements: Element[]): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const e of elements) {
    const r = e as unknown as Record<string, unknown>;
    if (!e.id) out.push("an element without an id");
    if (ids.has(e.id)) out.push(`${e.id}: the id is used twice`);
    ids.add(e.id);
    for (const k of NUMBERS)
      if (k in r && !Number.isFinite(r[k])) out.push(`${e.id}: ${k} is ${String(r[k])}`);
    if (e.type === "rectangle") {
      if (r.border_width === undefined)
        out.push(`${e.id}: no border_width, the firmware draws a white border`);
      if ((r.width as number) < 1 || (r.height as number) < 1)
        out.push(`${e.id}: smaller than 1 px`);
    }
    if (e.type === "text" && typeof r.text !== "string") out.push(`${e.id}: no text`);
    if (e.type === "xpmbitmap") {
      const size = xpmSize(String(r.data));
      const max = SIZE[(e.display ?? "front") as keyof typeof SIZE];
      if (!size) out.push(`${e.id}: the image has no size`);
      else if (size.width > max.width || size.height > max.height)
        out.push(`${e.id}: a ${size.width}x${size.height} image is bigger than the display`);
    }
  }
  return out;
}

describe("every example draws elements the bar accepts", () => {
  for (const name of files)
    test(name, async () => {
      const mod = (await import(`../src/${name}.ts`)) as {
        default: (t: number) => Element | Element[];
      };
      for (const t of TIMES) expect(problems(([] as Element[]).concat(mod.default(t)))).toEqual([]);
    });
});
