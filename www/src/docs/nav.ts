import { COMPONENTS, docPath, KIT_DOCS } from "./components";

export const NAV = [
  {
    title: "Getting Started",
    items: [
      { title: "Introduction", path: "/docs" },
      { title: "Installation", path: "/docs/installation" },
      { title: "CLI", path: "/docs/cli" },
      { title: "Theming", path: "/docs/theming" },
      { title: "Animations", path: "/docs/animations" },
      { title: "Blocks", path: "/blocks" },
    ],
  },
  {
    title: "App kit",
    items: KIT_DOCS.map((c) => ({ title: c.title, path: `/docs/kit/${c.slug}` })),
  },
  {
    title: "Components",
    items: COMPONENTS.filter((c) => !c.chart).map((c) => ({ title: c.title, path: docPath(c) })),
  },
  {
    title: "Charts",
    items: COMPONENTS.filter((c) => c.chart).map((c) => ({ title: c.title, path: docPath(c) })),
  },
];
