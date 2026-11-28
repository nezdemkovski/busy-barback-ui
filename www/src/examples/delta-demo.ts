import { delta } from "@ui/delta";

export default () => [
  ...delta({ value: 1.3, x: 24, baseline: 6, key: "up" }),
  ...delta({ value: -2.4, x: 24, baseline: 14, key: "down" }),
];
