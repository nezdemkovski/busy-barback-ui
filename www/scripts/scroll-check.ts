import { registerFontMaps } from "@busy-app/busy-lib";
import * as fonts from "@busy-app/busy-lib/fonts";
import firmwareMarquee from "@/examples/marquee-firmware";
import { render } from "@/display/render";

for (const map of Object.values(fonts)) registerFontMaps(map);

const API = "http://127.0.0.1:8640/api",
  APP = "zz.scroll";
const call = (m: string, p: string, b: unknown) =>
  fetch(`${API}${p}`, {
    method: m,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(b),
  });
const els = firmwareMarquee().map((e) =>
  e.type === "text" && process.env.FONT ? { ...e, font: process.env.FONT } : e,
);
const bg = {
  id: "zzbg",
  type: "rectangle",
  x: 0,
  y: 0,
  width: 72,
  height: 16,
  fill: "solid",
  fill_colors: ["#000000FF"],
  border_width: 0,
  z_index: 0,
};
await call("DELETE", "/display/draw", { application_name: APP });
await call("POST", "/display/draw", {
  application_name: APP,
  priority: 95,
  elements: [bg, ...els],
});
const t0 = performance.now();
const frames: [number, Uint8Array][] = [];
await Bun.sleep(300);
while (performance.now() - t0 < 20000) {
  const raw = Buffer.from(await (await fetch(`${API}/screen?display=0`)).text(), "base64");
  const rgb = new Uint8Array(72 * 16 * 3);
  for (let i = 0; i < 72 * 16; i++) {
    rgb[i * 3] = raw[i * 3 + 2]!;
    rgb[i * 3 + 1] = raw[i * 3 + 1]!;
    rgb[i * 3 + 2] = raw[i * 3]!;
  }
  frames.push([performance.now() - t0, rgb]);
  await Bun.sleep(300);
}
await call("DELETE", "/display/draw", { application_name: APP });
const same = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i]! - b[i]!) > 8) return false;
  return true;
};
const matches = () =>
  frames.map(([t, real]) => {
    for (let dt = -120; dt <= 300; dt += 5)
      if (same(real, render(els, { t: Math.max(0, t + dt) }))) return dt;
    return null;
  });
const m = matches();
frames.forEach(([t], i) =>
  console.log(`${Math.round(t)} ms: ${m[i] === null ? "NO MATCH" : `ok (${m[i]} ms)`}`),
);
console.log(`${m.filter((x) => x !== null).length}/${frames.length} match`);
