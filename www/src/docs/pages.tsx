import { CodeBlock } from "@/components/code-block";
import { ComponentPreview } from "@/components/component-preview";
import { A, Code, H1, H2, Lead, P, Ul } from "@/components/prose";
import { GITHUB } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BarDisplay } from "@/display/bar-display";
import { example } from "@/examples";
import { href } from "@/lib/router";
import { items, source } from "@/lib/registry";
import { color, status } from "@ui/lib/theme";
import { COMPONENTS, docPath } from "./components";

export function Home() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
      <section className="flex flex-col items-center gap-4 py-16 text-center sm:py-20">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Build your BUSY Bar app UI
        </h1>
        <p className="max-w-2xl text-lg text-balance text-muted-foreground">
          Components for the 72x16 display of BUSY Bar apps. Copy them into your app and change them
          there.
        </p>
        <div className="mt-2 flex gap-2">
          <Button asChild>
            <a href={href("/docs")}>Get Started</a>
          </Button>
          <Button asChild variant="outline">
            <a href={href("/docs/components/picture")}>View Components</a>
          </Button>
        </div>
      </section>
      {[false, true].map((chart) => (
        <div key={String(chart)} className="space-y-4 pb-16 last:pb-24">
          <h2 className="text-xl font-semibold tracking-tight">
            {chart ? "Charts" : "Components"}
          </h2>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COMPONENTS.filter((c) => c.preview && !!c.chart === chart).map((c) => {
              const ex = example(c.preview!);
              return (
                <a
                  key={c.slug}
                  href={href(docPath(c))}
                  className="group flex flex-col overflow-hidden rounded-xl border transition-colors hover:border-foreground/20"
                >
                  <div className="flex h-44 items-center justify-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-6">
                    <BarDisplay
                      draw={ex.draw}
                      scale={ex.side === "back" ? 1.35 : 3}
                      side={ex.side}
                    />
                  </div>
                  <div className="border-t px-4 py-3">
                    <div className="text-sm font-medium">{c.title}</div>
                    <div className="text-sm text-muted-foreground">{c.description}</div>
                  </div>
                </a>
              );
            })}
          </section>
        </div>
      ))}
    </div>
  );
}

export function Introduction() {
  return (
    <>
      <div className="space-y-2">
        <H1>Introduction</H1>
        <Lead>Components for BUSY Bar apps. Copy them into your app and change them there.</Lead>
      </div>
      <P>
        You copy a component's code into your app, by hand or with the{" "}
        <A href={href("/docs/cli")}>CLI</A>, and it becomes part of your app: change it, extend it,
        delete what you don't need.
      </P>
      <P>
        Every component is a function that takes one props object and returns the bar's display
        elements. You send them to the bar with <Code>createScreen</Code>.
      </P>
      <H2>What's included</H2>
      <Ul>
        <li>
          <strong>Components</strong> for the front display, from pictures and avatars to marquees,
          pickers, overlays and effects, and a few that also draw on the back display.
        </li>
        <li>
          <strong>Charts</strong>: sparklines, bars, heatmaps, timelines, rings, pies and legends.
        </li>
        <li>
          <strong>App kit</strong>: buttons and the wheel, navigation, polling, network, settings
          and storage, so an app starts from its own logic.
        </li>
        <li>
          <strong>Blocks</strong>, whole screens built from the components, to copy and change.
        </li>
        <li>
          <strong>Screen</strong>, which sends only the elements that changed and switches screens
          in one request.
        </li>
        <li>
          <strong>Theme</strong>, one file with colors, statuses, layout, layers and motion.
        </li>
        <li>
          <strong>Animations</strong>, prebuilt for the default theme, and the builder to make your
          own.
        </li>
      </Ul>
      <H2>Previews</H2>
      <P>
        Every preview on this site is drawn by the components themselves, in the bar's own fonts,
        and checked pixel by pixel against the BUSY Bar emulator.
      </P>
    </>
  );
}

