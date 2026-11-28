import { plain, textWidth } from "@ui/lib/font-width";
import { Font, text } from "@ui/lib/elements";
import { color, grid, layer } from "@ui/lib/theme";
import { Picture, picture, pictureOf } from "@ui/picture";
import { progress } from "@ui/progress";
import { MIRA } from "./data";

export function progressRow(title: string, done: number, total: number) {
  const { x } = grid.text;
  const caption = plain(`${done}/${total}`);
  return [
    ...picture({ picture: pictureOf(MIRA.avatar, Picture.empty) }),
    text("title", title, Font.small, color.foreground, x, grid.line[0]!.y, layer.content),
    text("caption", caption, Font.small, color.muted, x, grid.line[1]!.y, layer.content),
    ...progress({ x: x + textWidth(caption) + 3, value: done / total, color: "#F2C14EFF" }),
  ];
}

export default (t: number) => progressRow("Achievements", 12 + (Math.floor(t / 1000) % 29), 40);
