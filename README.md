# busy-barback/ui

[![Barback UI — 30+ UI components, app helpers, and a CLI for BUSY Bar apps](docs/barback-banner.png)](https://busy-barback-ui.vercel.app/)

Components for BUSY Bar apps, made for the 72x16 front display, with a few for the 160x80 back display. You copy their code into your app and change it there.

## Apps using Barback UI

- [Play, damn it!](https://github.com/nezdemkovski/busy-bar-playdamnit) — Steam status, online friends, and wishlist deals on BUSY Bar.

## Installation

With barback, the [CLI](./cli), which brings a component with everything it needs and restocks it when there is a new version:

```bash
npx busy-barback-ui@latest new my-app          # a new app with the kit
npx busy-barback-ui@latest open                # or set up the app you have
npx busy-barback-ui@latest fetch picture marquee
npx busy-barback-ui@latest inventory           # what differs from the registry
npx busy-barback-ui@latest restock             # take the new versions
```

It is [`busy-barback-ui`](https://www.npmjs.com/package/busy-barback-ui) on npm.

Or copy the files you need into your app by hand. Paths in this repo match the paths in your app:

```
src/ui/lib/       theme, screen, elements, font-width
src/ui/           components
src/animations/   prebuilt animations for the default theme
tools/anims/      animation builder
```

Every component depends on `src/ui/lib`, and the screen helper on [busy-lib](https://www.npmjs.com/package/@busy-app/busy-lib) 1.1 or newer (`@busy-app/busy-lib@^1.1.0-rc.2`). See [`registry.json`](./registry.json) for each component's files and dependencies.

## Usage

Components are primitives. You place them; a screen is your own composition.

```ts
import { BusyBarAppClient } from "@busy-app/busy-lib";
import manifest from "./appmeta/manifest.json";
import { createScreen } from "./ui/lib/screen";
import { grid, Status } from "./ui/lib/theme";
import { marquee, marqueeMask } from "./ui/marquee";
import { Picture, picture, pictureOf } from "./ui/picture";
import { scrollArrows } from "./ui/scroll";

const client = new BusyBarAppClient({ addr: __BUSY_ADDR__ });
const screen = createScreen(manifest.id, client);

await screen.draw([
  marqueeMask({ x: grid.text.x }),
  ...picture({ picture: pictureOf(friend.avatar, Picture.loading), status: Status.online }),
  marquee({
    id: "name",
    text: friend.name,
    x: grid.text.x,
    y: grid.line[0].y,
    width: grid.text.width,
    t,
  }),
  ...scrollArrows({ index, count: friends.length }),
]);
```

## Components

| Component                              | Description                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `avatar`, `avatarRow`                  | Small avatars: one, a row, or an overlapping stack, with an optional status dot.                                                |
| `banner`, `confirm`, `scrim`           | Things that sit on top: a banner, a scrim that dims what is beneath, and a yes-or-no question answered with OK and Back.        |
| `barChart`, `BarLayout`                | Columns or lying-down bars, stacked, grouped or dipping below zero, with a pin marking the selected one.                        |
| `bigText`, `bigTextSize`               | Lettering bigger than any built-in font: the extra large face scaled up, for the front or the back display.                     |
| `box`                                  | A rectangle with everything the firmware paints natively: solid or gradient fill, outlines, rounded corners.                    |
| `burst`, `confetti`, `sparkles`        | A burst, confetti or sparkles for a second or two.                                                                              |
| `clock`                                | Hours and minutes with a colon between them, built so a blink resends only the colon.                                           |
| `countdown`                            | A timer the bar keeps by itself in its own 3x5 digits, counting down to a moment or up from one.                                |
| `dayTimeline`                          | A day, or any stretch of time, as a strip: blocks for events, a line for now, ticks underneath.                                 |
| `delta`                                | An arrow and the change beside it: ▲ in green when it is up, ▼ in red when it is down.                                          |
| `divider`                              | A hairline between groups, across or down, or a rule with a label in the middle ("—— EDIT ——").                                 |
| `fitText`, `fitFont`, `truncate`       | Text that picks the largest font it fits in, and trims itself with .. when none will do.                                        |
| `focusRing`                            | A rounded 1 px outline that shows what is selected.                                                                             |
| `heatmap`                              | A grid of cells shaded by level, drawn as a single element.                                                                     |
| `legend`                               | Colored squares with names for the series of a chart.                                                                           |
| `loader`                               | The firmware's own 8x8 spinner with a word beside it, matching what the bar shows while an app starts.                          |
| `marquee`, `marqueeMask`               | Text too long for its box, slid along by your app or handed to the firmware to scroll.                                          |
| `odometer`, `rollValue`                | Digits that roll into a new value, or a number that eases up to it.                                                             |
| `pager`, `segmentBar`                  | Pips for pages or steps, or a segmented bar that fills up to where you are.                                                     |
| `picture`                              | The square on the left: an image, an animation, a skeleton while loading, or an empty box.                                      |
| `progress`                             | A bar that fills: thin or framed, across or upright, reversed or in a gradient.                                                 |
| `ringGauge`, `pie`                     | A ring that fills toward a value, and a pie or donut split into a few parts.                                                    |
| `scrollArrows`, `step`, `within`       | A position that stops at both ends, plus the arrows hinting there is more.                                                      |
| `segmented`                            | A row of options with one chosen, marked by a plate, a ring or an underline.                                                    |
| `skeleton`                             | A pulsing placeholder for loading content, shaped like what it stands in for.                                                   |
| `sparkline`                            | A line chart packed into one image: areas and gradients, steps, several or stacked series, dots, a cursor and a reference line. |
| `sprite`, `spriteFrame`                | Pixel art drawn from a palette and rows of letters, with frames and a mirror.                                                   |
| `statusDot`, `statusDotAt`             | A status dot: small and outlined (2x2), or regular and pulsing (6x6).                                                           |
| `stepper`, `stepValue`                 | A number you dial up and down with the wheel, with arrows that fade at the limits.                                              |
| `tag`                                  | A short label on a tinted plate, centered on its letters.                                                                       |
| `textBlock`, `wrapText`                | Longer text, wrapped by the font's real glyph widths and shown a few lines at a time while the wheel scrolls.                   |
| `textRun`, `valueUnit`                 | Several texts on one baseline in different fonts, their capitals lined up at the bottom.                                        |
| `wheelPicker`                          | A list that turns like a drum under the wheel: the chosen item in the middle, its neighbours fading out.                        |
| `withFreshness`, `dim`, `offlineBadge` | Fades stale data and marks data that failed to load with a red cross.                                                           |
| `createScreen`                         | Draws a screen by sending only what changed, and swaps screens in a single request.                                             |

## Blocks

Whole screens built from the components are on the docs site: a person row, a loading row, online friends, a progress row, a detail card. Copy one into your app and change it.

## Theming

Colors, statuses, layout, layers and motion live in [`src/ui/lib/theme.ts`](./src/ui/lib/theme.ts). Components read everything from it.

Animations are generated from the theme. Rebuild them after changing a status color or a skeleton size:

```sh
bun tools/anims/index.ts
```

Requires [Bun](https://bun.sh), [uv](https://docs.astral.sh/uv) and `zip`.

## Docs

The docs site in [`www`](./www) previews every component and block on a simulated display, drawn by the components themselves with the bar's fonts.

```sh
cd www && bun install && bun dev
```

## Props

Every component takes one props object and everything about it is a prop: position (`x`, `y`, and `align` where it means something), size, colors, font, layer (`z`) and an id prefix (`key`). Defaults come from the theme, so `picture({ picture, status: Status.online })` just works and `avatarRow({ avatars, x: 71, align: Align.end })` puts the row on the right. Each component's page on the docs site lists its props.

## Notes

- **Constants.** Fonts, statuses, skeleton shapes and pictures have typed constants: `Font.small`, `Status.online`, `SkeletonShape.lineLong`, `Picture.loading`. They are plain `as const` objects.

- **Ids.** An element id can't change its type. Pass `key` to prefix a component's ids when you use it twice on one screen.
- **Network.** The bar's web server stalls when a draw and a request run together. Wait for `screen.idle()` before a request.
