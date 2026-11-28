import { join } from "node:path";
import { buildAnims } from "./build";
import { skeletonAnims } from "./skeleton";
import { statusDotAnims } from "./status-dot";

const root = join(import.meta.dir, "../..");
await buildAnims(
  [...skeletonAnims(), ...statusDotAnims()],
  join(root, "src/animations"),
  join(root, "tools/.cache"),
);
