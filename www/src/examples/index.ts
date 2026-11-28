import type { Element } from "@ui/lib/screen";
import type { Input } from "@/display/input";

type Draw = (t: number, input?: Input) => Element[];
type Module = { default: Draw; interactive?: boolean; side?: "front" | "back" };

const modules = import.meta.glob<Module>(
  ["./*.ts", "../blocks/*.ts", "!./index.ts", "!../blocks/data.ts"],
  { eager: true },
);
const sources = import.meta.glob<string>(
  ["./*.ts", "../blocks/*.ts", "!./index.ts", "!../blocks/data.ts"],
  { eager: true, query: "?raw", import: "default" },
);

export type Example = {
  name: string;
  draw: Draw;
  interactive: boolean;
  side: "front" | "back";
  code: string;
};

const file = (name: string) => (name.startsWith("blocks/") ? `../${name}.ts` : `./${name}.ts`);

const appCode = (code: string) =>
  code
    .replaceAll('"@ui/', '"./ui/')
    .replaceAll('"@kit/', '"./kit/')
    .replaceAll('"../blocks/data"', '"./data"')
    .replaceAll('"@/display/input"', '"./input"')
    .replace(/\n+export const interactive = true;\n?/, "\n")
    .replace(/\n+export const side = "back";\n?/, "\n");

export function example(name: string): Example {
  const mod = modules[file(name)];
  if (!mod) throw new Error(`No example ${name}`);
  return {
    name,
    draw: mod.default,
    interactive: !!mod.interactive,
    side: mod.side ?? "front",
    code: appCode(sources[file(name)]!).trim(),
  };
}
