import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { STARTER_ITEMS, STARTER_MAIN, generatorArgs } from "./create";
import { changes, unified } from "./diff";
import { c, confirm, interactive, log, printDiff, warn } from "./io";
import { installedItems, planFiles, writePlan, type FilePlan } from "./ops";
import {
  CONFIG,
  defaultConfig,
  install,
  missingDependencies,
  packageManager,
  readConfig,
  readPackage,
  splitSpec,
  writeConfig,
  type Config,
} from "./project";
import { isCore, registryBase, resolveItems, source, type RegistryItem } from "./registry";

const RUN = "npx busy-barback-ui@latest";

export class CliError extends Error {}

type Flags = Record<string, string | boolean>;

const str = (v: string | boolean | undefined) => (typeof v === "string" ? v : undefined);

export async function context(flags: Flags, needConfig: boolean) {
  const cwd = resolve(str(flags.cwd) ?? process.cwd());
  const saved = await readConfig(cwd);
  if (needConfig && !saved)
    throw new CliError(`No ${CONFIG} in ${cwd}. Run \`${RUN} open\` first.`);
  const config = saved ?? defaultConfig();
  const base = registryBase(
    str(flags.registry) ?? config.registry,
    str(flags.ref) ?? config.ref,
    cwd,
  );
  const src = source(base);
  return { cwd, config, saved, src, registry: await src.registry() };
}

const rel = (p: FilePlan) => p.target;

async function installDependencies(cwd: string, items: RegistryItem[], flags: Flags) {
  const pkg = await readPackage(cwd);
  const missing = missingDependencies(
    pkg,
    items.flatMap((i) => i.dependencies ?? []),
  );
  if (!missing.length) return;
  if (flags.install === false || flags["dry-run"]) {
    if (!flags["dry-run"] && pkg) {
      const file = join(cwd, "package.json");
      const json = JSON.parse(await readFile(file, "utf8")) as {
        dependencies?: Record<string, string>;
      };
      json.dependencies ??= {};
      for (const spec of missing) {
        const { name, range } = splitSpec(spec);
        json.dependencies[name] = range ? `^${range.replace(/^\^/, "")}` : "*";
      }
      await writeFile(file, `${JSON.stringify(json, null, 2)}\n`);
      log(c.dim(`Added to package.json, not installed: ${missing.join(", ")}`));
    } else log(c.dim(`Would install ${missing.join(", ")}`));
    return;
  }
  log(`Installing ${missing.join(", ")} with ${packageManager(cwd)}…`);
  if (!install(cwd, missing))
    warn(`Couldn't install ${missing.join(", ")}. Install them yourself.`);
}

export async function add(names: string[], flags: Flags) {
  const ctx = await context(flags, true);
  const wanted = flags.all ? ctx.registry.items.map((i) => i.name) : names;
  if (!wanted.length)
    throw new CliError(`Name what to add, e.g. \`${RUN} fetch picture\`, or pass --all.`);
  const items = resolveItems(ctx.registry, wanted);
  const plans = await planFiles(ctx.cwd, ctx.src, ctx.registry, items, ctx.config.paths);
  const created: FilePlan[] = [],
    updated: FilePlan[] = [],
    skipped: FilePlan[] = [];
  for (const p of plans) {
    if (p.status === "same") continue;
    if (p.status === "new") created.push(p);
    else if (flags.overwrite) updated.push(p);
    else if (
      !flags.yes &&
      interactive() &&
      (await confirm(`${rel(p)} differs from the registry. Overwrite it?`))
    )
      updated.push(p);
    else skipped.push(p);
  }
  if (flags["dry-run"]) {
    for (const p of created) log(`${c.green("create")} ${rel(p)}`);
    for (const p of updated) log(`${c.yellow("update")} ${rel(p)}`);
    for (const p of skipped) log(`${c.dim("skip  ")} ${rel(p)}`);
  } else for (const p of [...created, ...updated]) await writePlan(ctx.cwd, p);
  await installDependencies(ctx.cwd, items, flags);
  const verb = flags["dry-run"] ? "Would write" : "Wrote";
  log(
    `${verb} ${created.length + updated.length} file(s) for ${items.map((i) => i.name).join(", ")}.`,
  );
  if (skipped.length)
    log(
      c.yellow(
        `Kept your version of ${skipped.map(rel).join(", ")}. See what changed: ${RUN} inventory; take the registry's: --overwrite.`,
      ),
    );
}

