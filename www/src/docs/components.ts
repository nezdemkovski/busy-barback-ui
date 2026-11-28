import API from "./api.json";

export type Prop = {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
};
const api = API as Record<string, Prop[]>;

export type ComponentDoc = {
  slug: string;
  title: string;
  description: string;
  registry: string;
  preview?: string;
  usage: { imports: string; code: string };
  examples?: { title: string; name: string; text?: string }[];
  notes?: string[];
  api?: { name: string; props: string }[];
  chart?: boolean;
};

export const propsOf = (type: string): Prop[] => (type in api ? api[type]! : []);

export const COMPONENTS: ComponentDoc[] = [
  {
    slug: "avatar",
    title: "Avatar",
    description: "Small avatars: one, a row, or an overlapping stack, with an optional status dot.",
    registry: "avatar",
    preview: "avatar-demo",
    usage: {
      imports: `import { avatar, avatarRow, avatarStack } from "./ui/avatar"`,
      code: `avatar({ image: friend.face, x: 18, y: 8 })\navatarRow({ avatars: friends.map((f) => ({ image: f.face })) })\navatarStack({ avatars: friends.map((f) => ({ image: f.face })), radius: 2 })`,
    },
    examples: [
      {
        title: "With a status",
        name: "avatar-status",
        text: "Pass `status` to put a status dot in the corner.",
      },
      { title: "Row", name: "avatar-row-demo" },
      {
        title: "Rounded",
        name: "avatar-rounded",
        text: "`radius` softens the corners with a mask painted in `maskColor`.",
      },
      {
        title: "Stack",
        name: "avatar-stack-demo",
        text: "Each face is cut from the next by a ring of background. Past `max`, the rest become `+N`.",
      },
      {
        title: "Big stack, from the right",
        name: "avatar-stack-big",
        text: "`align: Align.end` grows the stack leftward from `x`; `front: Align.end` brings the last face forward.",
      },
      { title: "Right-aligned row", name: "avatar-row-end" },
      { title: "Loading", name: "avatar-row-skeleton" },
      {
        title: "Loading, big avatars",
        name: "avatar-row-skeleton-big",
        text: "Set `size` so the placeholders match the avatars they stand in for.",
      },
    ],
    api: [
      { name: "avatar", props: "AvatarProps" },
      { name: "avatarRow", props: "AvatarRowProps" },
      { name: "avatarStack", props: "AvatarStackProps" },
      { name: "avatarRowSkeleton", props: "AvatarRowSkeletonProps" },
    ],
  },
  {
    slug: "bar-chart",
    chart: true,
    title: "Bar Chart",
    description: "Columns, each in its own color, with a pin marking the selected one.",
    registry: "bar-chart",
    preview: "bar-chart-demo",
    usage: {
      imports: `import { barChart } from "./ui/bar-chart"`,
      code: `barChart({ values: temps, x: 0, y: 7, height: 9, color: (t) => heat(t), selected: hour })`,
    },
    examples: [
      {
        title: "Horizontal",
        name: "bar-chart-horizontal",
        text: "`orientation: Orientation.horizontal` lays the bars down, growing right from `x`; `height` becomes the longest bar's length.",
      },
      {
        title: "Stacked",
        name: "bar-chart-stacked",
        text: "Pass an array as a value and its parts stack up, colored from `colors`.",
      },
      {
        title: "Grouped",
        name: "bar-chart-grouped",
        text: "`layout: BarLayout.grouped` stands the parts side by side.",
      },
      {
        title: "Negative",
        name: "bar-chart-negative",
        text: "Values under zero hang below the zero line in `negativeColor`; `baselineColor` draws that line.",
      },
    ],
    api: [{ name: "barChart", props: "BarChartProps" }],
  },
  {
    slug: "big-text",
    title: "Big Text",
    description:
      "Lettering bigger than any built-in font: the extra large face, scaled up pixel for pixel.",
    registry: "big-text",
    preview: "big-text-demo",
    usage: {
      imports: `import { bigText } from "./ui/big-text"`,
      code: `bigText({ text: "ON AIR", x: 36, y: 3, align: Align.center, outlineColor: color.background })\nbigText({ text: clock, x: 74, y: 15, scale: 5, align: Align.center, side: Side.back })`,
    },
    examples: [
      {
        title: "On the back display",
        name: "big-text-back",
        text: "`scale` multiplies every pixel; `side: Side.back` sends the text to the 160x80 back display, which renders 16 shades of grey.",
      },
    ],
    notes: [
      "Every character is a separate cached image, so a ticking clock resends only the digits that changed.",
      "`outlineColor` traces a 1 px edge around the letters to keep them readable over pictures and gradients.",
      "Only `scale: 1` fits the front display; larger scales are meant for the back.",
    ],
    api: [{ name: "bigText", props: "BigTextProps" }],
  },
  {
    slug: "box",
    title: "Box",
    description:
      "A rectangle with everything the firmware paints natively: gradients, outlines and rounded corners.",
    registry: "box",
    preview: "box-demo",
    usage: {
      imports: `import { box, Fill } from "./ui/box"`,
      code: `box({ x: 1, y: 1, width: 16, height: 14, color: color.success, to: color.info })`,
    },
    notes: [
      "Rounded corners come anti-aliased from the firmware. Rectangles ignore `opacity`, so reach for a color with alpha instead.",
    ],
    api: [{ name: "box", props: "BoxProps" }],
  },
  {
    slug: "celebration",
    title: "Celebration",
    description: "A burst, confetti or sparkles for a second or two.",
    registry: "celebration",
    preview: "celebration-burst",
    usage: {
      imports: `import { burst, confetti, sparkles } from "./ui/celebration"`,
      code: `const since = Date.now() - reachedAt\n\nburst({ t: since, x: 36, y: 7 })\nconfetti({ t: since })`,
    },
    examples: [
      { title: "Confetti", name: "celebration-confetti" },
      {
        title: "Sparkles",
        name: "celebration-sparkles",
        text: "Sparkles twinkle for as long as you draw them.",
      },
    ],
    notes: [
      "Effects need a fast redraw. Start that timer with the effect and clear it once it is over.",
      "Pass the milliseconds since the moment and redraw every 50 to 100 ms. Bursts and confetti go quiet after `duration`.",
      "Each effect renders to a single image over its area: one element per frame.",
    ],
    api: [
      { name: "burst", props: "BurstProps" },
      { name: "confetti", props: "ConfettiProps" },
      { name: "sparkles", props: "SparklesProps" },
    ],
  },
  {
    slug: "clock",
    title: "Clock",
    description:
      "Hours and minutes with a colon between them, built so a blink resends only the colon.",
    registry: "clock",
    preview: "clock-demo",
    usage: {
      imports: `import { clock } from "./ui/clock"`,
      code: `clock({ time: new Date(), hour12: true, x: 2, baseline: 11, colonOn: seconds % 2 === 0 })`,
    },
    api: [{ name: "clock", props: "ClockProps" }],
  },
  {
    slug: "countdown",
    title: "Countdown",
    description: "A timer the bar keeps by itself, counting down to a moment or up from one.",
    registry: "countdown",
    preview: "countdown-demo",
    usage: {
      imports: `import { countdown } from "./ui/countdown"`,
      code: `countdown({ at: endsAt, x: 70, y: 6, align: Align.end })`,
    },
    examples: [
      {
        title: "Time since",
        name: "countdown-since",
        text: "`CountdownDirection.since` counts up from `at`, and `CountdownHours.always` keeps the hours in view.",
      },
    ],
    notes: [
      "The firmware ticks it: the app sends it once.",
      "It is drawn in the firmware's own 3x5 digits. `countdownWidth` gives its width.",
      "`at` takes milliseconds, the same as `Date.now()`.",
    ],
    api: [{ name: "countdown", props: "CountdownProps" }],
  },
  {
    slug: "day-timeline",
    chart: true,
    title: "Day Timeline",
    description:
      "A day, or any stretch of time, as a strip: blocks for events, a line for now, ticks underneath.",
    registry: "day-timeline",
    preview: "day-timeline-demo",
    usage: {
      imports: `import { dayTimeline } from "./ui/day-timeline"`,
      code: `dayTimeline({ events: meetings, now: hours, start: 8, end: 20, every: 1 })`,
    },
    examples: [
      {
        title: "The next three hours",
        name: "day-timeline-rain",
        text: "Units are up to you; here, hours from now. `pastColor` dims everything before now.",
      },
    ],
    notes: ["The whole strip is a single image, so a minute later only that image is sent again."],
    api: [{ name: "dayTimeline", props: "DayTimelineProps" }],
  },
  {
    slug: "delta",
    title: "Delta",
    description:
      "An arrow and the change beside it: ▲ in green when it is up, ▼ in red when it is down.",
    registry: "delta",
    preview: "delta-demo",
    usage: {
      imports: `import { delta } from "./ui/delta"`,
      code: `delta({ value: 1.3, x: 2, baseline: 14 })`,
    },
    api: [{ name: "delta", props: "DeltaProps" }],
  },
  {
    slug: "divider",
    title: "Divider",
    description: "A hairline between groups, or a rule with a label sitting in the middle.",
    registry: "divider",
    preview: "divider-demo",
    usage: {
      imports: `import { divider } from "./ui/divider"`,
      code: `divider({ x: 36, y: 3, length: 10, orientation: Orientation.vertical })`,
    },
    examples: [{ title: "With a label", name: "divider-label" }],
    api: [{ name: "divider", props: "DividerProps" }],
  },
  {
    slug: "fit-text",
    title: "Fit Text",
    description:
      "Text that picks the largest font it fits in, and trims itself with .. when none will do.",
    registry: "fit-text",
    preview: "fit-text-demo",
    usage: {
      imports: `import { fitText } from "./ui/fit-text"`,
      code: `fitText({ text: game.name, x: 1, baseline: 12, width: 70 })`,
    },
    examples: [
      {
        title: "One font, cut to fit",
        name: "fit-text-truncate",
        text: "Give `fonts` a single font and long text gets trimmed instead.",
      },
    ],
    notes: [
      "It registers extra_large's metrics, about 9 KiB of heap.",
      "`fitFont` and `truncate` work alone too, for when you lay the text out yourself.",
      "Whichever font wins, the text rests on `baseline`, so it lines up with its neighbours.",
    ],
    api: [{ name: "fitText", props: "FitTextProps" }],
  },
  {
    slug: "focus-ring",
    title: "Focus Ring",
    description: "A rounded outline that shows what is selected.",
    registry: "focus-ring",
    preview: "focus-ring-demo",
    usage: {
      imports: `import { focusRing, ringAround } from "./ui/focus-ring"`,
      code: `focusRing(ringAround(label, x, y))`,
    },
    notes: [
      "`ringAround` measures the text's ink, so the gap around the letters is even on every side.",
    ],
    api: [{ name: "focusRing", props: "FocusRingProps" }],
  },
  {
    slug: "freshness",
    title: "Freshness",
    description: "Fades stale data and marks data that failed to load.",
    registry: "freshness",
    preview: "freshness-demo",
    usage: {
      imports: `import { freshnessOf, offlineBadge, withFreshness } from "./ui/freshness"`,
      code: `const freshness = freshnessOf(lastLoaded, Date.now())\n\nwithFreshness(row, freshness)\nofflineBadge({ x: 64, y: 6 })`,
    },
    notes: [
      "`freshnessOf` turns the time since the last good load into live, stale or lost, using `staleAfter` and `lostAfter`.",
      "`dim` darkens any elements by an amount: texts and rectangles through their colors, images through `opacity`.",
    ],
    api: [{ name: "offlineBadge", props: "OfflineBadgeProps" }],
  },
  {
    slug: "heatmap",
    chart: true,
    title: "Heatmap",
    description: "A grid of cells shaded by level, drawn as a single element.",
    registry: "heatmap",
    preview: "heatmap-demo",
    usage: {
      imports: `import { heatmap } from "./ui/heatmap"`,
      code: `heatmap({ values: weeks, x: 0, y: 1, mark: { column: 35, row: 6, color: "#FFFFFFFF" } })`,
    },
    api: [{ name: "heatmap", props: "HeatmapProps" }],
  },
  {
    slug: "key-hint",
    title: "Key Hint",
    description: "Names a button on a small plate and says what pressing it does.",
    registry: "key-hint",
    preview: "key-hint-demo",
    usage: {
      imports: `import { HintKey, keyHint } from "./ui/key-hint"`,
      code: `keyHint({ keyName: HintKey.start, label: "play", x: 36, y: 5, align: Align.center })`,
    },
    notes: [
      "BUSY's guidelines ask apps to show which control to press whenever a screen is waiting for one.",
    ],
    api: [{ name: "keyHint", props: "KeyHintProps" }],
  },
  {
    slug: "legend",
    chart: true,
    title: "Legend",
    description: "Colored squares with names for the series of a chart.",
    registry: "legend",
    preview: "sparkline-series",
    usage: {
      imports: `import { legend } from "./ui/legend"`,
      code: `legend({ items: [{ label: "DOWN", color: color.info }, { label: "UP", color: color.warning }], x: 1, y: 0 })`,
    },
    notes: [
      "Items without a color take the next one from the chart palette, the same way the charts do.",
    ],
    api: [{ name: "legend", props: "LegendProps" }],
  },
  {
    slug: "loader",
    title: "Loader",
    description:
      "The firmware's own spinner with a word beside it, matching what the bar shows while an app starts.",
    registry: "loader",
    preview: "loader-demo",
    usage: {
      imports: `import { loader } from "./ui/loader"`,
      code: `loader({ text: "Loading..." })`,
    },
    notes: [
      "The spinner is `shared/spinner_front_8x8.anim`, built into the firmware and drawn through `stock_path`.",
    ],
    api: [{ name: "loader", props: "LoaderProps" }],
  },
  {
    slug: "marquee",
    title: "Marquee",
    description:
      "Text too long for its box, slid along by your app or handed to the firmware to scroll.",
    registry: "marquee",
    preview: "marquee-demo",
    usage: {
      imports: `import { marquee, marqueeMask, MarqueeMode } from "./ui/marquee"`,
      code: `marqueeMask({ x: 18 })\nmarquee({ id: "title", text: song.title, x: 18, y: -1, width: 49, t })`,
    },
    examples: [
      {
        title: "Scrolled by the firmware",
        name: "marquee-firmware",
        text: "With `MarqueeMode.firmware` the bar loops the text on its own, with three spaces between the end and the start.",
      },
      {
        title: "Alignment",
        name: "marquee-align",
        text: "Text that fits stays put on the `align` side of its box.",
      },
      { title: "Text that fits", name: "marquee-fits" },
    ],
    notes: [
      "`MarqueeMode.bounce` needs a redraw for every step; `MarqueeMode.firmware` moves by itself after the first draw.",
    ],
    api: [
      { name: "marquee", props: "MarqueeProps" },
      { name: "marqueeMask", props: "MarqueeMaskProps" },
    ],
  },
  {
    slug: "odometer",
    title: "Odometer",
    description: "Digits that roll into a new value, each changed one sliding up from below.",
    registry: "odometer",
    preview: "odometer-demo",
    usage: {
      imports: `import { odometer, rollValue } from "./ui/odometer"`,
      code: `odometer({ value: score, previous, t: Date.now() - changedAt, x: 36, baseline: 11, align: Align.center })`,
    },
    examples: [
      {
        title: "Counting up",
        name: "odometer-roll",
        text: "`rollValue` eases from the old number to the new one. Draw the result with any text you like.",
      },
    ],
    notes: [
      "Redraw only while a roll is running.",
      "Masks painted in `maskColor` above and below the digits hide them mid-roll. Match it to the color behind.",
      "Digits are compared from the right, so going from 999 to 1000 rolls every place.",
    ],
    api: [{ name: "odometer", props: "OdometerProps" }],
  },
  {
    slug: "overlay",
    title: "Overlay",
    description:
      "Things that sit on top: a banner, a scrim that dims what is beneath, and a yes-or-no question.",
    registry: "overlay",
    preview: "banner-demo",
    usage: {
      imports: `import { banner, confirm, scrim } from "./ui/overlay"`,
      code: `banner({ title: "STAND UP", text: "Seated for 1h 20m" })\nconfirm({ question: "Remove Mira?" })`,
    },
    examples: [
      {
        title: "Confirm",
        name: "confirm-demo",
        text: "A question over a dimmed screen. OK says yes, Back says no: try them with the device controls.",
      },
      {
        title: "Gradient",
        name: "banner-gradient",
        text: "`to` blends the plate into a second color.",
      },
      {
        title: "A card over content",
        name: "banner-card",
        text: "Any size, anywhere, softened with `radius`. `scrim` dims whatever is underneath.",
      },
    ],
    notes: [
      "Overlays live on `layer.overlay` and the scrim on `layer.scrim`, above everything else.",
      "The scrim is a rectangle in the background color with alpha over the screen.",
    ],
    api: [
      { name: "banner", props: "BannerProps" },
      { name: "confirm", props: "ConfirmProps" },
      { name: "scrim", props: "ScrimProps" },
    ],
  },
  {
    slug: "pager",
    title: "Pager",
    description: "Pips for pages or steps, or a segmented bar that fills up to where you are.",
    registry: "pager",
    preview: "pager-demo",
    usage: {
      imports: `import { pager, segmentBar } from "./ui/pager"`,
      code: `pager({ count: 5, index })\nsegmentBar({ count: 6, index })`,
    },
    examples: [
      { title: "Rounded", name: "pager-rounded" },
      { title: "Vertical", name: "pager-vertical" },
      { title: "Segments", name: "segment-bar-demo" },
    ],
    api: [
      { name: "pager", props: "PagerProps" },
      { name: "segmentBar", props: "SegmentBarProps" },
    ],
  },
  {
    slug: "picture",
    title: "Picture",
    description:
      "The square on the left: an image, an animation, a skeleton while loading, or an empty box.",
    registry: "picture",
    preview: "picture-demo",
    usage: {
      imports: `import { Picture, picture, pictureOf } from "./ui/picture"`,
      code: `picture({ picture: pictureOf(user.avatar, Picture.loading) })`,
    },
    examples: [
      { title: "Loading", name: "picture-loading" },
      { title: "Empty", name: "picture-empty" },
      {
        title: "Rounded",
        name: "picture-rounded",
        text: "`radius` rounds an image with a mask, or rounds the empty box itself.",
      },
      { title: "Custom box", name: "picture-custom" },
    ],
    api: [{ name: "picture", props: "PictureProps" }],
  },
  {
    slug: "progress",
    title: "Progress",
    description: "A bar that fills: thin or framed, across or upright, reversed or in a gradient.",
    registry: "progress",
    preview: "progress-demo",
    usage: {
      imports: `import { progress, thresholdColor } from "./ui/progress"`,
      code: `progress({ value: done / total, x: 40 })`,
    },
    examples: [
      {
        title: "Meter",
        name: "progress-meter",
        text: "`frame` draws an outline around it; `thresholdColor` picks a color by value.",
      },
      { title: "Gradient", name: "progress-gradient" },
      { title: "Vertical, reversed, rounded", name: "progress-vertical" },
      { title: "Color", name: "progress-color" },
    ],
    api: [{ name: "progress", props: "ProgressProps" }],
  },
  {
    slug: "ring",
    chart: true,
    title: "Ring and Pie",
    description: "A ring that fills toward a value, and a pie or donut split into a few parts.",
    registry: "ring",
    preview: "ring-gauge-demo",
    usage: {
      imports: `import { pie, ringGauge } from "./ui/ring"`,
      code: `ringGauge({ value: battery, label: String(Math.round(battery * 100)) })\npie({ values: [games, apps, free] })`,
    },
    examples: [
      { title: "Pie", name: "pie-demo" },
      {
        title: "Donut",
        name: "pie-donut",
        text: "`hole` hollows out the middle; `gapColor` keeps the parts apart.",
      },
    ],
    notes: [
      "By default both take the picture's spot: 14x14 on the left. A ring's label fits two tiny digits.",
      "Each one is a single image. With `side: Side.back` they draw on the back display.",
    ],
    api: [
      { name: "ringGauge", props: "RingGaugeProps" },
      { name: "pie", props: "PieProps" },
    ],
  },
  {
    slug: "screen",
    title: "Screen",
    description:
      "Draws a screen by sending only what changed, and swaps screens in a single request.",
    registry: "screen",
    usage: {
      imports: `import { BusyBarAppClient } from "@busy-app/busy-lib"\nimport { createScreen } from "./ui/lib/screen"`,
      code: `const client = new BusyBarAppClient({ addr: __BUSY_ADDR__ })\nconst screen = createScreen(manifest.id, client)\n\nawait screen.draw([picture({ ... }), ...scrollArrows({ index, count })])\n\n// before a network request\nawait screen.idle()`,
    },
    notes: [
      "Hand `draw` the whole next screen. Elements that disappeared move off the display in the same request, then get deleted.",
      "The bar's web server stalls when a draw and a request overlap. Await `screen.idle()` before making a request.",
      "Give overlapping elements different `z_index` values: the firmware orders equal ones unpredictably.",
    ],
  },
  {
    slug: "scroll",
    title: "Scroll",
    description: "A position that stops at both ends, plus the arrows hinting there is more.",
    registry: "scroll",
    preview: "scroll-demo",
    usage: {
      imports: `import { scrollArrows, step } from "./ui/scroll"`,
      code: `index = step(index, event.delta, items.length)\nscrollArrows({ index, count: items.length })`,
    },
    examples: [
      {
        title: "Horizontal",
        name: "scroll-horizontal",
        text: "◀ ▶ at the sides of a row, for a ‹ value › picker.",
      },
    ],
    api: [{ name: "scrollArrows", props: "ScrollArrowsProps" }],
  },
  {
    slug: "segmented",
    title: "Segmented",
    description: "A row of options with one chosen, marked by a plate, a ring or an underline.",
    registry: "segmented",
    preview: "segmented-demo",
    usage: {
      imports: `import { segmented } from "./ui/segmented"`,
      code: `segmented({ options: ["Easy", "Normal", "Hard"], index })`,
    },
    examples: [
      {
        title: "Ring and underline",
        name: "segmented-styles",
        text: "`style` decides how the chosen option is marked; `accent` decides its color.",
      },
    ],
    api: [{ name: "segmented", props: "SegmentedProps" }],
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    description: "A pulsing placeholder for loading content, shaped like what it stands in for.",
    registry: "skeleton",
    preview: "skeleton-demo",
    usage: {
      imports: `import { skeleton, SkeletonShape } from "./ui/skeleton"`,
      code: `skeleton({ shape: SkeletonShape.lineLong, x: 18, y: 1 })`,
    },
    examples: [
      { title: "Shapes", name: "skeleton-shapes" },
      {
        title: "Any size",
        name: "skeleton-sizes",
        text: "`width` and `height` take any size. The sizes of the shapes pulse; other sizes are a still box.",
      },
      {
        title: "Rounded",
        name: "skeleton-rounded",
        text: "`radius` rounds the corners with a mask in `maskColor`.",
      },
    ],
    api: [{ name: "skeleton", props: "SkeletonProps" }],
  },
  {
    slug: "sparkline",
    chart: true,
    title: "Sparkline",
    description: "A line chart with a soft area underneath, packed into a single element.",
    registry: "sparkline",
    preview: "sparkline-demo",
    usage: {
      imports: `import { sparkline } from "./ui/sparkline"`,
      code: `sparkline({ values: prices, y: 7, height: 9 })`,
    },
    examples: [
      { title: "Line only", name: "sparkline-line" },
      {
        title: "Steps and a reference line",
        name: "sparkline-step",
        text: "`curve: Curve.step` holds each value until the next arrives; `reference` dashes a line at a target or a limit.",
      },
      {
        title: "Two series",
        name: "sparkline-series",
        text: "`series` adds more lines on the same scale, and `legend` labels them.",
      },
      {
        title: "Dots and a cursor",
        name: "sparkline-dots",
        text: "`dots` marks every value; `cursor` runs a line through one of them for the wheel to move.",
      },
      {
        title: "Gradient",
        name: "sparkline-gradient",
        text: "`fillTo` fades the area into a second color toward the bottom.",
      },
      {
        title: "Stacked to 100%",
        name: "sparkline-stacked",
        text: "`stacked` piles the series on top of each other; `expand` stretches every column to the full height.",
      },
    ],
    notes: ["Whatever it shows, the chart is one image and one element to send."],
    api: [{ name: "sparkline", props: "SparklineProps" }],
  },
  {
    slug: "sprite",
    title: "Sprite",
    description:
      "Pixel art drawn from a palette and rows of letters, with frames and a mirror for walking both ways.",
    registry: "sprite",
    preview: "sprite-demo",
    usage: {
      imports: `import { sprite, spriteFrame, type Sprite } from "./ui/sprite"`,
      code: `sprite({ sprite: fox, x, y: 7, frame: spriteFrame(fox, t, 6), mirror: goingLeft })`,
    },
    examples: [
      {
        title: "Drawing your own",
        name: "pixel-canvas-demo",
        text: "`pixels` from `lib/xpm` is a little canvas: points, rectangles, lines, discs and sprites, flattened into one image.",
      },
    ],
    notes: [
      "Any letter not in the palette, like `.`, stays transparent.",
      "Each frame becomes an image once and is reused after that.",
    ],
    api: [{ name: "sprite", props: "SpriteProps" }],
  },
  {
    slug: "status-dot",
    title: "Status Dot",
    description: "A status dot: small and outlined, or regular and pulsing.",
    registry: "status-dot",
    preview: "status-dot-demo",
    usage: {
      imports: `import { Status } from "./ui/lib/theme"\nimport { statusDot, statusDotAt, StatusDotSize } from "./ui/status-dot"`,
      code: `statusDot({ status: Status.online })\nstatusDot({ status: Status.away, size: StatusDotSize.small, x: 24, y: 12 })\nstatusDot({ status: Status.busy, ...statusDotAt({ box: { x: 1, y: 1, width: 14, height: 14 } }) })`,
    },
    examples: [
      {
        title: "On a picture or an avatar",
        name: "status-dot-picture",
        text: "Pass `status` to `picture` or `avatar` and they draw the dot with `statusDot`, sized to fit.",
      },
      { title: "All statuses", name: "status-dot-all" },
      {
        title: "Small",
        name: "status-dot-small",
        text: "`StatusDotSize.small` is 2x2 with an outline, made for 7 px avatars. The regular dot is 6x6 and pulses.",
      },
      {
        title: "Corners",
        name: "status-dot-corners",
        text: "`statusDotAt` pins a dot to any corner of a box.",
      },
    ],
    notes: [
      "Statuses and their colors live in `theme.status`. The regular dot plays `dot_<status>.anim`; `color` only affects the small one.",
    ],
    api: [
      { name: "statusDot", props: "StatusDotProps" },
      { name: "statusDotAt", props: "StatusDotAtProps" },
    ],
  },
  {
    slug: "stepper",
    title: "Stepper",
    description:
      "A number you dial up and down with the wheel, with arrows that fade at the limits.",
    registry: "stepper",
    preview: "stepper-demo",
    usage: {
      imports: `import { stepper, stepValue } from "./ui/stepper"`,
      code: `app.onWheel((delta) => (minutes = stepValue(minutes, delta, { min: 5, max: 60, step: 5 })))\n\nstepper({ value: minutes, unit: "min", canDecrease: minutes > 5, canIncrease: minutes < 60 })`,
    },
    notes: ["`stepValue` steps, clamps to `min` and `max`, or wraps around with `wrap`."],
    api: [{ name: "stepper", props: "StepperProps" }],
  },
  {
    slug: "tag",
    title: "Tag",
    description: "A short label on a tinted plate, centered on its letters.",
    registry: "tag",
    preview: "tag-demo",
    usage: {
      imports: `import { tag, tagSize } from "./ui/tag"`,
      code: `tag({ text: "Bug", color: color.error, x: 2, y: 4 })`,
    },
    api: [{ name: "tag", props: "TagProps" }],
  },
  {
    slug: "text-block",
    title: "Text Block",
    description:
      "Longer text, wrapped to fit and shown a few lines at a time while the wheel scrolls.",
    registry: "text-block",
    preview: "text-block-demo",
    usage: {
      imports: `import { textBlock, textBlockLines, textBlockPositions } from "./ui/text-block"`,
      code: `const lines = textBlockLines(game.about)\nconst count = textBlockPositions(lines)\n\ntextBlock({ text: lines, offset })`,
    },
    examples: [{ title: "Centered", name: "text-block-center" }],
    notes: [
      "Wrap once with `textBlockLines` and hold on to the lines; `textBlock` takes them as they are.",
      "`wrapText` in `lib/font-width` wraps by the font's real glyph widths and breaks words longer than a line.",
    ],
    api: [{ name: "textBlock", props: "TextBlockProps" }],
  },
  {
    slug: "text-run",
    title: "Text Run",
    description:
      "Several texts on one baseline in different fonts: a value with its unit, a time with its suffix.",
    registry: "text-run",
    preview: "value-unit-demo",
    usage: {
      imports: `import { textRun, valueUnit } from "./ui/text-run"`,
      code: `valueUnit({ value: "319", unit: "Mbps", x: 2, baseline: 11 })`,
    },
    examples: [
      { title: "Mixed sizes", name: "text-run-demo" },
      { title: "Right-aligned", name: "value-unit-end" },
    ],
    api: [
      { name: "textRun", props: "TextRunProps" },
      { name: "valueUnit", props: "ValueUnitProps" },
    ],
  },
  {
    slug: "wheel-picker",
    title: "Wheel Picker",
    description:
      "A list that turns like a drum under the wheel: the chosen item in the middle, its neighbours fading out.",
    registry: "wheel-picker",
    preview: "wheel-picker-demo",
    usage: {
      imports: `import { wheelPicker } from "./ui/wheel-picker"`,
      code: `wheelPicker({ items: days.map((d) => ({ prefix: d.day, label: d.weekday })), index })`,
    },
    examples: [
      {
        title: "On the right",
        name: "wheel-picker-right",
        text: "Put it on any side, at any width, with any alignment: `x`, `width`, `align`.",
      },
    ],
    notes: [
      "A turn changes only the texts; the rows stay in place, so each step sends a few texts.",
    ],
    api: [{ name: "wheelPicker", props: "WheelPickerProps" }],
  },
];

