import { color, grid } from "@ui/lib/theme";
import { marquee, marqueeMask } from "@ui/marquee";
import { Picture, picture, pictureOf } from "@ui/picture";
import { scrollArrows } from "@ui/scroll";
import { PEOPLE, type Person } from "./data";
import { pick, type Input } from "@/display/input";

export function personRow(person: Person, t: number) {
  const { x, width } = grid.text;
  return [
    marqueeMask({ x }),
    ...picture({ picture: pictureOf(person.avatar, Picture.empty), status: person.status }),
    marquee({ id: "name", text: person.name, x, y: grid.line[0]!.y, width, t }),
    marquee({
      id: "activity",
      text: person.activity,
      x,
      y: grid.line[1]!.y,
      width,
      t,
      color: color.muted,
    }),
  ];
}

export default (t: number, input?: Input) => {
  const people = PEOPLE.slice(0, 5);
  const index = pick(input, t, people.length, 2500);
  return [...personRow(people[index]!, t), ...scrollArrows({ index, count: people.length })];
};

export const interactive = true;
