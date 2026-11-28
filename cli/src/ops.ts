import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { rewriteImports, targetOf, type Paths } from "./paths";
import { isText, type Registry, type RegistryItem, type Source } from "./registry";

export type FileStatus = "new" | "same" | "changed";

export type FilePlan = {
  item: string;
  path: string;
  target: string;
  content: Uint8Array;
  text: string | null;
  local: string | null;
  status: FileStatus;
};

const encoder = new TextEncoder();

const sameBytes = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

export async function planFiles(
  cwd: string,
  src: Source,
  registry: Registry,
  items: RegistryItem[],
  paths: Paths,
): Promise<FilePlan[]> {
  const known = new Set(registry.items.flatMap((i) => i.files.map((f) => f.path)));
  const plans = await Promise.all(
    items.flatMap((item) =>
      item.files.map(async (file): Promise<FilePlan> => {
        const target = targetOf(file, paths);
        const abs = join(cwd, target);
        const exists = existsSync(abs);
        if (isText(file.path)) {
          const text = rewriteImports(await src.text(file.path), file.path, target, paths, (p) =>
            known.has(p),
          );
          const local = exists ? await readFile(abs, "utf8") : null;
          return {
            item: item.name,
            path: file.path,
            target,
            content: encoder.encode(text),
            text,
            local,
            status: local === null ? "new" : local === text ? "same" : "changed",
          };
        }
        const content = await src.bytes(file.path);
        const local = exists ? new Uint8Array(await readFile(abs)) : null;
        return {
          item: item.name,
          path: file.path,
          target,
          content,
          text: null,
          local: null,
          status: local === null ? "new" : sameBytes(local, content) ? "same" : "changed",
        };
      }),
    ),
  );
  return plans;
}

export async function writePlan(cwd: string, plan: FilePlan) {
  const abs = join(cwd, plan.target);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, plan.content);
}

export const installedItems = (cwd: string, registry: Registry, paths: Paths) =>
  registry.items.filter((item) => {
    const main = item.files.find((f) => isText(f.path)) ?? item.files[0];
    return main ? existsSync(join(cwd, targetOf(main, paths))) : false;
  });
