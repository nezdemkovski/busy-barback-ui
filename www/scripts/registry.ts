import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COMPONENTS, KIT_DOCS } from "../src/docs/components";

const repo = join(import.meta.dir, "../..");
const read = (p: string) => readFileSync(join(repo, p), "utf8");

const KIT = new Set(readdirSync(join(repo, "src/kit")).map((f) => f.replace(/\.ts$/, "")));

const LIB: Record<string, string> = {
  color: "Color helpers: alpha, mix, shade and tint.",
  elements: "Text, rectangle, image and animation elements, Font, Align, Orientation and Side.",
  glyphs: "The extra large font's letters as pixels, for big lettering.",
  "font-width":
    "Text width, ink and capitals, measured by busy-lib. Registers small, tiny and bold, about 9 KiB of heap each; register others with registerFontMaps only when you measure them.",
  mask: "A corner mask that rounds off an image.",
  screen: "Sends only what changed and swaps screens in a single request.",
  theme: "Colors, statuses, layout, layers and motion, in one file.",
  xpm: "A pixel canvas that becomes an XPM image: points, rectangles, lines, discs and sprites.",
};
const docs = new Map([...COMPONENTS, ...KIT_DOCS].map((c) => [c.registry, c.description]));
const describe = (name: string) => LIB[name] ?? docs.get(name) ?? title(name);
const title = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, d, c) => (d ? " " : "") + c.toUpperCase());

const ANIMS: Record<string, string[]> = {
  skeleton: ["picture", "line_long", "line_short", "avatar"].map(
    (s) => `src/animations/skeleton_${s}.anim`,
  ),
  "status-dot": ["active", "online", "busy", "away", "offline"].map(
    (s) => `src/animations/dot_${s}.anim`,
  ),
};

type Item = {
  name: string;
  type: string;
  title: string;
  description: string;
  files: { path: string; type: string; target: string }[];
  registryDependencies?: string[];
  dependencies?: string[];
};
const file = (path: string) => ({ path, type: "registry:file", target: path });
const items: Item[] = [];

const BUSY_LIB = "@busy-app/busy-lib@^1.1.0-rc.2";
const npm = (src: string) =>
  src.includes('from "@busy-app/busy-lib"') ? { dependencies: [BUSY_LIB] } : {};

const deps = (src: string) =>
  [...src.matchAll(/from "(?:\.\.\/ui\/lib\/|\.\/(?:lib\/)?)([\w-]+)"/g)]
    .map((m) => m[1]!)
    .filter((d, i, a) => a.indexOf(d) === i);

for (const f of readdirSync(join(repo, "src/ui/lib")).toSorted()) {
  const name = f.replace(/\.ts$/, ""),
    src = read(`src/ui/lib/${f}`);
  const d = deps(src).filter((x) => x !== name);
  items.push({
    name,
    type: "registry:lib",
    title: title(name),
    description: describe(name),
    files: [file(`src/ui/lib/${f}`)],
    ...(d.length ? { registryDependencies: d } : {}),
    ...npm(src),
  });
}
for (const f of readdirSync(join(repo, "src/ui")).toSorted()) {
  if (!f.endsWith(".ts")) continue;
  const name = f.replace(/\.ts$/, ""),
    src = read(`src/ui/${f}`);
  const d = deps(src).filter((x) => x !== name);
  items.push({
    name,
    type: "registry:ui",
    title: title(name),
    description: describe(name),
    files: [file(`src/ui/${f}`), ...(ANIMS[name] ?? []).map(file)],
    ...(d.length ? { registryDependencies: d } : {}),
    ...npm(src),
  });
}
for (const f of readdirSync(join(repo, "src/kit")).toSorted()) {
  if (!f.endsWith(".ts")) continue;
  const name = f.replace(/\.ts$/, ""),
    src = read(`src/kit/${f}`);
  const d = deps(src).filter((x) => x !== name);
  items.push({
    name: `kit-${name}`,
    type: "registry:lib",
    title: title(`kit-${name}`),
    description: describe(`kit-${name}`),
    files: [file(`src/kit/${f}`)],
    ...(d.length ? { registryDependencies: d.map((x) => (KIT.has(x) ? `kit-${x}` : x)) } : {}),
  });
}
const tools = readdirSync(join(repo, "tools/anims"))
  .filter((f) => f.endsWith(".ts"))
  .toSorted();
items.push({
  name: "anims",
  type: "registry:file",
  title: "Animation builder",
  description:
    "Builds .anim files from TypeScript drawings, with recipes for skeletons and status dots.",
  files: tools.map((f) => file(`tools/anims/${f}`)),
  registryDependencies: ["theme"],
});

writeFileSync(
  join(repo, "registry.json"),
  `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "busy-barback-ui", homepage: "https://github.com/nezdemkovski/busy-barback-ui", items }, null, 2)}\n`,
);
console.log(items.length, "items");
