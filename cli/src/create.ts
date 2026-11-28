export const STARTER_ITEMS = ["kit-app", "text-run"];

export const STARTER_MAIN = `import { BusyBarAppClient } from "@busy-app/busy-lib";
import manifest from "./appmeta/manifest.json";
import { createApp, Key, Press } from "./kit/app";
import { Align } from "./ui/lib/elements";
import { color, typography } from "./ui/lib/theme";
import { textRun } from "./ui/text-run";

const app = createApp({ id: manifest.id, client: new BusyBarAppClient({ addr: __BUSY_ADDR__ }) });

let count = 0;

function draw() {
  return app.screen.draw(
    textRun({
      parts: [
        { text: "Hello", font: typography.title },
        { text: String(count), color: color.muted },
      ],
      x: 36,
      baseline: 11,
      gap: 4,
      align: Align.center,
    }),
  );
}

app.onWheel((delta) => {
  count += delta;
  void draw();
});

app.on(Key.ok, Press.short, () => {
  count = 0;
  void draw();
});

void draw();
`;

export function generatorArgs(dir: string, pm: string, flags: Record<string, string | boolean>) {
  const pass = ["author", "id", "name", "description", "api-version"];
  const args = ["--yes", "@busy-app/cli@latest", "create", dir, "--package-manager", pm];
  for (const k of pass) if (typeof flags[k] === "string") args.push(`--${k}`, flags[k] as string);
  if (flags.git === false) args.push("--no-git");
  if (flags.install === false) args.push("--no-install");
  return args;
}
