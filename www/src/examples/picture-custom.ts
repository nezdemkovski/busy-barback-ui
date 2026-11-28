import { color } from "@ui/lib/theme";
import { picture, Picture } from "@ui/picture";

export default () => [
  ...picture({ picture: Picture.empty, x: 23, y: 1, radius: 3, color: "#3A4452FF", key: "a" }),
  ...picture({
    picture: Picture.empty,
    x: 40,
    y: 3,
    size: 10,
    radius: 2,
    color: color.info,
    key: "b",
  }),
];
