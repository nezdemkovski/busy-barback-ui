import { describe, expect, test } from "bun:test";
import {
  clockTime,
  compact,
  duration,
  groupThousands,
  Hours,
  overtime,
  signed,
  timeAgo,
} from "../src/kit/format";

describe("format", () => {
  test("numbers", () => {
    expect(groupThousands(1234567)).toBe("1,234,567");
    expect(groupThousands(-1234.5, " ")).toBe("-1 234.5");
    expect(compact(999)).toBe("999");
    expect(compact(1234)).toBe("1.2k");
    expect(compact(999_960)).toBe("1M");
    expect(compact(-2_500_000)).toBe("-2.5M");
    expect(signed(1.34, 1)).toBe("+1.3");
    expect(signed(-2)).toBe("-2");
  });

  test("time", () => {
    expect(clockTime(125)).toBe("02:05");
    expect(clockTime(3725)).toBe("01:02:05");
    expect(clockTime(125, Hours.always)).toBe("00:02:05");
    expect(overtime(-238)).toBe("+03:58");
    expect(duration(4800)).toBe("1h 20m");
    expect(duration(3600)).toBe("1h");
    expect(duration(45)).toBe("45s");
    expect(duration(93_784, 3)).toBe("1d 2h 3m");
    expect(timeAgo(0, 30_000)).toBe("now");
    expect(timeAgo(0, 5 * 60_000, { suffix: " ago" })).toBe("5m ago");
    expect(timeAgo(0, 3 * 86_400_000)).toBe("3d");
  });
});
