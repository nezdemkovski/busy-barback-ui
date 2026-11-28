import { skeleton, SkeletonShape } from "@ui/skeleton";

export default () => [
  ...skeleton({ shape: SkeletonShape.picture, x: 14, y: 1, key: "a" }),
  ...skeleton({ width: 10, height: 10, x: 31, y: 3, key: "b" }),
  ...skeleton({ width: 16, height: 4, x: 44, y: 6, radius: 2, key: "c" }),
];
