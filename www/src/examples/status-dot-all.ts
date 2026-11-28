import { status, type Status } from "@ui/lib/theme";
import { statusDot } from "@ui/status-dot";

export default () =>
  (Object.keys(status) as Status[]).flatMap((s, k) =>
    statusDot({ status: s, x: 17 + k * 8, y: 5, key: s }),
  );