export async function init(names: string[], flags: Flags) {
  const cwd = resolve(str(flags.cwd) ?? process.cwd());
  if (!(await readPackage(cwd)))
    throw new CliError(`No package.json in ${cwd}. Make an app first: ${RUN} new my-app`);
  const existing = await readConfig(cwd);
  if (existing && !flags.force) {
    log(`${CONFIG} is already here. Pass --force to write it again.`);
  } else {
    const config: Config = existing ?? defaultConfig();
    if (str(flags.ref)) config.ref = str(flags.ref)!;
    if (str(flags.registry)) config.registry = str(flags.registry)!;
    if (str(flags.ui)) config.paths.ui = str(flags.ui)!;
    if (str(flags.kit)) config.paths.kit = str(flags.kit)!;
    await writeConfig(cwd, config);
    log(`${c.green("create")} ${CONFIG}`);
  }
  const { registry } = await context(flags, true);
  const core = registry.items.filter(isCore).map((i) => i.name);
  await add([...core, ...names], { ...flags, cwd });
}

async function changedPlans(flags: Flags, names: string[]) {
  const ctx = await context(flags, true);
  const installed = installedItems(ctx.cwd, ctx.registry, ctx.config.paths);
  const items = names.length
    ? resolveItems(ctx.registry, names)
    : resolveItems(
        ctx.registry,
        installed.map((i) => i.name),
      );
  const plans = await planFiles(ctx.cwd, ctx.src, ctx.registry, items, ctx.config.paths);
  return { ctx, items, plans, installed };
}

export async function update(names: string[], flags: Flags) {
  const { ctx, items, plans, installed } = await changedPlans(flags, names);
  if (!installed.length && !names.length)
    throw new CliError("Nothing from barback is installed here yet.");
  const todo = plans.filter((p) => p.status !== "same");
  if (!todo.length) {
    log(`Up to date with ${ctx.src.base}.`);
    return;
  }
  for (const p of todo) {
    if (p.status === "new") log(`${c.green("create")} ${rel(p)}`);
    else if (p.text !== null && p.local !== null) {
      const { added, removed } = changes(p.local, p.text);
      log(`${c.yellow("update")} ${rel(p)} ${c.green(`+${added}`)} ${c.red(`-${removed}`)}`);
      if (flags.diff) printDiff(unified(p.local, p.text));
    } else log(`${c.yellow("update")} ${rel(p)}`);
  }
  if (flags["dry-run"]) return;
  const changed = todo.filter((p) => p.status === "changed").length;
  if (changed && !flags.yes) {
    if (!interactive())
      throw new CliError("Updating replaces your edits in these files. Pass --yes to go ahead.");
    if (
      !(await confirm(
        `Replace ${changed} file(s) with the registry's? Your edits in them will be lost.`,
      ))
    )
      return;
  }
  for (const p of todo) await writePlan(ctx.cwd, p);
  await installDependencies(ctx.cwd, items, flags);
  log(`Updated ${todo.length} file(s).`);
}

export async function diff(names: string[], flags: Flags) {
  const { ctx, plans } = await changedPlans(flags, names);
  const changed = plans.filter((p) => p.status === "changed");
  const missing = plans.filter((p) => p.status === "new");
  if (!changed.length && !missing.length) {
    log(`Everything matches ${ctx.src.base}.`);
    return;
  }
  for (const p of changed) {
    if (p.text === null || p.local === null) {
      log(`${c.yellow("changed")} ${rel(p)} ${c.dim("(binary)")}`);
      continue;
    }
    if (names.length) {
      log(c.bold(`${rel(p)}`) + c.dim(`  ← ${p.path}`));
      printDiff(unified(p.local, p.text));
      log("");
    } else {
      const { added, removed } = changes(p.local, p.text);
      log(
        `${c.yellow("changed")} ${rel(p)} ${c.dim(p.item)} ${c.green(`+${added}`)} ${c.red(`-${removed}`)}`,
      );
    }
  }
  for (const p of missing) log(`${c.green("missing")} ${rel(p)} ${c.dim(p.item)}`);
  if (!names.length)
    log(
      c.dim(
        `\nShow the lines: ${RUN} inventory <name>. Take the registry's: ${RUN} restock <name>.`,
      ),
    );
}

const GROUPS: [string, (i: RegistryItem) => boolean][] = [
  ["Core", isCore],
  ["Components", (i) => i.type === "registry:ui"],
  ["Kit", (i) => i.name.startsWith("kit-")],
];

export async function list(names: string[], flags: Flags) {
  const ctx = await context(flags, false);
  const query = names.join(" ").toLowerCase();
  const installed = ctx.saved
    ? new Set(installedItems(ctx.cwd, ctx.registry, ctx.config.paths).map((i) => i.name))
    : new Set<string>();
  const width = Math.max(...ctx.registry.items.map((i) => i.name.length));
  for (const [title, test] of GROUPS) {
    const items = ctx.registry.items.filter(
      (i) => test(i) && (!query || `${i.name} ${i.description}`.toLowerCase().includes(query)),
    );
    if (!items.length) continue;
    log(c.bold(title));
    for (const i of items)
      log(
        `  ${installed.has(i.name) ? c.green("✓") : " "} ${i.name.padEnd(width)}  ${c.dim(i.description)}`,
      );
    log("");
  }
}

