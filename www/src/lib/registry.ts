import registry from "../../../registry.json";

export type RegistryItem = {
  name: string;
  title: string;
  description: string;
  files: { path: string; target: string }[];
  registryDependencies?: string[];
};

export const items = registry.items as RegistryItem[];
export const item = (name: string) => items.find((i) => i.name === name);

const sources = import.meta.glob<string>(
  ["../../../src/ui/**/*.ts", "../../../src/kit/*.ts", "../../../tools/anims/*.ts"],
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
);

export const source = (path: string) => sources[`../../../${path}`] ?? null;

export function withDependencies(name: string, seen = new Set<string>()): RegistryItem[] {
  if (seen.has(name)) return [];
  seen.add(name);
  const it = item(name);
  if (!it) return [];
  return [...(it.registryDependencies ?? []).flatMap((d) => withDependencies(d, seen)), it];
}
