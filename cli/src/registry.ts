import { readFile } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";

export type RegistryFile = { path: string; type: string; target: string };

export type RegistryItem = {
  name: string;
  type: string;
  title: string;
  description: string;
  files: RegistryFile[];
  registryDependencies?: string[];
  dependencies?: string[];
};

export type Registry = { name: string; homepage: string; items: RegistryItem[] };

export const DEFAULT_REGISTRY =
  "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/{ref}";
export const DEFAULT_REF = "master";

const isRemote = (base: string) => /^https?:\/\//.test(base);

export function registryBase(registry: string, ref: string, cwd: string): string {
  const base = registry.replace("{ref}", ref).replace(/\/+$/, "");
  return isRemote(base) || isAbsolute(base) ? base : resolve(cwd, base);
}

export type Source = {
  base: string;
  registry(): Promise<Registry>;
  text(path: string): Promise<string>;
  bytes(path: string): Promise<Uint8Array>;
};

export function source(base: string): Source {
  const cache = new Map<string, Promise<Uint8Array>>();
  const load = (path: string) => {
    let pending = cache.get(path);
    if (!pending) {
      pending = isRemote(base)
        ? fetch(`${base}/${path}`).then(async (res) => {
            if (!res.ok) throw new Error(`${base}/${path}: ${res.status} ${res.statusText}`);
            return new Uint8Array(await res.arrayBuffer());
          })
        : readFile(join(base, path)).then((b) => new Uint8Array(b));
      cache.set(path, pending);
    }
    return pending;
  };
  const decoder = new TextDecoder();
  return {
    base,
    async registry() {
      return JSON.parse(decoder.decode(await load("registry.json"))) as Registry;
    },
    async text(path) {
      return decoder.decode(await load(path));
    },
    bytes: load,
  };
}

export function findItem(registry: Registry, name: string): RegistryItem | undefined {
  const wanted = name.replace(/^kit\//, "kit-");
  return registry.items.find((i) => i.name === wanted);
}

export function resolveItems(registry: Registry, names: string[]): RegistryItem[] {
  const out: RegistryItem[] = [];
  const seen = new Set<string>();
  const visit = (name: string, from?: string) => {
    const item = findItem(registry, name);
    if (!item)
      throw new Error(
        from
          ? `${from} needs ${name}, which the registry doesn't have`
          : `No item named ${name}. Run \`barback menu\` to see them.`,
      );
    if (seen.has(item.name)) return;
    seen.add(item.name);
    for (const dep of item.registryDependencies ?? []) visit(dep, item.name);
    out.push(item);
  };
  for (const n of names) visit(n);
  return out;
}

export const isCore = (item: RegistryItem) =>
  item.type === "registry:lib" && !item.name.startsWith("kit-");

export const isText = (path: string) => /\.(ts|js|json|md)$/.test(path);
