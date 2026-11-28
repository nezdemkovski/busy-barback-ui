type Field<T> = { read: (value: unknown) => T };

export const setting = {
  text: (fallback = ""): Field<string> => ({
    read: (v) => (typeof v === "string" ? v.trim() : fallback),
  }),
  integer: (fallback: number, { min = -Infinity, max = Infinity } = {}): Field<number> => ({
    read: (v) =>
      typeof v === "number" && isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback,
  }),
  flag: (fallback: boolean): Field<boolean> => ({
    read: (v) => (typeof v === "boolean" ? v : fallback),
  }),
  choice: <T extends string>(options: readonly T[], fallback: T): Field<T> => ({
    read: (v) =>
      typeof v === "string" && (options as readonly string[]).includes(v) ? (v as T) : fallback,
  }),
  color: (fallback: string): Field<string> => ({
    read: (v) =>
      typeof v === "string" && /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(v)
        ? (v.length === 7 ? `${v}FF` : v).toUpperCase()
        : fallback,
  }),
};

export type Settings<S extends Record<string, Field<unknown>>> = {
  [K in keyof S]: S[K] extends Field<infer T> ? T : never;
};

export function readSettings<S extends Record<string, Field<unknown>>>(
  values: Record<string, unknown> | null | undefined,
  schema: S,
): Settings<S> {
  const out = {} as Record<string, unknown>;
  for (const key of Object.keys(schema)) out[key] = schema[key]!.read(values?.[key]);
  return out as Settings<S>;
}
