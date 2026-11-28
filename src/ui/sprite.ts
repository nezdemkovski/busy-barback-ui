import { id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

export type Sprite = { palette: Record<string, string>; frames: string[][] };

export const spriteFrame = (sprite: Sprite, t: number, fps = 8, loop = true) => {
  const n = Math.floor((t * fps) / 1000);
  return loop ? n % sprite.frames.length : Math.min(n, sprite.frames.length - 1);
};

export const spriteSize = (sprite: Sprite) => ({
  width: Math.max(...sprite.frames[0]!.map((r) => r.length)),
  height: sprite.frames[0]!.length,
});

const rendered = new Map<Sprite, Map<string, string>>();
const MAX_SPRITES = 8;

function frameXpm(sprite: Sprite, frame: number, mirror: boolean) {
  let byFrame = rendered.get(sprite);
  if (!byFrame) {
    if (rendered.size >= MAX_SPRITES) rendered.clear();
    rendered.set(sprite, (byFrame = new Map()));
  }
  const k = `${frame}|${mirror ? 1 : 0}`;
  let data = byFrame.get(k);
  if (!data) {
    const { width, height } = spriteSize(sprite);
    const px = pixels(width, height);
    px.sprite(sprite.frames[frame]!, sprite.palette, 0, 0, mirror);
    data = px.xpm();
    byFrame.set(k, data);
  }
  return data;
}

export type SpriteProps = {
  sprite: Sprite;
  x: number;
  y: number;
  frame?: number;
  mirror?: boolean;
  z?: number;
  key?: string;
};

export const sprite = ({
  sprite: s,
  x,
  y,
  frame = 0,
  mirror = false,
  z = layer.picture,
  key,
}: SpriteProps): Element[] => [
  {
    id: id(key, "sprite"),
    type: "xpmbitmap",
    data: frameXpm(s, frame % s.frames.length, mirror),
    x,
    y,
    z_index: z,
  },
];
