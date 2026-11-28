import { writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import DESCRIPTIONS from "../src/docs/descriptions.json";

const root = join(import.meta.dir, "../../src");
const files = [...new Bun.Glob("{ui,kit}/*.ts").scanSync(root)];
const program = ts.createProgram(
  files.map((f) => join(root, f)),
  { target: ts.ScriptTarget.ES2020, strict: true },
);
const checker = program.getTypeChecker();

type Prop = {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
};
const out: Record<string, Prop[]> = {};

const descriptions = DESCRIPTIONS as Record<string, string>;

const COMMON: Record<string, string> = {
  key: "Prefix for the element ids, to use the component twice on one screen.",
  z: "Layer (z_index).",
  x: "Left edge.",
  y: "Top edge.",
  width: "Width.",
  height: "Height.",
  index: "The current position.",
  count: "How many there are.",
  values: "The data.",
  items: "The items.",
  text: "The text.",
  value: "The value.",
  color: "Color.",
  font: "Font.",
  align: "Alignment.",
  orientation: "Direction.",
  status: "The status, from `theme.status`.",
  shape: "Which placeholder.",
  kind: "Which badge.",
  picture: "What to show.",
  parts: "The texts, each with its own font and color.",
  avatars: "The avatars, in order.",
};

const humanize = (name: string) => {
  const words = name.replace(/([A-Z])/g, " $1").toLowerCase();
  return `${words[0]!.toUpperCase()}${words.slice(1)}.`;
};

const OVERRIDES: Record<string, string> = {
  "AvatarRowProps.x": "grid.text.x",
  "SegmentedProps.x": "36, the middle",
  "BurstProps.x": "36, the middle",
  "BurstProps.y": "8, the middle",
  "DayTimelineProps.y": "12, the bottom four rows",
  "FitTextProps.fonts": "extra large, bold, small, tiny",
  "OdometerProps.t": "Infinity, done rolling",
  "SegmentedProps.activeColor": "color.background on a plate, else color",
  "StepperProps.x": "36, the middle",
  "TextBlockProps.y": "grid.line[0].y",
  "TextBlockProps.lineStep": "8 for typography.body, else the font's line height",
  "AvatarRowProps.align": "Align.start",
  "AvatarRowProps.radius": "0",
  "AvatarRowSkeletonProps.x": "grid.text.x",
  "AvatarRowSkeletonProps.align": "Align.start",
  "ValueUnitProps.align": "Align.start",
  "ValueUnitProps.font": "Font.small",
  "ValueUnitProps.color": "color.foreground",
  "ValueUnitProps.z": "layer.content",
  "SparklineProps.min": "the series' lowest",
  "SparklineProps.max": "the series' highest",
  "ScrollArrowsProps.end": "height (or width) - 2",
  "WheelPickerProps.y": "centered on the display",
  "WheelPickerProps.prefixWidth": "the widest prefix",
  "AvatarProps.statusSize": "small under 12 px, else regular",
  "AvatarProps.statusCorner": "Corner.bottomRight",
  "AvatarProps.statusColor": "the status's color",
  "PictureProps.statusSize": "small under 12 px, else regular",
  "PictureProps.statusCorner": "Corner.bottomRight",
  "PictureProps.statusColor": "the status's color",
  "StatusDotProps.color": "the status's color",
  "StatusDotAtProps.size": "small under 12 px, else regular",
  "AvatarStackProps.overlap": "a third of the avatar",
  "SkeletonProps.width": "the shape's, or 14",
  "SkeletonProps.height": "the shape's, or 14",
  "SkeletonProps.color": "between the breathing greys",
  "BarChartProps.pinWidth": "2 on even bars, 1 on odd",
};

function declaredIn(node: ts.Node | undefined): string {
  for (let n = node; n; n = n.parent) if (ts.isTypeAliasDeclaration(n)) return n.name.text;
  return "";
}

const defaults: Record<string, Record<string, string>> = {};
const shown = (text: string) => text.replace(/\bcolors\./g, "color.").replace(/\s+/g, " ");

function readDefaults(fn: ts.SignatureDeclarationBase) {
  const param = fn.parameters[0];
  if (
    !param ||
    !param.type ||
    !ts.isTypeReferenceNode(param.type) ||
    !ts.isObjectBindingPattern(param.name)
  )
    return;
  const type = param.type.typeName.getText();
  const map = (defaults[type] ??= {});
  for (const el of param.name.elements) {
    if (el.dotDotDotToken || !el.initializer) continue;
    const name = (el.propertyName ?? el.name).getText();
    map[name] = shown(el.initializer.getText());
  }
}

for (const sf of program.getSourceFiles()) {
  if (!sf.fileName.startsWith(root)) continue;
  const visit = (node: ts.Node) => {
    if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node)) readDefaults(node);
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

for (const sf of program.getSourceFiles()) {
  if (!sf.fileName.startsWith(root)) continue;
  ts.forEachChild(sf, (node) => {
    if (!ts.isTypeAliasDeclaration(node) || !/(Props|Task)$/.test(node.name.text)) return;
    const typeName = node.name.text;
    const type = checker.getTypeAtLocation(node);
    out[typeName] = checker.getPropertiesOfType(type).map((p) => {
      const decl = p.valueDeclaration ?? p.declarations?.[0];
      const t = decl
        ? checker.getTypeOfSymbolAtLocation(p, decl)
        : checker.getDeclaredTypeOfSymbol(p);
      const optional = (p.flags & ts.SymbolFlags.Optional) !== 0;
      const typeText = checker
        .typeToString(checker.getNonNullableType(t), undefined, ts.TypeFormatFlags.NoTruncation)
        .replace(/"(\w+)"/g, "$1");
      const def = OVERRIDES[`${typeName}.${p.name}`] ?? defaults[typeName]?.[p.name];
      return {
        name: p.name,
        type: typeText,
        ...(def ? { default: def } : {}),
        ...(optional ? {} : { required: true }),
        description:
          descriptions[`${typeName}.${p.name}`] ??
          descriptions[`${declaredIn(decl)}.${p.name}`] ??
          COMMON[p.name] ??
          humanize(p.name),
      };
    });
  });
}
writeFileSync(join(import.meta.dir, "../src/docs/api.json"), JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "props types:", Object.keys(out).join(", "));

const examples = [
  ...[...new Bun.Glob("examples/*.ts").scanSync(join(import.meta.dir, "../src"))].filter(
    (f) => !f.endsWith("index.ts"),
  ),
  ...[...new Bun.Glob("blocks/*.ts").scanSync(join(import.meta.dir, "../src"))].filter(
    (f) => !f.endsWith("data.ts"),
  ),
].toSorted();
writeFileSync(
  join(import.meta.dir, "../src/docs/examples-check.ts"),
  `import type { Element } from "@ui/lib/screen";\n${examples
    .map((f, i) => `import e${i} from "@/${f.replace(/\.ts$/, "")}";`)
    .join(
      "\n",
    )}\n\nexport const checked: ((t: number) => Element[])[] = [${examples.map((_, i) => `e${i}`).join(", ")}];\n`,
);
