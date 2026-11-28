import { box } from "@ui/box";
import { Status } from "@ui/lib/theme";
import { Corner, statusDot, statusDotAt } from "@ui/status-dot";

const area = { x: 29, y: 1, width: 14, height: 14 };

export default () => [
  box({ ...area, color: "#3A4452FF", radius: 2 }),
  ...([Corner.topLeft, Corner.topRight, Corner.bottomLeft, Corner.bottomRight] as const).flatMap(
    (corner, k) =>
      statusDot({
        status: Status.online,
        ...statusDotAt({ box: area, corner }),
        z: 6,
        key: `${k}`,
      }),
  ),
];
