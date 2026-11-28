import { avatar, avatarRow, avatarStack } from "@ui/avatar";
import { barChart } from "@ui/bar-chart";
import { box } from "@ui/box";
import { clock } from "@ui/clock";
import { delta } from "@ui/delta";
import { divider } from "@ui/divider";
import { focusRing } from "@ui/focus-ring";
import { heatmap } from "@ui/heatmap";
import { Align } from "@ui/lib/elements";
import type { Element } from "@ui/lib/screen";
import { Status } from "@ui/lib/theme";
import { HintKey, keyHint } from "@ui/key-hint";
import { loader } from "@ui/loader";
import { marquee } from "@ui/marquee";
import { pager, segmentBar } from "@ui/pager";
import { picture, Picture } from "@ui/picture";
import { progress } from "@ui/progress";
import { scrollArrows } from "@ui/scroll";
import { skeleton, SkeletonShape } from "@ui/skeleton";
import { sparkline } from "@ui/sparkline";
import { statusDot } from "@ui/status-dot";
import { tag } from "@ui/tag";
import { valueUnit } from "@ui/text-run";
import { textBlock } from "@ui/text-block";
import { banner, confirm } from "@ui/overlay";
import { segmented } from "@ui/segmented";
import { stepper } from "@ui/stepper";
import { wheelPicker } from "@ui/wheel-picker";
import { bigText } from "@ui/big-text";
import { burst, confetti } from "@ui/celebration";
import { countdown } from "@ui/countdown";
import { dayTimeline } from "@ui/day-timeline";
import { fitText } from "@ui/fit-text";
import { offlineBadge } from "@ui/freshness";
import { odometer } from "@ui/odometer";
import { legend } from "@ui/legend";
import { pie, ringGauge } from "@ui/ring";
import { KOTIK, MIRA, PEOPLE } from "@/blocks/data";

export type PlaygroundSpec = {
  call: string;
  fn: (props: never) => Element | Element[];
  props: string;
  base: Record<string, unknown>;
  baseCode?: Record<string, string>;
  animate?: boolean;
  loop?: number;
  choices?: Record<string, Record<string, unknown>>;
  ranges?: Record<string, [number, number, number]>;
};

const faces = PEOPLE.map((p) => ({ image: p.face }));
const temps = Array.from({ length: 24 }, (_, i) => 10 + 9 * Math.sin((i - 6) / 4));
const series = Array.from(
  { length: 72 },
  (_, i) => 50 + 18 * Math.sin(i / 7) + 9 * Math.sin(i / 2.3) + i * 0.4,
);
const weeks = Array.from({ length: 36 }, (_, w) =>
  Array.from({ length: 7 }, (__, d) =>
    Math.floor(Math.abs((Math.sin(w * 12.9898 + d * 78.233) * 43758.5453) % 1) * 5),
  ),
);
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label, i) => ({
  prefix: String(24 + i),
  label,
}));

const PICTURES = {
  "Picture.bitmap(image)": Picture.bitmap(MIRA.avatar),
  "Picture.loading": Picture.loading,
  "Picture.empty": Picture.empty,
};

const countdownAt = Date.now() + 25 * 60_000;
const meetings = [
  { from: 9.5, to: 10 },
  { from: 11, to: 12.5 },
  { from: 14, to: 15 },
];

