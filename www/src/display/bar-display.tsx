import type { Element } from "@ui/lib/screen";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { render } from "./render";

const SIZE = { front: [72, 16], back: [160, 80] } as const;

type Props = {
  draw: (t: number) => Element[];
  scale?: number;
  side?: keyof typeof SIZE;
  className?: string;
};

export function BarDisplay({ draw, scale = 8, side = "front", className }: Props) {
  const [W, H] = SIZE[side];
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = scale * dpr;
    canvas.width = W * s;
    canvas.height = H * s;
    const gap = s >= 6 ? Math.max(1, Math.round(s / 7)) : 0;
    const start = performance.now();
    let raf = 0,
      last = -1,
      visible = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < 33) return;
      last = now;
      const t = Math.max(0, now - start);
      const px = render(drawRef.current(t), { t, side, width: W, height: H });
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 3;
          const r = px[i]!,
            g = px[i + 1]!,
            b = px[i + 2]!;
          ctx.fillStyle = r || g || b ? `rgb(${r},${g},${b})` : "#0d0d0d";
          ctx.fillRect(x * s, y * s, s - gap, s - gap);
        }
    };
    const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
    io.observe(canvas);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [scale, side, W, H]);
  return (
    <div
      className={cn(
        "inline-block max-w-full rounded-xl bg-[#050505] p-3 shadow-sm ring-1 ring-black/10 dark:ring-white/10",
        className,
      )}
    >
      <canvas
        ref={ref}
        style={{ width: W * scale, aspectRatio: `${W} / ${H}` }}
        className="block h-auto max-w-full [image-rendering:pixelated]"
      />
    </div>
  );
}