export function Installation() {
  return (
    <>
      <div className="space-y-2">
        <H1>Installation</H1>
        <Lead>Copy the files into your BUSY Bar app.</Lead>
      </div>
      <H2>With the CLI</H2>
      <P>
        The quickest way: the <A href={href("/docs/cli")}>CLI</A> makes a new app with the kit, or
        sets up the one you have, and copies components with everything they need.
      </P>
      <CodeBlock
        lang="bash"
        className="mt-4"
        code={`npx busy-barback-ui@latest new my-app\n# or, in an app you have\nnpx busy-barback-ui@latest open`}
      />
      <P>The rest of this page does the same by hand.</P>
      <H2>Create an app</H2>
      <P>
        Start from the BUSY Bar app template or <Code>busy-emulator create my-app</Code>, and make
        sure it uses busy-lib 1.1 or newer.
      </P>
      <CodeBlock lang="bash" className="mt-4" code="npm install @busy-app/busy-lib@^1.1.0-rc.2" />
      <H2>Copy the core</H2>
      <P>
        Every component needs <Code>src/ui/lib</Code>. Copy it from the{" "}
        <A href={`${GITHUB}/tree/master/src/ui/lib`}>repository</A>, keeping the paths:
      </P>
      <CodeBlock
        lang="text"
        className="mt-4"
        code={items
          .filter((i) => i.files.every((f) => f.path.startsWith("src/ui/lib/")))
          .flatMap((i) => i.files.map((f) => f.target))
          .join("\n")}
      />
      <H2>Fonts</H2>
      <P>
        Components measure text with busy-lib. <Code>font-width.ts</Code> loads the metrics of the
        theme's fonts: small, tiny and bold; <Code>fit-text.ts</Code> adds extra_large. Each font
        takes about 9 KiB of the app's 128 KiB heap, and global about 60 KiB, so register only the
        fonts you measure:
      </P>
      <CodeBlock
        className="mt-4"
        code={`import { registerFontMaps } from "@busy-app/busy-lib"
import { large } from "@busy-app/busy-lib/fonts"

registerFontMaps(large)`}
      />
      <H2>Add components</H2>
      <P>
        Pick a component from the sidebar and copy its files. Each page lists what else it needs,
        and <A href={`${GITHUB}/blob/master/registry.json`}>registry.json</A> has the same list for
        tools.
      </P>
      <H2>Draw</H2>
      <CodeBlock
        className="mt-4"
        code={`import { BusyBarAppClient } from "@busy-app/busy-lib"
import manifest from "./appmeta/manifest.json"
import { createScreen } from "./ui/lib/screen"
import { Status } from "./ui/lib/theme"
import { Picture, picture, pictureOf } from "./ui/picture"

const client = new BusyBarAppClient({ addr: __BUSY_ADDR__ })
const screen = createScreen(manifest.id, client)

await screen.draw([
  ...picture({ picture: pictureOf(user.avatar, Picture.loading), status: Status.online }),
])`}
      />
    </>
  );
}

