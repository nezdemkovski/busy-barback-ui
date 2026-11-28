import { skeleton, SkeletonShape } from "@ui/skeleton";

export default () => [
  ...skeleton({ shape: SkeletonShape.picture, x: 14, y: 1 }),
  ...skeleton({ shape: SkeletonShape.lineShort, x: 31, y: 1 }),
  ...skeleton({ shape: SkeletonShape.avatar, x: 31, y: 8 }),
];
