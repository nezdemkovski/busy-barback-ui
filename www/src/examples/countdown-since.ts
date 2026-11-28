import { countdown, CountdownDirection, CountdownHours } from "@ui/countdown";
import { Align } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";

const started = Date.now() - 3725_000;

export default () =>
  countdown({
    at: started,
    direction: CountdownDirection.since,
    hours: CountdownHours.always,
    x: 36,
    y: 6,
    align: Align.center,
    color: color.success,
  });