export const PLAYGROUNDS: Record<string, PlaygroundSpec[]> = {
  "big-text": [
    {
      call: "bigText",
      fn: bigText,
      props: "BigTextProps",
      base: { text: "ON AIR", x: 36, y: 3, align: Align.center, outlineColor: "#000000FF" },
      ranges: { scale: [1, 3, 1] },
    },
  ],
  celebration: [
    {
      call: "burst",
      fn: burst,
      props: "BurstProps",
      base: { t: 0 },
      animate: true,
      loop: 1800,
      ranges: { radius: [4, 30, 1], count: [1, 24, 1] },
    },
    {
      call: "confetti",
      fn: confetti,
      props: "ConfettiProps",
      base: { t: 0 },
      animate: true,
      loop: 2600,
      ranges: { count: [1, 60, 1] },
    },
  ],
  countdown: [
    {
      call: "countdown",
      fn: countdown,
      props: "CountdownProps",
      base: { at: countdownAt, x: 36, y: 6, align: Align.center },
      baseCode: { at: "Date.now() + 25 * 60_000" },
    },
  ],
  "day-timeline": [
    {
      call: "dayTimeline",
      fn: dayTimeline,
      props: "DayTimelineProps",
      base: { events: meetings, now: 10.6, start: 8, end: 20, every: 1, y: 6 },
      baseCode: { events: "meetings" },
      ranges: { now: [8, 20, 0.1], every: [0, 4, 0.5] },
    },
  ],
  "fit-text": [
    {
      call: "fitText",
      fn: fitText,
      props: "FitTextProps",
      base: { text: "Cyberpunk 2077", x: 1, baseline: 12, width: 70 },
      ranges: { width: [10, 72, 1] },
    },
  ],
  freshness: [
    { call: "offlineBadge", fn: offlineBadge, props: "OfflineBadgeProps", base: { x: 33, y: 5 } },
  ],
  legend: [
    {
      call: "legend",
      fn: legend,
      props: "LegendProps",
      base: { items: [{ label: "DOWN" }, { label: "UP" }, { label: "PING" }], x: 1, y: 5 },
      baseCode: { items: '[{ label: "DOWN" }, { label: "UP" }, { label: "PING" }]' },
    },
  ],
  ring: [
    {
      call: "ringGauge",
      fn: ringGauge,
      props: "RingGaugeProps",
      base: { value: 0.72, label: "72" },
      ranges: { value: [0, 1, 0.01], size: [6, 16, 1], thickness: [1, 6, 1] },
    },
    {
      call: "pie",
      fn: pie,
      props: "PieProps",
      base: { values: [5, 3, 2] },
      baseCode: { values: "[5, 3, 2]" },
      ranges: { hole: [0, 6, 0.5], size: [6, 16, 1], start: [0, 1, 0.05] },
    },
  ],
  odometer: [
    {
      call: "odometer",
      fn: odometer,
      props: "OdometerProps",
      base: { value: 1300, previous: 1299, x: 36, baseline: 11, align: Align.center },
      animate: true,
      loop: 1400,
    },
  ],
  avatar: [
    {
      call: "avatar",
      fn: avatar,
      props: "AvatarProps",
      base: { image: KOTIK.face, x: 32, y: 4 },
      baseCode: { image: "friend.face" },
    },
    {
      call: "avatarRow",
      fn: avatarRow,
      props: "AvatarRowProps",
      base: { avatars: faces, x: 12, y: 4 },
      baseCode: { avatars: "friends" },
    },
    {
      call: "avatarStack",
      fn: avatarStack,
      props: "AvatarStackProps",
      base: { avatars: faces, x: 20, y: 4 },
      baseCode: { avatars: "friends" },
    },
  ],
  "bar-chart": [
    {
      call: "barChart",
      fn: barChart,
      props: "BarChartProps",
      base: { values: temps, x: 0, y: 4, height: 12, selected: 14 },
      baseCode: { values: "temps" },
      ranges: { selected: [0, 23, 1] },
    },
  ],
  box: [{ call: "box", fn: box, props: "BoxProps", base: { x: 20, y: 2, width: 32, height: 12 } }],
  clock: [
    {
      call: "clock",
      fn: clock,
      props: "ClockProps",
      base: { time: new Date(2026, 0, 1, 10, 26), x: 15, baseline: 11 },
    },
  ],
  delta: [
    {
      call: "delta",
      fn: delta,
      props: "DeltaProps",
      base: { value: 1.3, x: 24, baseline: 10 },
      ranges: { value: [-30, 30, 0.1] },
    },
  ],
  divider: [
    { call: "divider", fn: divider, props: "DividerProps", base: { x: 1, y: 7, length: 70 } },
  ],
  "focus-ring": [
    {
      call: "focusRing",
      fn: focusRing,
      props: "FocusRingProps",
      base: { x: 20, y: 3, width: 32, height: 10 },
    },
  ],
  heatmap: [
    {
      call: "heatmap",
      fn: heatmap,
      props: "HeatmapProps",
      base: { values: weeks, x: 0, y: 1 },
      baseCode: { values: "weeks" },
    },
  ],
  "key-hint": [
    {
      call: "keyHint",
      fn: keyHint,
      props: "KeyHintProps",
      base: { keyName: HintKey.start, label: "play", x: 22, y: 5 },
      choices: {
        keyName: {
          "HintKey.start": HintKey.start,
          "HintKey.ok": HintKey.ok,
          "HintKey.back": HintKey.back,
          "HintKey.wheel": HintKey.wheel,
        },
      },
    },
  ],
  loader: [
    { call: "loader", fn: loader, props: "LoaderProps", base: { x: 15, text: "Loading..." } },
  ],
  marquee: [
    {
      call: "marquee",
      fn: marquee,
      props: "MarqueeProps",
      base: {
        id: "title",
        text: "A song title far too long for its place",
        x: 11,
        y: 3,
        width: 50,
      },
      animate: true,
    },
  ],
  pager: [
    { call: "pager", fn: pager, props: "PagerProps", base: { count: 5, index: 2 } },
    { call: "segmentBar", fn: segmentBar, props: "SegmentBarProps", base: { count: 6, index: 2 } },
  ],
  picture: [
    {
      call: "picture",
      fn: picture,
      props: "PictureProps",
      base: { picture: PICTURES["Picture.bitmap(image)"], x: 29 },
      baseCode: { picture: "Picture.bitmap(image)" },
      choices: { picture: PICTURES },
    },
  ],
  progress: [
    {
      call: "progress",
      fn: progress,
      props: "ProgressProps",
      base: { value: 0.6, x: 11, y: 7, width: 50 },
      ranges: { value: [0, 1, 0.01] },
    },
  ],
  scroll: [
    {
      call: "scrollArrows",
      fn: scrollArrows,
      props: "ScrollArrowsProps",
      base: { index: 1, count: 3 },
    },
  ],
  skeleton: [
    {
      call: "skeleton",
      fn: skeleton,
      props: "SkeletonProps",
      base: { shape: SkeletonShape.lineLong, x: 16, y: 5 },
    },
  ],
  sparkline: [
    {
      call: "sparkline",
      fn: sparkline,
      props: "SparklineProps",
      base: { values: series, y: 2, height: 12 },
      baseCode: { values: "prices" },
    },
  ],
  "status-dot": [
    {
      call: "statusDot",
      fn: statusDot,
      props: "StatusDotProps",
      base: { status: Status.online, x: 33, y: 5 },
    },
  ],
  overlay: [
    {
      call: "banner",
      fn: banner,
      props: "BannerProps",
      base: { title: "STAND UP", text: "Seated for 1h 20m" },
    },
    { call: "confirm", fn: confirm, props: "ConfirmProps", base: { question: "Remove Mira?" } },
  ],
  segmented: [
    {
      call: "segmented",
      fn: segmented,
      props: "SegmentedProps",
      base: { options: ["Easy", "Normal", "Hard"], index: 1 },
      ranges: { index: [0, 2, 1] },
    },
  ],
  stepper: [
    {
      call: "stepper",
      fn: stepper,
      props: "StepperProps",
      base: { value: 25, unit: "min", canDecrease: true, canIncrease: true },
    },
  ],
  "text-block": [
    {
      call: "textBlock",
      fn: textBlock,
      props: "TextBlockProps",
      base: {
        text: "Factorio is a game about building and maintaining factories. You mine resources, research technologies and automate production.",
      },
      ranges: { offset: [0, 4, 1], rows: [1, 2, 1] },
    },
  ],
  tag: [{ call: "tag", fn: tag, props: "TagProps", base: { text: "Work", x: 24, y: 4 } }],
  "text-run": [
    {
      call: "valueUnit",
      fn: valueUnit,
      props: "ValueUnitProps",
      base: { value: "319", unit: "Mbps", x: 16, baseline: 11 },
    },
  ],
  "wheel-picker": [
    {
      call: "wheelPicker",
      fn: wheelPicker,
      props: "WheelPickerProps",
      base: { items: days, index: 2, x: 25 },
      baseCode: { items: "days" },
      ranges: { index: [0, 5, 1] },
    },
  ],
};
