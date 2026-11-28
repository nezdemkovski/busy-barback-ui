import { sprite, spriteFrame, type Sprite } from "@ui/sprite";

const critter: Sprite = {
  palette: { o: "#E8A33AFF", w: "#FFFFFFFF", k: "#000000FF", p: "#C0607AFF" },
  frames: [
    [
      "..o...o..",
      ".ooo.ooo.",
      ".ooooooo.",
      "oowkoowko",
      "ooooopooo",
      ".ooooooo.",
      ".o.o.o.o.",
      "o.o...o.o",
    ],
    [
      "..o...o..",
      ".ooo.ooo.",
      ".ooooooo.",
      "oowkoowko",
      "ooooopooo",
      ".ooooooo.",
      ".o.o.o.o.",
      ".o.o.o.o.",
    ],
  ],
};

export default (t: number) => {
  const lap = 6000,
    p = (t % lap) / lap;
  const back = p >= 0.5;
  const x = Math.round((back ? 1 - (p - 0.5) * 2 : p * 2) * 62);
  return sprite({ sprite: critter, x, y: 7, frame: spriteFrame(critter, t, 6), mirror: back });
};
