import { legend } from "@ui/legend";
import { Orientation } from "@ui/lib/elements";
import { pie } from "@ui/ring";

const disk = [
  { label: "GAMES", value: 412 },
  { label: "APPS", value: 180 },
  { label: "FREE", value: 96 },
];

export default () => [
  ...pie({ values: disk.map((d) => d.value) }),
  ...legend({
    items: disk.map((d) => ({ label: d.label })),
    x: 19,
    y: 1,
    orientation: Orientation.vertical,
    lineStep: 5,
  }),
];
