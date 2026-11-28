import { describe, expect, test } from "bun:test";
import { bigText, bigTextSize } from "../src/ui/big-text";
import { countdown, countdownWidth } from "../src/ui/countdown";
import { dayTimeline } from "../src/ui/day-timeline";
import { fitFont, fitText, truncate } from "../src/ui/fit-text";
import { dim, Freshness, freshnessOf } from "../src/ui/freshness";
import { Align, Font, Orientation, Side } from "../src/ui/lib/elements";
import { inkBox } from "../src/ui/lib/font-width";
import { xpmSize } from "../src/ui/lib/xpm";
import { barChart, BarLayout } from "../src/ui/bar-chart";
import { legend } from "../src/ui/legend";
import { pie, ringGauge } from "../src/ui/ring";
import { Curve, sparkline } from "../src/ui/sparkline";
import { odometer, rollValue } from "../src/ui/odometer";

describe("bigText", () => {
  test("one image per inked character, scaled", () => {
    const els = bigText({ text: "1 2", scale: 3, side: Side.back });
    expect(els).toHaveLength(2);
    expect(els.every((e) => e.display === "back")).toBe(true);
    const size = xpmSize((els[0] as { data: string }).data)!;
    expect(size.height).toBe(30);
    expect(bigTextSize("1 2", 3).height).toBe(30);
  });

  test("an outline adds a pixel around", () => {
    const [plain] = bigText({ text: "8" }) as { data: string; x: number }[];
    const [lined] = bigText({ text: "8", outlineColor: "#000000FF" }) as {
      data: string;
      x: number;
    }[];
    expect(xpmSize(lined!.data)!.width).toBe(xpmSize(plain!.data)!.width + 2);
    expect(lined!.x).toBe(plain!.x - 1);
  });

  test("centered on x", () => {
    const { width } = bigTextSize("42");
    const [first] = bigText({ text: "42", x: 36, align: Align.center }) as { x: number }[];
    expect(first!.x).toBe(36 - Math.floor(width / 2));
  });
});

describe("fitText", () => {
  test("picks the biggest font that fits", () => {
    expect(fitFont("Hades", 70)).toBe(Font.extraLarge);
    expect(fitFont("Baldur's Gate 3: Definitive", 70, [Font.bold, Font.small, Font.tiny])).not.toBe(
      Font.bold,
    );
  });

  test("cuts what no font fits", () => {
    const cut = truncate("The Elder Scrolls V: Skyrim", 40);
    expect(cut.endsWith("..")).toBe(true);
    expect(inkBox(cut, Font.small).width).toBeLessThanOrEqual(40);
    const [el] = fitText({
      text: "The Elder Scrolls V: Skyrim",
      baseline: 12,
      width: 40,
      fonts: [Font.small],
    });
    expect((el as { text: string }).text).toBe(cut);
  });
});

describe("countdown", () => {
  test("a firmware countdown in seconds", () => {
    const [el] = countdown({ at: 1_700_000_000_500, x: 10, y: 6 }) as Record<string, unknown>[];
    expect(el!.type).toBe("countdown");
    expect(el!.timestamp).toBe("1700000001");
    expect(el!.y).toBe(4);
    expect(countdownWidth(false)).toBe(17);
    expect(countdownWidth(true)).toBe(27);
  });
});

describe("freshness", () => {
  test("by age", () => {
    expect(freshnessOf(null, 1000)).toBe(Freshness.lost);
    expect(freshnessOf(0 + 1, 30_000)).toBe(Freshness.live);
    expect(freshnessOf(1, 90_000)).toBe(Freshness.stale);
    expect(freshnessOf(1, 400_000)).toBe(Freshness.lost);
  });

  test("dim darkens colors and fades images", () => {
    const [t, i] = dim(
      [
        { id: "t", type: "text", text: "x", color: "#FFFFFFFF" },
        { id: "i", type: "xpmbitmap", data: "" },
      ] as never,
      0.5,
    ) as Record<string, unknown>[];
    expect(t!.color).toBe("#808080FF");
    expect(i!.opacity).toBe(50);
  });
});

describe("odometer", () => {
  test("rolls only the digits that changed", () => {
    const mid = odometer({ value: 1300, previous: 1299, t: 100, x: 0, baseline: 11 });
    const ids = mid.map((e) => e.id);
    expect(ids.filter((n) => n.endsWith(".old"))).toEqual(["odo1.old", "odo2.old", "odo3.old"]);
    const done = odometer({ value: 1300, previous: 1299, t: 1000, x: 0, baseline: 11 });
    expect(done).toHaveLength(4);
  });

  test("rollValue eases to the target", () => {
    expect(rollValue(0, 100, 0)).toBe(0);
    expect(rollValue(0, 100, 400)).toBeGreaterThan(50);
    expect(rollValue(0, 100, 5000)).toBe(100);
  });
});

describe("dayTimeline", () => {
  test("one image the strip's size", () => {
    const [el] = dayTimeline({ events: [{ from: 9, to: 10 }], now: 12, width: 60, height: 3 }) as {
      data: string;
    }[];
    expect(xpmSize(el!.data)).toEqual({ width: 60, height: 3 });
  });
});

describe("charts", () => {
  test("bar chart keeps its old layout", () => {
    const els = barChart({ values: [1, 2, 4], x: 0, y: 0, height: 8 }) as Record<string, number>[];
    expect(els.map((e) => [e.x, e.y, e.height])).toEqual([
      [0, 6, 2],
      [3, 4, 4],
      [6, 0, 8],
    ]);
  });

  test("negative bars hang from zero", () => {
    const [up, down] = barChart({ values: [2, -2], x: 0, y: 0, height: 8 }) as Record<
      string,
      number
    >[];
    expect(up!.y + up!.height).toBe(4);
    expect(down!.y).toBe(4);
  });

  test("stacked and grouped", () => {
    const stacked = barChart({ values: [[1, 1]], x: 0, y: 0, height: 8 }) as Record<
      string,
      number
    >[];
    expect(stacked.map((e) => e.y)).toEqual([4, 0]);
    const grouped = barChart({
      values: [[1, 1]],
      layout: BarLayout.grouped,
      x: 0,
      y: 0,
      height: 8,
    }) as Record<string, number>[];
    expect(grouped.map((e) => e.x)).toEqual([0, 2]);
  });

  test("horizontal bars grow right", () => {
    const [bar] = barChart({
      values: [5],
      x: 10,
      y: 2,
      height: 20,
      orientation: Orientation.horizontal,
    }) as Record<string, number>[];
    expect([bar!.x, bar!.y, bar!.width, bar!.height]).toEqual([10, 2, 20, 2]);
  });

  test("sparkline is one image the given size", () => {
    const el = sparkline({
      values: [1, 3, 2],
      series: [{ values: [2, 2, 2] }],
      curve: Curve.step,
      dots: true,
      cursor: 1,
      reference: 2,
      fillTo: "#000000FF",
      y: 0,
      width: 30,
      height: 10,
    }) as { data: string };
    expect(xpmSize(el.data)).toEqual({ width: 30, height: 10 });
  });

  test("ring, pie and legend", () => {
    const [ring, label] = ringGauge({ value: 0.5, label: "50" });
    expect(xpmSize((ring as { data: string }).data)).toEqual({ width: 14, height: 14 });
    expect(label!.type).toBe("text");
    expect(pie({ values: [1, 2, 3], size: 20 })).toHaveLength(1);
    expect(legend({ items: [{ label: "A" }, { label: "B" }] })).toHaveLength(4);
  });
});