export async function view(names: string[], flags: Flags) {
  if (!names.length) throw new CliError(`Name what to view, e.g. \`${RUN} sample picture\`.`);
  const ctx = await context(flags, false);
  const items = names.map((n) => resolveItems(ctx.registry, [n]).at(-1)!);
  const plans = await planFiles(ctx.cwd, ctx.src, ctx.registry, items, ctx.config.paths);
  for (const item of items) {
    log(c.bold(item.name) + c.dim(`  ${item.description}`));
    if (item.registryDependencies?.length)
      log(c.dim(`needs: ${item.registryDependencies.join(", ")}`));
    for (const p of plans.filter((x) => x.item === item.name)) {
      log(c.cyan(`\n${p.target}`));
      log(p.text ?? c.dim(`(binary, ${p.content.length} bytes)`));
    }
  }
}

export async function info(_: string[], flags: Flags) {
  const ctx = await context(flags, false);
  log(`${c.bold("project")}   ${ctx.cwd}`);
  log(`${c.bold("config")}    ${ctx.saved ? CONFIG : c.dim(`none, run ${RUN} open`)}`);
  log(`${c.bold("registry")}  ${ctx.src.base}`);
  log(`${c.bold("paths")}     ui ${ctx.config.paths.ui}, kit ${ctx.config.paths.kit}`);
  log(`${c.bold("installer")} ${packageManager(ctx.cwd)}`);
  if (ctx.saved)
    log(
      `${c.bold("installed")} ${installedItems(ctx.cwd, ctx.registry, ctx.config.paths)
        .map((i) => i.name)
        .join(", ")}`,
    );
}

export async function create(names: string[], flags: Flags) {
  const dir = names[0];
  if (!dir) throw new CliError(`Name the app's folder: ${RUN} new my-app`);
  const cwd = resolve(str(flags.cwd) ?? process.cwd());
  const target = resolve(cwd, dir);
  if (existsSync(target)) throw new CliError(`${target} already exists.`);
  const pm = str(flags.pm) ?? packageManager(cwd);
  log(`Creating a BUSY Bar app in ${target} with @busy-app/cli…`);
  const res = spawnSync("npx", generatorArgs(dir, pm, flags), {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0 || !existsSync(join(target, "package.json")))
    throw new CliError("The BUSY Bar app generator didn't finish.");
  await init(STARTER_ITEMS, { ...flags, cwd: target, yes: true });
  await writeFile(join(target, "src/main.ts"), STARTER_MAIN);
  log(`${c.green("update")} src/main.ts`);
  log(`\n${c.bold("Done.")} Next:\n  cd ${dir}\n  ${RUN} fetch picture marquee\n  ${pm} run build`);
}

export async function remove(names: string[], flags: Flags) {
  if (!names.length) throw new CliError(`Name what to toss, e.g. \`${RUN} toss picture\`.`);
  const ctx = await context(flags, true);
  const installed = installedItems(ctx.cwd, ctx.registry, ctx.config.paths);
  const items = names.map((n) => {
    const item = installed.find((i) => i.name === n.replace(/^kit\//, "kit-"));
    if (!item) throw new CliError(`${n} isn't in this app.`);
    return item;
  });
  const going = new Set(items.map((i) => i.name));
  const needed = installed.filter(
    (i) => !going.has(i.name) && (i.registryDependencies ?? []).some((d) => going.has(d)),
  );
  if (needed.length && !flags.force)
    throw new CliError(
      `${needed.map((i) => i.name).join(", ")} still need ${[...going].join(", ")}. Toss them too, or pass --force.`,
    );
  const plans = (await planFiles(ctx.cwd, ctx.src, ctx.registry, items, ctx.config.paths)).filter(
    (p) => p.status !== "new",
  );
  const edited = plans.filter((p) => p.status === "changed");
  for (const p of plans)
    log(`${c.red("delete")} ${rel(p)}${p.status === "changed" ? c.yellow("  (edited)") : ""}`);
  if (flags["dry-run"]) return;
  if (!flags.yes) {
    if (!interactive()) throw new CliError("Pass --yes to delete these files.");
    const ask = edited.length
      ? `Delete ${plans.length} file(s)? ${edited.length} of them have your edits.`
      : `Delete ${plans.length} file(s)?`;
    if (!(await confirm(ask))) return;
  }
  for (const p of plans) await rm(join(ctx.cwd, p.target), { force: true });
  log(`Tossed ${items.map((i) => i.name).join(", ")}.`);
}