function Swatches({ colors }: { colors: Record<string, string> }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Object.entries(colors).map(([name, value]) => (
        <div key={name} className="flex items-center gap-3 rounded-lg border p-2">
          <div
            className="size-9 shrink-0 rounded-md ring-1 ring-black/10"
            style={{ background: value.slice(0, 7) }}
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{name}</div>
            <div className="font-mono text-xs text-muted-foreground">{value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Theming() {
  return (
    <>
      <div className="space-y-2">
        <H1>Theming</H1>
        <Lead>One file for colors, statuses, layout, layers and motion.</Lead>
      </div>
      <P>
        Components take their default colors, fonts, positions and layers from{" "}
        <Code>src/ui/lib/theme.ts</Code>. Change a value there and every component follows.
      </P>
      <H2>Colors</H2>
      <P>
        Colors are <Code>#RRGGBBAA</Code>, the format the bar takes.
      </P>
      <Swatches colors={color} />
      <H2>Status</H2>
      <P>
        Status dot colors. Add your own, then rebuild the animations to get its{" "}
        <Code>dot_&lt;name&gt;.anim</Code>.
      </P>
      <Swatches colors={status} />
      <H2>Layout</H2>
      <P>
        <Code>grid</Code> places the picture (blue), the two text lines (green, capitals only) and
        the scroll arrows (orange).
      </P>
      <ComponentPreview name="theme-grid" />
      <H2>Source</H2>
      <CodeBlock
        title="src/ui/lib/theme.ts"
        code={source("src/ui/lib/theme.ts") ?? ""}
        className="mt-4"
      />
    </>
  );
}

export function Animations() {
  return (
    <>
      <div className="space-y-2">
        <H1>Animations</H1>
        <Lead>Native .anim files, drawn in TypeScript and played by the firmware.</Lead>
      </div>
      <P>
        The bar plays an <Code>.anim</Code> on its own at a steady frame rate. Your app sends the
        file's name once, and the firmware draws every frame.
      </P>
      <ComponentPreview name="anim-gallery" />
      <H2>Build</H2>
      <P>
        Status dots and skeletons are generated from the theme. Rebuild them after changing it.
        Requires <A href="https://bun.sh">Bun</A>, <A href="https://docs.astral.sh/uv">uv</A> and{" "}
        <Code>zip</Code>.
      </P>
      <CodeBlock lang="bash" className="mt-4" code="bun tools/anims/index.ts" />
      <H2>Your own</H2>
      <P>
        Draw each frame on a canvas. <Code>p</Code> goes from 0 to 1 over one loop.
      </P>
      <CodeBlock
        title="tools/anims/index.ts"
        className="mt-4"
        code={`const pulse: AnimSpec = {
  name: "pulse",
  w: 14,
  h: 14,
  fps: 25,
  frames: 50,
  mode: "argb8888",
  draw: (c, p) => {
    const r = 3 + Math.round(3 * Math.sin(Math.PI * p))
    c.rect(7 - r, 7 - r, r * 2, r * 2, "#57CBDE")
  },
}

await buildAnims([...skeletonAnims(), ...statusDotAnims(), pulse], out, cache)`}
      />
      <P>
        Then draw it with <Code>anim("pulse", "pulse", x, y, layer.picture)</Code> or as a list row
        picture: <Code>{'Picture.anim("pulse")'}</Code>.
      </P>
    </>
  );
}

const run = (args: string) => `npx busy-barback-ui@latest ${args}`;

export function Cli() {
  return (
    <>
      <div className="space-y-2">
        <H1>CLI</H1>
        <Lead>
          barback is the helper behind the bar: it makes an app, brings components into it, and
          restocks them when there are new versions.
        </Lead>
      </div>
      <P>
        Run the commands below with <Code>npx</Code>, nothing to set up. Installed with{" "}
        <Code>npm install -g busy-barback-ui</Code>, the CLI is also <Code>barback</Code>.
      </P>
      <H2>new</H2>
      <P>
        Makes a BUSY Bar app with the official generator, <Code>@busy-app/cli create</Code>, then
        moves it to busy-lib 1.1, copies the core and the app kit, and writes a starter screen that
        the wheel and OK drive.
      </P>
      <CodeBlock lang="bash" className="mt-4" code={run("new my-app")} />
      <P>
        <Code>--pm</Code> picks npm, pnpm, yarn or bun. <Code>--id</Code>, <Code>--name</Code>,{" "}
        <Code>--author</Code>, <Code>--description</Code>, <Code>--api-version</Code>,{" "}
        <Code>--no-git</Code> and <Code>--no-install</Code> go to the generator; what you leave out
        it asks for.
      </P>
      <H2>open</H2>
      <P>
        In an app you have: writes <Code>barback.json</Code>, copies the core into{" "}
        <Code>src/ui/lib</Code> and installs busy-lib 1.1 if the app has an older one.
      </P>
      <CodeBlock lang="bash" className="mt-4" code={run("open")} />
      <P>
        <Code>--ui</Code> and <Code>--kit</Code> put components and the kit somewhere else; imports
        between them are rewritten to match.
      </P>
      <H2>fetch</H2>
      <P>Brings components and everything they need: the core, other components, animations.</P>
      <CodeBlock lang="bash" className="mt-4" code={run("fetch picture marquee kit-app")} />
      <P>
        <Code>fetch</Code> asks before it replaces a file you changed, and keeps your version if you
        say no. <Code>--overwrite</Code> takes the registry's, <Code>--dry-run</Code> only shows
        what would happen, <Code>--all</Code> brings everything.
      </P>
      <H2>inventory</H2>
      <P>Lists the files that differ from the registry. Name a component to see the lines.</P>
      <CodeBlock
        lang="bash"
        className="mt-4"
        code={`${run("inventory")}\n${run("inventory picture")}`}
      />
      <H2>restock</H2>
      <P>
        Takes the registry's version of what you have, everything or the components you name, and
        copies anything new they now need. It shows what changes and asks first, since it replaces
        your edits in those files.
      </P>
      <CodeBlock
        lang="bash"
        className="mt-4"
        code={`${run("restock --diff")}\n${run("restock picture --yes")}`}
      />
      <H2>menu and sample</H2>
      <P>
        <Code>menu</Code> shows everything in the registry with a mark on what you have, filtered by
        an optional query. <Code>sample</Code> prints an item's files without bringing them.
      </P>
      <CodeBlock
        lang="bash"
        className="mt-4"
        code={`${run("menu chart")}\n${run("sample sparkline")}`}
      />
      <H2>toss</H2>
      <P>
        Deletes components from the app. It won't toss what other components still need unless you
        pass <Code>--force</Code>, and asks first, saying which files have your edits.
      </P>
      <CodeBlock lang="bash" className="mt-4" code={run("toss marquee")} />
      <H2>barback.json</H2>
      <P>
        Where components come from and where they go. Pin <Code>ref</Code> to a tag to update on
        your own schedule; point <Code>registry</Code> at a local checkout to try your own changes.
      </P>
      <CodeBlock
        lang="json"
        className="mt-4"
        code={`{
  "$schema": "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/master/cli/schema.json",
  "registry": "https://raw.githubusercontent.com/nezdemkovski/busy-barback-ui/{ref}",
  "ref": "master",
  "paths": { "ui": "src/ui", "kit": "src/kit" }
}`}
      />
    </>
  );
}
