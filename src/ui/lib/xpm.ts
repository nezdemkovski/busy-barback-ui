import { generateXpm2 } from "@busy-app/busy-lib";

const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcde";

export type Pixels = ReturnType<typeof pixels>;

export function pixels(width: number, height: number) {
  const px: (string | null)[] = Array.from({ length: width * height }, () => null);
  return {
    set(x: number, y: number, color: string | null) {
      if (x >= 0 && y >= 0 && x < width && y < height) px[y * width + x] = color;
    },
    get(x: number, y: number): string | null {
      return x >= 0 && y >= 0 && x < width && y < height ? px[y * width + x]! : null;
    },
    rect(x: number, y: number, w: number, h: number, color: string | null) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, color);
    },
    line(x0: number, y0: number, x1: number, y1: number, color: string | null) {
      const dx = Math.abs(x1 - x0),
        dy = -Math.abs(y1 - y0),
        sx = x0 < x1 ? 1 : -1,
        sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this.set(x0, y0, color);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          x0 += sx;
        }
        if (e2 <= dx) {
          err += dx;
          y0 += sy;
        }
      }
    },
    disc(cx: number, cy: number, r: number, color: string | null) {
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++)
          if (i * i + j * j <= r * r + r) this.set(cx + i, cy + j, color);
    },
    sprite(
      grid: string[],
      palette: Record<string, string | null>,
      x: number,
      y: number,
      mirror = false,
    ) {
      grid.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = palette[row[i]!];
          if (c) this.set(x + (mirror ? row.length - 1 - i : i), y + j, c);
        }
      });
    },
    xpm(): string {
      const colors = [
        ...new Set(px.filter((c): c is string => c !== null).map((c) => c.slice(0, 7))),
      ];
      if (colors.length > KEYS.length)
        throw new Error(`xpm: ${colors.length} colors, at most ${KEYS.length}`);
      const key = new Map(colors.map((c, i) => [c, KEYS[i]!]));
      const rows = Array.from({ length: height }, (_, y) =>
        Array.from({ length: width }, (__, x) => {
          const c = px[y * width + x];
          return c ? key.get(c.slice(0, 7))! : ".";
        }).join(""),
      );
      return generateXpm2({
        palette: { ".": "none", ...Object.fromEntries(colors.map((c) => [key.get(c)!, c])) },
        grid: rows,
      });
    },
  };
}

export function xpmSize(data: string): { width: number; height: number } | null {
  const line = data.split("\n", 2)[1];
  if (!line) return null;
  const [width, height] = line.trim().split(/\s+/).map(Number);
  return width && height ? { width, height } : null;
}
