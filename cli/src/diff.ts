export type Line = { kind: " " | "-" | "+"; text: string };

export function diffLines(before: string, after: string): Line[] {
  const a = before.split("\n"),
    b = after.split("\n");
  const n = a.length,
    m = b.length;
  const lcs: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i]![j] =
        a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: Line[] = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: " ", text: a[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) out.push({ kind: "-", text: a[i++]! });
    else out.push({ kind: "+", text: b[j++]! });
  }
  while (i < n) out.push({ kind: "-", text: a[i++]! });
  while (j < m) out.push({ kind: "+", text: b[j++]! });
  return out;
}

export function unified(before: string, after: string, context = 3): string[] {
  const lines = diffLines(before, after);
  const changed = lines.map((l, i) => (l.kind === " " ? -1 : i)).filter((i) => i >= 0);
  if (!changed.length) return [];
  const show = new Set<number>();
  for (const c of changed)
    for (let k = Math.max(0, c - context); k <= Math.min(lines.length - 1, c + context); k++)
      show.add(k);
  const out: string[] = [];
  let last = -1;
  [...show]
    .toSorted((x, y) => x - y)
    .forEach((k) => {
      if (last >= 0 && k > last + 1) out.push("@@");
      out.push(`${lines[k]!.kind}${lines[k]!.text}`);
      last = k;
    });
  return out;
}

export const changes = (before: string, after: string) => {
  let added = 0,
    removed = 0;
  for (const l of diffLines(before, after))
    if (l.kind === "+") added++;
    else if (l.kind === "-") removed++;
  return { added, removed };
};
