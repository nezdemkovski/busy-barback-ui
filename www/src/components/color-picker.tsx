import { HexAlphaColorPicker, HexColorInput } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const full = (c: string) => (c.length === 7 ? `${c}ff` : c);

export function ColorPicker({
  value,
  onChange,
  placeholder,
}: {
  value: string | undefined;
  onChange: (color: string) => void;
  placeholder?: string;
}) {
  const shown = value ? full(value.toLowerCase()) : undefined;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-8 w-full items-center gap-2 rounded-md border bg-background px-2 text-left font-mono text-xs shadow-xs hover:bg-accent"
        >
          <span
            className={cn(
              "size-4 shrink-0 rounded-sm ring-1 ring-black/10 dark:ring-white/15",
              !shown &&
                "bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] [background-size:6px_6px]",
            )}
            style={shown ? { background: shown } : undefined}
          />
          <span className={cn("truncate", !shown && "text-muted-foreground")}>
            {shown ? shown.toUpperCase() : placeholder}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto space-y-3">
        <HexAlphaColorPicker
          color={shown ?? "#ffffffff"}
          onChange={(c) => onChange(full(c).toUpperCase())}
        />
        <HexColorInput
          alpha
          prefixed
          color={shown ?? "#ffffffff"}
          onChange={(c) => onChange(full(c).toUpperCase())}
          className="h-8 w-full rounded-md border bg-background px-2 font-mono text-xs uppercase outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </PopoverContent>
    </Popover>
  );
}
