import type { AnimSpec } from "@anims/build";
import { Canvas } from "@anims/canvas";
import { skeletonAnims } from "@anims/skeleton";
import { statusDotAnims } from "@anims/status-dot";
import SPINNER from "./stock-spinner.json";

const specs = new Map<string, AnimSpec>(
  [...skeletonAnims(), ...statusDotAnims()].map((s) => [s.name, s]),
);
const frames = new Map<string, Canvas[]>();

specs.set("stock:shared/spinner_front_8x8.anim", {
  name: "stock:shared/spinner_front_8x8.anim",
  w: SPINNER.w,
  h: SPINNER.h,
  fps: SPINNER.fps,
  frames: SPINNER.frames.length,
  mode: "argb8888",
  draw: (c, p) => {
    const f = SPINNER.frames[Math.round(p * SPINNER.frames.length) % SPINNER.frames.length]!;
    f.forEach((hex, i) => {
      if (hex !== "000000")
        c.set(
          i % SPINNER.w,
          Math.floor(i / SPINNER.w),
          `#${hex.slice(4, 6)}${hex.slice(2, 4)}${hex.slice(0, 2)}`,
        );
    });
  },
});

export const registerAnim = (spec: AnimSpec) => {
  specs.set(spec.name, spec);
  frames.delete(spec.name);
};

export function animFrame(name: string, t: number): Canvas | null {
  const spec = specs.get(name);
  if (!spec) return null;
  let list = frames.get(name);
  if (!list) {
    list = Array.from({ length: spec.frames }, (_, k) => {
      const c = new Canvas(spec.w, spec.h);
      spec.draw(c, k / spec.frames);
      return c;
    });
    frames.set(name, list);
  }
  return list[Math.floor((t / 1000) * spec.fps) % spec.frames]!;
}
