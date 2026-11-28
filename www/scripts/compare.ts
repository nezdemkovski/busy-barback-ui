import { registerFontMaps } from "@busy-app/busy-lib";
import * as fonts from "@busy-app/busy-lib/fonts";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Canvas } from "@anims/canvas";
import { render } from "@/display/render";
import type { Element } from "@ui/lib/screen";

for (const map of Object.values(fonts)) registerFontMaps(map);

const API = "http://127.0.0.1:8640/api";
const APP = "zz.compare";
const out = process.argv[2] ?? "compare-out";
const only = process.argv[3] ? new RegExp(process.argv[3]) : null;
mkdirSync(out, { recursive: true });

const call = (method: string, path: string, body: unknown) =>
  fetch(`${API}${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

let W = 72,
  H = 16;

async function screen(): Promise<Uint8Array> {
  const b64 = await (await fetch(`${API}/screen?display=${W === 72 ? 0 : 1}`)).text();
  const raw = Buffer.from(b64, "base64");
  const rgb = new Uint8Array(W * H * 3);
  if (W !== 72) {
    for (let i = 0; i < W * H; i++) {
      const b = raw[i >> 1]!;
      rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = (i & 1 ? b >> 4 : b & 15) * 17;
    }
    return rgb;
  }
  for (let i = 0; i < W * H; i++) {
    rgb[i * 3] = raw[i * 3 + 2]!;
    rgb[i * 3 + 1] = raw[i * 3 + 1]!;
    rgb[i * 3 + 2] = raw[i * 3]!;
  }
  return rgb;
}

const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

function sheet(real: Uint8Array, mine: ArrayLike<number>, file: string) {
  const s = 8,
    c = new Canvas(W * s, H * s * 3 + 8);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const a = hex(real[i]!, real[i + 1]!, real[i + 2]!),
        b = hex(mine[i]!, mine[i + 1]!, mine[i + 2]!);
      const d =
        Math.abs(real[i]! - mine[i]!) +
        Math.abs(real[i + 1]! - mine[i + 1]!) +
        Math.abs(real[i + 2]! - mine[i + 2]!);
      c.rect(x * s, y * s, s - 1, s - 1, a);
      c.rect(x * s, (H + y) * s + 4, s - 1, s - 1, d > 24 ? "#FF00FF" : "#202020");
      c.rect(x * s, (2 * H + y) * s + 8, s - 1, s - 1, b);
    }
  writeFileSync(file, c.png());
}

const shots: { name: string; draw: (t: number) => Element[]; side: string }[] = [];
for (const dir of ["examples", "blocks"])
  for (const f of readdirSync(join(import.meta.dir, "../src", dir))) {
    if (!f.endsWith(".ts") || f === "index.ts" || f === "data.ts") continue;
    const name = `${dir}/${f.replace(/\.ts$/, "")}`;
    if (only && !only.test(name)) continue;
    const mod = await import(`../src/${dir}/${f}`);
    shots.push({ name, draw: mod.default, side: mod.side ?? "front" });
  }

const TIMES = [0, 2600, 5300, 7900];
let total = 0;
for (const t of TIMES)
  for (const shot of shots) {
    if (t > 0 && shot.name.endsWith("marquee-firmware")) continue;
    const name = `${shot.name}@${t}`;
    [W, H] = shot.side === "back" ? [160, 80] : [72, 16];
    const els: Element[] = ([] as Element[])
      .concat(shot.draw(t))
      .filter((e) => e.type !== "animation");
    const bg: Element = {
      id: "zzbg",
      type: "rectangle",
      x: 0,
      y: 0,
      width: W,
      height: H,
      fill: "solid",
      fill_colors: ["#000000FF"],
      border_width: 0,
      z_index: 0,
      ...(shot.side === "back" ? { display: "back" as const } : {}),
    };
    await call("DELETE", "/display/draw", { application_name: APP });
    const res = await call("POST", "/display/draw", {
      application_name: APP,
      priority: 95,
      elements: [bg, ...els],
    });
    if (!res.ok) {
      console.log(`${name}: draw refused ${res.status} ${await res.text()}`);
      continue;
    }
    await Bun.sleep(250);
    const mine = render(els, { t: 0, side: shot.side, width: W, height: H });
    const differing = (real: Uint8Array) => {
      let n = 0;
      for (let i = 0; i < W * H; i++) {
        if (W !== 72 && i % W >= 148) continue;
        const d = [0, 1, 2].reduce((a, c) => a + Math.abs(real[i * 3 + c]! - mine[i * 3 + c]!), 0);
        if (d > 24) n++;
      }
      return n;
    };
    let real = await screen();
    let diff = differing(real);
    for (let retry = 0; diff && retry < 3; retry++) {
      await Bun.sleep(500);
      real = await screen();
      diff = differing(real);
    }
    total += diff;
    console.log(`${diff === 0 ? "ok  " : "DIFF"} ${name} ${diff} px`);
    if (diff) sheet(real, mine, join(out, `${shot.name.replace(/[/#]/g, "-")}-${t}.png`));
  }
await call("DELETE", "/display/draw", { application_name: APP });
console.log("total differing px", total);
