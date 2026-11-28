import { Status } from "@ui/lib/theme";
import { statusDot, StatusDotSize } from "@ui/status-dot";

export default () =>
  (Object.keys(Status) as Status[]).flatMap((s, k) =>
    statusDot({ status: s, size: StatusDotSize.small, x: 26 + k * 4, y: 6, key: s }),
  );
