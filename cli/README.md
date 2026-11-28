# barback

The busy-barback/ui CLI. Like the barback who keeps a bar stocked, it makes a BUSY Bar app, brings components into it, and restocks them when there are new versions. The components become your code.

Run it with `npx`, nothing to set up. Installed with `npm install -g busy-barback-ui`, it is also `barback`.

## Commands

```bash
npx busy-barback-ui@latest new my-app          # a new app with the kit and a starter screen
npx busy-barback-ui@latest open                # set up the app you have
npx busy-barback-ui@latest fetch picture tag   # bring components and what they need
npx busy-barback-ui@latest inventory           # what differs from the registry
npx busy-barback-ui@latest inventory picture   # the lines
npx busy-barback-ui@latest restock             # the registry's version of what you have, asks first
npx busy-barback-ui@latest menu chart          # what there is
npx busy-barback-ui@latest sample sparkline    # an item's files, without bringing them
npx busy-barback-ui@latest toss marquee        # delete a component
npx busy-barback-ui@latest info                # the project and its config
```

- `new` runs the official generator (`@busy-app/cli create`), moves the app to busy-lib 1.1, brings the core and the app kit, and writes a starter `src/main.ts`. `--pm`, `--id`, `--name`, `--author`, `--description`, `--api-version`, `--no-git` and `--no-install` go to the generator.
- `fetch` asks before it replaces a file you changed; `--overwrite` takes the registry's, `--dry-run` only shows, `--all` brings everything.
- `restock` replaces your edits in the files it updates, so it shows them and asks; `--diff` prints the lines, `--yes` skips the question.
- `toss` won't delete what other components still need unless you pass `--force`, and asks first.
- Every command takes `--cwd`, `--ref` (a branch or tag) and `--registry` (a URL or a local checkout).

## barback.json

```json
{
  "$schema": "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/master/cli/schema.json",
  "registry": "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/{ref}",
  "ref": "master",
  "paths": { "ui": "src/ui", "kit": "src/kit" }
}
```

Pin `ref` to a tag to restock on your own schedule. `paths` moves components and the kit; imports between the files are rewritten to match. Animations always go to `src/animations`, where the app loads them from.

## Development

```bash
bun run build                                                # dist/index.js
bun test tests
node dist/index.js fetch tag --registry .. --cwd ../../my-app   # try against this checkout
```

Publishing: bump `version`, then push a `cli-v<version>` tag. The workflow checks the tag against the version, tests, builds and publishes to npm.
