import { createInterface } from "node:readline/promises";

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code: number) => (s: string) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);

export const c = {
  dim: paint(2),
  bold: paint(1),
  red: paint(31),
  green: paint(32),
  yellow: paint(33),
  cyan: paint(36),
};

let silent = false;
export const setSilent = (v: boolean) => (silent = v);
export const log = (...parts: string[]) => {
  if (!silent) console.log(...parts);
};
export const warn = (msg: string) => console.error(c.yellow(msg));

export const interactive = () => Boolean(process.stdin.isTTY && process.stdout.isTTY);

export async function confirm(question: string, fallback = false): Promise<boolean> {
  if (!interactive()) return fallback;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(`${question} ${fallback ? "(Y/n)" : "(y/N)"} `))
      .trim()
      .toLowerCase();
    return answer ? answer === "y" || answer === "yes" : fallback;
  } finally {
    rl.close();
  }
}

export function printDiff(lines: string[]) {
  for (const l of lines)
    log(l === "@@" ? c.cyan("@@") : l[0] === "+" ? c.green(l) : l[0] === "-" ? c.red(l) : c.dim(l));
}
