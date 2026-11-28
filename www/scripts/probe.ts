const API = "http://127.0.0.1:8640/api",
  APP = "zz.probe";
const call = (m: string, p: string, b: unknown) =>
  fetch(`${API}${p}`, {
    method: m,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(b),
  });
const shot = async () =>
  Buffer.from(await (await fetch(`${API}/screen?display=0`)).text(), "base64");
const g = (buf: Buffer, x: number, y: number) => buf[(y * 72 + x) * 3 + 1]!;
const bg = {
  id: "bg",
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
async function draw(els: unknown[]) {
  await call("DELETE", "/display/draw", { application_name: APP });
  const r = await call("POST", "/display/draw", {
    application_name: APP,
    priority: 95,
    elements: [bg, ...els],
  });
  if (!r.ok) console.log(await r.text());
  await Bun.sleep(250);
  return shot();
}
const out: Record<string, number[][]> = {};
for (let r = 1; r <= 7; r++) {
  for (const [kind, extra] of [
    ["fill", { fill: "solid", fill_colors: ["#FFFFFFFF"], border_width: 0 }],
    [
      "b1",
      { fill: "none", fill_colors: ["#000000FF"], border_width: 1, border_color: "#FFFFFFFF" },
    ],
    [
      "b2",
      { fill: "none", fill_colors: ["#000000FF"], border_width: 2, border_color: "#FFFFFFFF" },
    ],
  ] as const) {
    const buf = await draw([
      {
        id: "r",
        type: "rectangle",
        x: 0,
        y: 0,
        width: 16,
        height: 16,
        radius: r,
        z_index: 1,
        ...extra,
      },
    ]);
    const n = r + 2;
    out[`${kind}${r}`] = Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (__, x) => g(buf, x, y)),
    );
    const br = Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (__, x) => g(buf, 15 - x, 15 - y)),
    );
    if (JSON.stringify(br) !== JSON.stringify(out[`${kind}${r}`]))
      console.log("asymmetric", kind, r);
  }
}

const op = { opacity: 50 };
const tests: Record<string, unknown> = {
  text: {
    id: "t",
    type: "text",
    text: "H",
    font: "small",
    color: "#FFFFFFFF",
    x: 0,
    y: 0,
    align: "top_left",
    z_index: 1,
    ...op,
  },
  rect: {
    id: "r",
    type: "rectangle",
    x: 0,
    y: 0,
    width: 4,
    height: 4,
    fill: "solid",
    fill_colors: ["#FFFFFFFF"],
    border_width: 0,
    z_index: 1,
    ...op,
  },
  xpm: {
    id: "x",
    type: "xpmbitmap",
    data: "! XPM2\n4 4 1 1\na c #FFFFFF\naaaa\naaaa\naaaa\naaaa",
    x: 0,
    y: 0,
    z_index: 1,
    ...op,
  },
};
const opacity: Record<string, number> = {};
for (const [k, e] of Object.entries(tests)) {
  const buf = await draw([e]);
  let max = 0;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) max = Math.max(max, g(buf, x, y));
  opacity[k] = max;
}
await call("DELETE", "/display/draw", { application_name: APP });
await Bun.write(process.argv[2] ?? "corners.json", JSON.stringify(out));
console.log("opacity 50 -> max green", opacity);
for (const k of ["fill2", "b12", "fill3", "b13"]) console.log(k, JSON.stringify(out[k]));
