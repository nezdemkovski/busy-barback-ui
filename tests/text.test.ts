import { describe, expect, test } from "bun:test";
import { Font } from "../src/ui/lib/elements";
import { inkBox, wrapText } from "../src/ui/lib/font-width";
import { stepValue } from "../src/ui/stepper";

describe("wrapText", () => {
  test("every line fits and no word is lost", () => {
    const text =
      "Build and maintain factories. Mine resources, research technologies and automate production.";
    for (const font of [Font.small, Font.tiny, Font.bold]) {
      const lines = wrapText(text, 66, font);
      for (const l of lines) expect(inkBox(l, font).width).toBeLessThanOrEqual(66);
      expect(lines.join("").replace(/ /g, "")).toBe(text.replace(/ /g, ""));
    }
  });

  test("a word longer than the line is cut", () => {
    const lines = wrapText("Supercalifragilisticexpialidocious", 30);
    expect(lines.length).toBeGreaterThan(1);
    for (const l of lines) expect(inkBox(l, Font.small).width).toBeLessThanOrEqual(30);
    expect(lines.join("")).toBe("Supercalifragilisticexpialidocious");
  });
});

describe("stepValue", () => {
  test("steps, clamps and wraps", () => {
    expect(stepValue(25, 1, { step: 5, min: 5, max: 60 })).toBe(30);
    expect(stepValue(60, 1, { step: 5, min: 5, max: 60 })).toBe(60);
    expect(stepValue(5, -1, { step: 5, min: 5, max: 60 })).toBe(5);
    expect(stepValue(59, 1, { min: 0, max: 59, wrap: true })).toBe(0);
    expect(stepValue(0, -1, { min: 0, max: 59, wrap: true })).toBe(59);
  });
});
