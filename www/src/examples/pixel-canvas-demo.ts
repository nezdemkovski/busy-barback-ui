import { bitmap } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";
import { pixels } from "@ui/lib/xpm";

const px = pixels(72, 16);
px.disc(12, 7, 4, color.warning);
px.line(0, 15, 71, 15, color.track);
px.line(24, 14, 40, 4, color.info);
px.line(40, 4, 52, 10, color.info);
px.line(52, 10, 70, 2, color.info);
for (let x = 0; x < 72; x += 6) px.set(x, 14, color.muted);
const art = px.xpm();

export default () => [bitmap("canvas", art, 0, 0, 2)];
