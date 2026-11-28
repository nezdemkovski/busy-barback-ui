import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DEFAULT_PATHS, type Paths } from "./paths";
import { DEFAULT_REF, DEFAULT_REGISTRY } from "./registry";

export const CONFIG = "barback.json";
export const SCHEMA =
  "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/master/cli/schema.json";

export type Config = { $schema?: string; registry: string; ref: string; paths: Paths };

export const defaultConfig = (): Config => ({
  $schema: SCHEMA,
  registry: DEFAULT_REGISTRY,
  ref: DEFAULT_REF,
  paths: { ...DEFAULT_PATHS },
});

export async function readConfig(cwd: string): Promise<Config | null> {
  const file = join(cwd, CONFIG);
  if (!existsSync(file)) return null;
  const raw = JSON.parse(await readFile(file, "utf8")) as Partial<Config>;
  const d = defaultConfig();
  return {
    ...d,
    ...raw,
    paths: { ...d.paths, ...raw.paths },
  };
}

export const writeConfig = (cwd: string, config: Config) =>
  writeFile(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`);

export type PackageJson = {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

export async function readPackage(cwd: string): Promise<PackageJson | null> {
  const file = join(cwd, "package.json");
  return existsSync(file) ? (JSON.parse(await readFile(file, "utf8")) as PackageJson) : null;
}

export type PackageManager = "bun" | "pnpm" | "yarn" | "npm";

export function packageManager(cwd: string): PackageManager {
  if (existsSync(join(cwd, "bun.lock")) || existsSync(join(cwd, "bun.lockb"))) return "bun";
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  const agent = process.env.npm_config_user_agent ?? "";
  if (agent.startsWith("bun")) return "bun";
  if (agent.startsWith("pnpm")) return "pnpm";
  if (agent.startsWith("yarn")) return "yarn";
  return "npm";
}

export const splitSpec = (spec: string) => {
  const at = spec.lastIndexOf("@");
  return at > 0
    ? { name: spec.slice(0, at), range: spec.slice(at + 1) }
    : { name: spec, range: "" };
};

const major = (range: string) => {
  const m = /(\d+)\.(\d+)/.exec(range);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

export function missingDependencies(pkg: PackageJson | null, specs: string[]): string[] {
  const have = { ...pkg?.devDependencies, ...pkg?.dependencies };
  return [...new Set(specs)].filter((spec) => {
    const { name, range } = splitSpec(spec);
    const current = have[name];
    if (!current) return true;
    const want = major(range),
      got = major(current);
    if (!want || !got) return false;
    return got[0]! < want[0]! || (got[0] === want[0] && got[1]! < want[1]!);
  });
}

export function install(cwd: string, specs: string[]): boolean {
  if (!specs.length) return true;
  const pm = packageManager(cwd);
  const args = pm === "npm" ? ["install", ...specs] : ["add", ...specs];
  const res = spawnSync(pm, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  return res.status === 0;
}
