import { dirname, posix } from "node:path";
import type { RegistryFile } from "./registry";

export type Paths = { ui: string; kit: string };

export const DEFAULT_PATHS: Paths = { ui: "src/ui", kit: "src/kit" };

const clean = (p: string) => posix.normalize(p.replace(/\\/g, "/")).replace(/\/+$/, "");

export function targetOf(file: RegistryFile, paths: Paths): string {
  const t = clean(file.target);
  if (t.startsWith("src/ui/")) return `${clean(paths.ui)}/${t.slice("src/ui/".length)}`;
  if (t.startsWith("src/kit/")) return `${clean(paths.kit)}/${t.slice("src/kit/".length)}`;
  return t;
}

const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g;

export function rewriteImports(
  code: string,
  registryPath: string,
  targetPath: string,
  paths: Paths,
  known: (registryPath: string) => boolean,
): string {
  const fromDir = posix.dirname(registryPath);
  const toDir = posix.dirname(clean(targetPath));
  return code.replace(IMPORT, (whole, lead: string, quote: string, spec: string) => {
    const resolved = posix.normalize(posix.join(fromDir, spec));
    const file = [resolved, `${resolved}.ts`].find(known);
    if (!file) return whole;
    const target = targetOf({ path: file, type: "", target: file }, paths);
    const ext = file === resolved ? "" : ".ts";
    let rel = posix.relative(toDir, target.slice(0, target.length - ext.length));
    if (!rel.startsWith(".")) rel = `./${rel}`;
    return `${lead}${quote}${rel}${quote}`;
  });
}

export const parentDir = (p: string) => dirname(p);
