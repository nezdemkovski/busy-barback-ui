import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "../src/args";
import { unified } from "../src/diff";
import { rewriteImports, targetOf } from "../src/paths";
import { missingDependencies } from "../src/project";
import { resolveItems, source } from "../src/registry";

const REPO = join(import.meta.dir, "../..");
const CLI = join(import.meta.dir, "../src/index.ts");

describe("args", () => {
  test("flags, short flags, values and negations", () => {
    const a = parseArgs([
      "add",
      "picture",
      "tag",
      "-yo",
      "--cwd",
      "app",
      "--ref=v1",
      "--no-install",
    ]);
    expect(a.command).toBe("add");
    expect(a.positionals).toEqual(["picture", "tag"]);
    expect(a.flags).toEqual({ yes: true, overwrite: true, cwd: "app", ref: "v1", install: false });
  });
});

const known = (p: string) => ["src/ui/lib/screen.ts", "src/kit/app.ts"].includes(p);

describe("paths", () => {
  const paths = { ui: "src/components/bar", kit: "lib/kit" };

  test("targets follow the configured folders", () => {
    expect(targetOf({ path: "", type: "", target: "src/ui/lib/theme.ts" }, paths)).toBe(
      "src/components/bar/lib/theme.ts",
    );
    expect(targetOf({ path: "", type: "", target: "src/kit/app.ts" }, paths)).toBe(
      "lib/kit/app.ts",
    );
    expect(targetOf({ path: "", type: "", target: "src/animations/a.anim" }, paths)).toBe(
      "src/animations/a.anim",
    );
  });

  test("imports between registry files are rewritten, others kept", () => {
    const code = `import { createScreen } from "../ui/lib/screen";\nimport x from "./local";\nimport type { App } from "./app";`;
    expect(rewriteImports(code, "src/kit/poll.ts", "lib/kit/poll.ts", paths, known)).toBe(
      `import { createScreen } from "../../src/components/bar/lib/screen";\nimport x from "./local";\nimport type { App } from "./app";`,
    );
  });
});

describe("diff", () => {
  test("shows changed lines with context", () => {
    expect(unified("a\nb\nc", "a\nB\nc", 1)).toEqual([" a", "-b", "+B", " c"]);
    expect(unified("same", "same")).toEqual([]);
  });
});

describe("dependencies", () => {
  test("missing or too old", () => {
    const pkg = { dependencies: { "@busy-app/busy-lib": "^0.21.1" } };
    expect(missingDependencies(pkg, ["@busy-app/busy-lib@^1.1.0-rc.2"])).toEqual([
      "@busy-app/busy-lib@^1.1.0-rc.2",
    ]);
    expect(
      missingDependencies({ dependencies: { "@busy-app/busy-lib": "^1.2.0" } }, [
        "@busy-app/busy-lib@^1.1.0",
      ]),
    ).toEqual([]);
  });
});

describe("registry", () => {
  test("resolves dependencies before what needs them", async () => {
    const registry = await source(REPO).registry();
    const names = resolveItems(registry, ["picture"]).map((i) => i.name);
    expect(names.at(-1)).toBe("picture");
    expect(names.indexOf("theme")).toBeLessThan(names.indexOf("picture"));
    expect(() => resolveItems(registry, ["nope"])).toThrow();
  });
});

const run = (cwd: string, ...args: string[]) =>
  Bun.spawnSync(["bun", CLI, ...args, "--registry", REPO, "--no-install"], {
    cwd,
    env: { ...process.env, NO_COLOR: "1" },
  });

describe("end to end", () => {
  test("init, add, diff, update", async () => {
    const dir = await mkdtemp(join(tmpdir(), "barback-cli-"));
    await writeFile(join(dir, "package.json"), JSON.stringify({ name: "t" }));
    expect(run(dir, "init").exitCode).toBe(0);
    expect(existsSync(join(dir, "barback.json"))).toBe(true);
    expect(existsSync(join(dir, "src/ui/lib/theme.ts"))).toBe(true);
    const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf8"));
    expect(pkg.dependencies["@busy-app/busy-lib"]).toStartWith("^1.");

    expect(run(dir, "add", "tag").exitCode).toBe(0);
    const file = join(dir, "src/ui/tag.ts");
    const original = await readFile(file, "utf8");
    await writeFile(file, original.replace("radius = 2", "radius = 3"));

    expect(run(dir, "diff").stdout.toString()).toContain("src/ui/tag.ts");
    run(dir, "add", "tag");
    expect(await readFile(file, "utf8")).toContain("radius = 3");
    expect(run(dir, "update").exitCode).toBe(1);
    expect(run(dir, "update", "--yes").exitCode).toBe(0);
    expect(await readFile(file, "utf8")).toBe(original);
    expect(run(dir, "diff").stdout.toString()).toContain("Everything matches");
  });
});

describe("barback words", () => {
  test("themed commands and their plain aliases do the same", async () => {
    const dir = await mkdtemp(join(tmpdir(), "barback-words-"));
    await writeFile(join(dir, "package.json"), JSON.stringify({ name: "t" }));
    expect(run(dir, "open").exitCode).toBe(0);
    expect(run(dir, "fetch", "tag").exitCode).toBe(0);
    expect(existsSync(join(dir, "src/ui/tag.ts"))).toBe(true);
    expect(run(dir, "menu").stdout.toString()).toContain("✓ tag");
    expect(run(dir, "list").stdout.toString()).toContain("✓ tag");
    expect(run(dir, "inventory").stdout.toString()).toContain("Everything matches");
    expect(run(dir, "sample", "tag").stdout.toString()).toContain("src/ui/tag.ts");
    expect(run(dir, "restock").stdout.toString()).toContain("Up to date");
  });

  test("toss deletes a component, not what others still need", async () => {
    const dir = await mkdtemp(join(tmpdir(), "barback-toss-"));
    await writeFile(join(dir, "package.json"), JSON.stringify({ name: "t" }));
    run(dir, "open");
    run(dir, "fetch", "picture");
    expect(run(dir, "toss", "skeleton", "--yes").exitCode).toBe(1);
    expect(existsSync(join(dir, "src/ui/skeleton.ts"))).toBe(true);
    expect(run(dir, "toss", "picture").exitCode).toBe(1);
    expect(run(dir, "toss", "picture", "--yes").exitCode).toBe(0);
    expect(existsSync(join(dir, "src/ui/picture.ts"))).toBe(false);
    expect(run(dir, "remove", "skeleton", "--yes").exitCode).toBe(0);
    expect(existsSync(join(dir, "src/animations/skeleton_picture.anim"))).toBe(false);
  });
});
