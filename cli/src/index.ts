#!/usr/bin/env node
import pkg from "../package.json";
import { parseArgs } from "./args";
import { add, CliError, create, diff, info, init, list, remove, update, view } from "./commands";
import { c, setSilent } from "./io";

const HELP = `${c.bold("barback")} ${pkg.version}: brings busy-barback/ui components to your BUSY Bar app.

${c.bold("Usage")}
  barback <command> [options]

${c.bold("Commands")}
  new <dir>             a BUSY Bar app with the kit and a starter screen      ${c.dim("alias: create")}
  open [items...]       set up barback.json and bring the core                ${c.dim("alias: init")}
  fetch <items...>      bring components and everything they need             ${c.dim("alias: add")}
  restock [items...]    the registry's version of what you have (all of it)   ${c.dim("alias: update")}
  inventory [items...]  what differs from the registry; line by line if named ${c.dim("alias: diff")}
  menu [query]          everything there is, ✓ for what you have              ${c.dim("alias: list, search")}
  sample <items...>     show an item's files without bringing them            ${c.dim("alias: view")}
  toss <items...>       delete components from this app                       ${c.dim("alias: remove")}
  info                  the project, its config and the registry it uses

${c.bold("Options")}
  -c, --cwd <dir>       the app's folder (default: here)
  -y, --yes             don't ask
  -o, --overwrite       fetch: replace files that differ from the registry
  -a, --all             fetch: everything
  -f, --force           open: write barback.json again; toss: even if others need it
  --dry-run             show what would change, change nothing
  --diff                restock: print the lines that change
  --ref <ref>           a git branch or tag of the registry (default: barback.json's ref)
  --registry <url>      a registry URL or a local busy-barback-ui checkout
  --ui <dir>            open: where components go (default: src/ui)
  --kit <dir>           open: where the app kit goes (default: src/kit)
  --no-install          add packages to package.json without installing them
  --pm <name>           new: npm, pnpm, yarn or bun
  -s, --silent          print nothing but errors
  -h, --help            this help
  -v, --version         the version
`;

const COMMANDS = {
  new: create,
  create,
  open: init,
  init,
  fetch: add,
  add,
  restock: update,
  update,
  inventory: diff,
  diff,
  menu: list,
  list,
  search: list,
  sample: view,
  view,
  toss: remove,
  remove,
  info,
};

async function main() {
  const { command, positionals, flags } = parseArgs(process.argv.slice(2));
  if (flags.version) return console.log(pkg.version);
  if (!command || flags.help) return console.log(HELP);
  const run = COMMANDS[command as keyof typeof COMMANDS];
  if (!run) throw new CliError(`Unknown command ${command}. Run barback --help.`);
  setSilent(flags.silent === true);
  await run(positionals, flags);
}

main().catch((err: unknown) => {
  console.error(
    c.red(
      err instanceof CliError
        ? err.message
        : err instanceof Error
          ? process.env.BARBACK_DEBUG
            ? (err.stack ?? err.message)
            : err.message
          : String(err),
    ),
  );
  process.exit(1);
});
