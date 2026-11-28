export type Args = {
  command: string;
  positionals: string[];
  flags: Record<string, string | boolean>;
};

const SHORT: Record<string, string> = {
  y: "yes",
  o: "overwrite",
  c: "cwd",
  a: "all",
  s: "silent",
  f: "force",
  h: "help",
  v: "version",
};

const VALUED = new Set([
  "cwd",
  "ref",
  "registry",
  "ui",
  "kit",
  "pm",
  "author",
  "id",
  "name",
  "description",
  "api-version",
]);

export function parseArgs(argv: string[]): Args {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const [rawKey, inline] = a.slice(2).split("=", 2) as [string, string | undefined];
      if (rawKey.startsWith("no-")) {
        flags[rawKey.slice(3)] = false;
        continue;
      }
      if (inline !== undefined) flags[rawKey] = inline;
      else if (VALUED.has(rawKey) && i + 1 < argv.length) flags[rawKey] = argv[++i]!;
      else flags[rawKey] = true;
    } else if (a.startsWith("-") && a.length > 1) {
      for (const ch of a.slice(1)) {
        const key = SHORT[ch] ?? ch;
        flags[key] = VALUED.has(key) && i + 1 < argv.length ? argv[++i]! : true;
      }
    } else positionals.push(a);
  }
  return { command: positionals.shift() ?? "", positionals, flags };
}
