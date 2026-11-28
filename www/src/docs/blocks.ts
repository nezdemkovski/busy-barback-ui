export type BlockDoc = { name: string; title: string; description: string; uses: string[] };

export const BLOCKS: BlockDoc[] = [
  {
    name: "person-row",
    title: "Person row",
    description: "A picture with a status dot, a name and an activity.",
    uses: ["picture", "status-dot", "marquee", "scroll"],
  },
  {
    name: "loading-row",
    title: "Loading row",
    description: "Skeletons in place of the content until it loads.",
    uses: ["picture", "skeleton", "status-dot", "marquee"],
  },
  {
    name: "long-text-row",
    title: "Long text",
    description: "Text that doesn't fit scrolls back and forth.",
    uses: ["picture", "status-dot", "marquee"],
  },
  {
    name: "online-friends",
    title: "Online friends",
    description: "A count over a row of avatars.",
    uses: ["picture", "status-dot", "avatar"],
  },
  {
    name: "progress-row",
    title: "Progress row",
    description: "A value with a progress bar after it.",
    uses: ["picture", "progress"],
  },
  {
    name: "detail-card",
    title: "Detail card",
    description: "Full-width text, scrolled one line at a time.",
    uses: ["scroll"],
  },
];
