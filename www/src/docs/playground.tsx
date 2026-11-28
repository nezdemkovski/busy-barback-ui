import { Align, Font, Orientation, Side } from "@ui/lib/elements";
import type { Element } from "@ui/lib/screen";
import { Status } from "@ui/lib/theme";
import { Fill } from "@ui/box";
import { MarqueeMode } from "@ui/marquee";
import { SegmentedStyle } from "@ui/segmented";
import { CountdownDirection, CountdownHours } from "@ui/countdown";
import { BarLayout } from "@ui/bar-chart";
import { Curve } from "@ui/sparkline";
import { SkeletonShape } from "@ui/skeleton";
import { Corner, StatusDotSize } from "@ui/status-dot";
import { RotateCcwIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { CodeBlock } from "@/components/code-block";
import { ColorPicker } from "@/components/color-picker";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { BarDisplay } from "@/display/bar-display";
import { propsOf, type Prop } from "./components";
import type { PlaygroundSpec } from "./playgrounds";

type Options = { name: string; values: Record<string, string> };

const ENUMS: Record<string, Options> = {
  Align: { name: "Align", values: Align },
  "start | end": { name: "Align", values: { start: Align.start, end: Align.end } },
  Orientation: { name: "Orientation", values: Orientation },
  Fill: { name: "Fill", values: Fill },
  MarqueeMode: { name: "MarqueeMode", values: MarqueeMode },
  SkeletonShape: { name: "SkeletonShape", values: SkeletonShape },
  SegmentedStyle: { name: "SegmentedStyle", values: SegmentedStyle },
  CountdownDirection: { name: "CountdownDirection", values: CountdownDirection },
  CountdownHours: { name: "CountdownHours", values: CountdownHours },
  Side: { name: "Side", values: Side },
  BarLayout: { name: "BarLayout", values: BarLayout },
  Curve: { name: "Curve", values: Curve },
  StatusDotSize: { name: "StatusDotSize", values: StatusDotSize },
  Corner: { name: "Corner", values: Corner },
  "active | online | busy | away | offline": { name: "Status", values: Status },
  "tiny | small | normal | bold | condensed | large | extra_large | superscript": {
    name: "Font",
    values: Font,
  },
};

const COLOR_NAMES = new Set(["to", "background", "frame"]);
const SKIP = new Set(["key", "z", "id", "t"]);

type Range = [min: number, max: number, step: number];
const RANGES: [RegExp, Range][] = [
  [/^x$/, [-8, 80, 1]],
  [/^(y|baseline)$/, [-6, 18, 1]],
  [/^(width|length)$/, [1, 72, 1]],
  [/^height$/, [1, 16, 1]],
  [/^(size|activeSize)$/, [1, 16, 1]],
  [/radius/i, [0, 7, 1]],
  [/(gap|overlap|padding)/i, [0, 10, 1]],
  [/(thickness|ringWidth|borderWidth)/i, [0, 3, 1]],
  [/^(max|count|around)$/, [1, 10, 1]],
  [/^(index|selected)$/, [0, 10, 1]],
  [/^step$/, [1, 10, 1]],
  [/^decimals$/, [0, 3, 1]],
  [/^compactFrom$/, [0, 100, 1]],
  [/^hours$/, [0, 23, 1]],
  [/^minutes$/, [0, 59, 1]],
  [/Ms$/, [0, 5000, 50]],
  [/^rate$/, [60, 3000, 30]],
  [/^(barWidth|cellWidth|cellHeight)$/, [1, 6, 1]],
  [/^(min|max)$/, [-50, 100, 1]],
  [/^prefixWidth$/, [0, 30, 1]],
];

type Control =
  | { kind: "number"; range: Range }
  | { kind: "boolean" }
  | { kind: "color" }
  | { kind: "enum"; options: Options }
  | { kind: "text" }
  | { kind: "choice"; choices: Record<string, unknown> }
  | { kind: "offset" };

function controlFor(p: Prop, spec: PlaygroundSpec): Control | null {
  if (SKIP.has(p.name)) return null;
  if (spec.choices?.[p.name]) return { kind: "choice", choices: spec.choices[p.name]! };
  if (spec.ranges?.[p.name]) return { kind: "number", range: spec.ranges[p.name]! };
  if (ENUMS[p.type]) return { kind: "enum", options: ENUMS[p.type]! };
  if (p.type === "Offset") return { kind: "offset" };
  if (p.type === "boolean") return { kind: "boolean" };
  if (p.type === "number")
    return { kind: "number", range: RANGES.find(([re]) => re.test(p.name))?.[1] ?? [0, 20, 1] };
  if (/color$/i.test(p.name) || COLOR_NAMES.has(p.name)) return { kind: "color" };
  if (p.type === "string") return { kind: "text" };
  return null;
}

const constName = (o: Options, value: unknown) => {
  const key = Object.entries(o.values).find(([, v]) => v === value)?.[0];
  return key ? `${o.name}.${key}` : JSON.stringify(value);
};

function code(
  spec: PlaygroundSpec,
  values: Record<string, unknown>,
  controls: Map<string, Control>,
) {
  const merged: Record<string, unknown> = { ...spec.base, ...values };
  const parts = Object.entries(merged).map(([k, v]) => {
    if (k in values) {
      const c = controls.get(k);
      if (c?.kind === "enum") return `${k}: ${constName(c.options, v)}`;
      if (c?.kind === "choice")
        return `${k}: ${Object.keys(c.choices).find((n) => c.choices[n] === v) ?? "…"}`;
    } else if (spec.baseCode?.[k]) return `${k}: ${spec.baseCode[k]}`;
    if (v && typeof v === "object" && !Array.isArray(v) && controls.get(k)?.kind === "offset")
      return `${k}: { ${Object.entries(v)
        .map(([a, b]) => `${a}: ${b}`)
        .join(", ")} }`;
    return `${k}: ${JSON.stringify(v)}`;
  });
  return `${spec.call}({ ${parts.join(", ")} })`;
}

export function Playground({ spec }: { spec: PlaygroundSpec }) {
  const props = propsOf(spec.props);
  const controls = useMemo(
    () =>
      new Map(
        props.flatMap((p) => {
          const c = controlFor(p, spec);
          return c ? [[p.name, c] as const] : [];
        }),
      ),
    [props, spec],
  );
  const [values, setValues] = useState<Record<string, unknown>>({});
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));
  const value = (k: string) => (k in values ? values[k] : spec.base[k]);

  const draw = (t: number): Element[] => {
    try {
      return ([] as Element[]).concat(
        spec.fn({
          ...spec.base,
          ...values,
          ...(spec.animate ? { t: spec.loop ? t % spec.loop : t } : {}),
        } as never),
      );
    } catch {
      return [];
    }
  };

  return (
    <div className="mt-6 overflow-hidden rounded-lg border">
      <div className="flex items-center justify-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-6">
        <BarDisplay draw={draw} scale={7} />
      </div>
      <div className="grid gap-x-6 gap-y-4 border-t p-4 sm:grid-cols-2">
        {props
          .filter((p) => controls.has(p.name))
          .map((p) => {
            const c = controls.get(p.name)!;
            const v = value(p.name);
            const changed = p.name in values;
            return (
              <label key={p.name} className="grid gap-1.5">
                <span className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-mono text-[0.8rem]">{p.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {changed || v !== undefined
                      ? c.kind === "number"
                        ? String(v)
                        : ""
                      : (p.default ?? "")}
                  </span>
                </span>
                {c.kind === "number" && (
                  <Slider
                    min={c.range[0]}
                    max={c.range[1]}
                    step={c.range[2]}
                    value={[
                      typeof v === "number" ? v : Number.parseFloat(p.default ?? "") || c.range[0],
                    ]}
                    onValueChange={([n]) => set(p.name, n)}
                    className={changed || v !== undefined ? "" : "opacity-50"}
                  />
                )}
                {c.kind === "offset" && (
                  <div className="grid grid-cols-2 gap-3">
                    {(["x", "y"] as const).map((axis) => {
                      const o = (v ?? {}) as Record<string, number>;
                      return (
                        <div key={axis} className="flex items-center gap-2">
                          <span className="w-11 shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">
                            {axis} {o[axis] ?? 0}
                          </span>
                          <Slider
                            min={-6}
                            max={6}
                            step={1}
                            value={[o[axis] ?? 0]}
                            onValueChange={([n]) => set(p.name, { ...o, [axis]: n })}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
                {c.kind === "boolean" && (
                  <Switch
                    checked={typeof v === "boolean" ? v : p.default === "true"}
                    onCheckedChange={(b) => set(p.name, b)}
                  />
                )}
                {c.kind === "color" && (
                  <ColorPicker
                    value={typeof v === "string" ? v : undefined}
                    onChange={(col) => set(p.name, col)}
                    placeholder={p.default ?? "default"}
                  />
                )}
                {c.kind === "text" && (
                  <input
                    value={typeof v === "string" ? v : ""}
                    placeholder={p.default}
                    onChange={(e) => set(p.name, e.target.value)}
                    className="h-8 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                )}
                {(c.kind === "enum" || c.kind === "choice") && (
                  <select
                    value={
                      c.kind === "enum"
                        ? String(v ?? "")
                        : (Object.keys(c.choices).find((n) => c.choices[n] === v) ?? "")
                    }
                    onChange={(e) =>
                      set(p.name, c.kind === "enum" ? e.target.value : c.choices[e.target.value])
                    }
                    className="h-8 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {v === undefined && <option value="">{p.default ?? "—"}</option>}
                    {c.kind === "enum"
                      ? Object.entries(c.options.values).map(([k, val]) => (
                          <option key={k} value={val}>
                            {c.options.name}.{k}
                          </option>
                        ))
                      : Object.keys(c.choices).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                  </select>
                )}
              </label>
            );
          })}
      </div>
      <div className="flex items-start gap-2 border-t p-4">
        <CodeBlock code={code(spec, values, controls)} className="min-w-0 flex-1" />
        <Button
          variant="outline"
          size="icon"
          className="size-9 shrink-0"
          onClick={() => setValues({})}
          title="Reset"
        >
          <RotateCcwIcon />
          <span className="sr-only">Reset</span>
        </Button>
      </div>
    </div>
  );
}
