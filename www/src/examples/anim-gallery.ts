import { anim } from "@ui/lib/elements";
import { layer, status } from "@ui/lib/theme";

export default function AnimGallery() {
  return [
    ...Object.keys(status).map((name, k) =>
      anim(`dot.${name}`, `dot_${name}`, 3 + k * 8, 5, layer.badge),
    ),
    anim("picture", "skeleton_picture", 45, 1, layer.content),
    anim("avatar", "skeleton_avatar", 62, 5, layer.content),
  ];
}