export const componentDoc = (slug: string) => COMPONENTS.find((c) => c.slug === slug);

export const docPath = (doc: ComponentDoc) =>
  `/docs/${doc.chart ? "charts" : "components"}/${doc.slug}`;

export const KIT_DOCS: ComponentDoc[] = [
  {
    slug: "app",
    title: "createApp",
    description:
      "Your app's lifecycle in one place: buttons and the wheel, timers that end with the app, and a clean exit on Back.",
    registry: "kit-app",
    usage: {
      imports: `import { BusyBarAppClient } from "@busy-app/busy-lib"\nimport manifest from "./appmeta/manifest.json"\nimport { createApp, Key, Press } from "./kit/app"`,
      code: `const app = createApp({ id: manifest.id, client: new BusyBarAppClient({ addr: __BUSY_ADDR__ }) })\n\napp.on(Key.ok, Press.short, () => refresh())\napp.onWheel((delta) => move(delta))\napp.every(1000, () => draw())\n\nawait app.screen.draw(elements)`,
    },
    notes: [
      "A short Back exits: every timer stops and the input listener lets go once the handler returns, so the app closes. Return `true` from a Back handler to stay open, the way closing a card does.",
      "`after` and `every` are timers tied to the app: they stop when it exits.",
      "`app.screen` is a `createScreen`: it sends only what changed and swaps screens in one request.",
    ],
    api: [{ name: "createApp", props: "AppProps" }],
  },
  {
    slug: "format",
    title: "format",
    description: "Numbers and times for a small display: 1.2k, 1,234, 02:05, 1h 20m, 5m.",
    registry: "kit-format",
    usage: {
      imports: `import { clockTime, compact, duration, groupThousands, overtime, timeAgo } from "./kit/format"`,
      code: `compact(1234) // "1.2k"\ngroupThousands(48210) // "48,210"\nclockTime(125) // "02:05"\nduration(4800) // "1h 20m"\novertime(-238) // "+03:58"\ntimeAgo(postedAt, Date.now()) // "5m"`,
    },
    notes: [
      "`clockTime` shows hours only when there are some, or always with `Hours.always`.",
      "`duration` keeps the two biggest units by default: `duration(93784, 3)` is `1d 2h 3m`.",
    ],
  },
  {
    slug: "nav",
    title: "createNav",
    description: "Tabs on Start, positions on the wheel, OK to open, Back to close.",
    registry: "kit-nav",
    usage: {
      imports: `import { createNav } from "./kit/nav"`,
      code: `const nav = createNav({\n  tabs: ["now", "friends", "sales"] as const,\n  count: (tab) => screens(tab).length,\n  canOpen: (tab) => tab === "sales",\n  openCount: (tab, at) => card(at).length,\n  onChange: () => draw(),\n})\nnav.bind(app)\n\nnav.tab // "now"\nnav.index // the position on the wheel\nnav.opened // the item open, or null`,
    },
    notes: [
      "The wheel stops at the first and the last position. Start goes to the next tab and back to the first.",
      "OK opens the item at the position when `canOpen` says so, and steps on otherwise, inside an open item too. Back closes it; on a list, Back exits the app.",
      "`select(index)` jumps to a position on the list, closing what is open: back to the first screen when the data behind it changes.",
      "Inside an open item the wheel moves through its `openCount` positions, and closing it goes back to where the list was.",
    ],
    api: [{ name: "createNav", props: "NavProps" }],
  },
  {
    slug: "net",
    title: "createNet",
    description: "Network requests one at a time, after the screen is idle, each with a timeout.",
    registry: "kit-net",
    usage: {
      imports: `import { createNet, errorText } from "./kit/net"`,
      code: `const net = createNet({ idle: app.screen.idle })\n\nconst now = await net.json<Now>(url)\nconst text = await net.run(() => fetch(url).then((r) => r.text()))\n\nnet.whenIdle(() => app.screen.draw(elements))`,
    },
    notes: [
      "The bar's web server stalls when a draw and a request run together. Each request waits for the screen to be idle, and requests run in order.",
      "Draw the app's own updates with `whenIdle`, so they wait for requests. Draw what a button press changed at once.",
      "`errorText` reads both kinds of errors: a string on firmware 1.3.1, a TypeError on 1.4.1.",
    ],
    api: [{ name: "createNet", props: "NetProps" }],
  },
  {
    slug: "poll",
    title: "createPoller",
    description: "Refreshes only what is on screen, and backs off when things fail.",
    registry: "kit-poll",
    usage: {
      imports: `import { createPoller } from "./kit/poll"`,
      code: `const poller = createPoller({\n  app,\n  tasks: {\n    now: { every: 60_000, run: fetchNow },\n    friends: { every: 60_000, fresh: 30_000, run: fetchFriends },\n  },\n})\n\npoller.switchTo(nav.tab)`,
    },
    notes: [
      "Only the active task runs. Switching stops the old one and runs the new one at once, unless its last answer is younger than `fresh`.",
      "After a failure the next try comes sooner, then later and later (`backoff`), up to `every`.",
    ],
    api: [
      { name: "createPoller", props: "PollProps" },
      { name: "task", props: "PollTask" },
    ],
  },
  {
    slug: "settings",
    title: "readSettings",
    description: "Your app's settings, typed and with fallbacks.",
    registry: "kit-settings",
    usage: {
      imports: `import { loadValues } from "@shared/settings"\nimport { readSettings, setting } from "./kit/settings"`,
      code: `const s = readSettings(await loadValues(), {\n  key: setting.text(""),\n  refresh: setting.integer(60, { min: 30, max: 600 }),\n  blink: setting.flag(true),\n  style: setting.choice(["glance", "cinema"] as const, "glance"),\n})\n\ns.refresh // number, between 30 and 600`,
    },
    notes: [
      "Each field keeps its type: a missing or wrong value takes the fallback, a number is rounded and kept in range.",
    ],
  },
  {
    slug: "store",
    title: "Store",
    description: "Small values that survive a restart, each with an age.",
    registry: "kit-store",
    usage: {
      imports: `import { cached, keep, keepCached, load } from "./kit/store"`,
      code: `keep("style", "cinema")\nload<string>("style")\n\nkeepCached("avatar", xpm)\ncached<string>("avatar", 24 * 3600 * 1000)`,
    },
    notes: [
      "Every write rewrites the app's whole store to flash: keep values small and writes rare. `keep` skips a value that hasn't changed, and `keepCached` writes an unchanged value again only after `refreshAfterMs`.",
    ],
  },
];

export const kitDoc = (slug: string) => KIT_DOCS.find((c) => c.slug === slug);
