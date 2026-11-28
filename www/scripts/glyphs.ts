import { writeFileSync } from "node:fs";
import { join } from "node:path";
import FONTS from "../src/display/fonts.json";

type Glyph = [advance: number, width: number, rows: number[]];
const g = (FONTS as unknown as Record<string, { g: Record<string, Glyph> }>).extra_large!.g;
const rowsOf = (r: number[]) => Array.from({ length: 12 }, (_, i) => r[i] ?? 0);
const lines: string[] = [];
for (let c = 32; c < 127; c++) {
  const ch = String.fromCharCode(c);
  const [adv, w, rows] = g[ch] ?? g["?"]!;
  const code =
    adv.toString(36) +
    w.toString(36) +
    rowsOf(rows)
      .map((r) => r.toString(16).padStart(3, "0"))
      .join("");
  lines.push(`  ${JSON.stringify(ch)}: ${JSON.stringify(code)},`);
}
writeFileSync(
  join(import.meta.dir, "../../src/ui/lib/glyphs.ts"),
  `export const GLYPH_ROWS = 12;\n\nexport const GLYPHS: Record<string, string> = {\n${lines.join("\n")}\n};\n`,
);
console.log(lines.length, "glyphs");
