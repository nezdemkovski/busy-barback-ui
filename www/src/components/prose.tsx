import type * as React from "react";
import { cn } from "@/lib/utils";

export function Md({ children }: { children: string }) {
  return (
    <>
      {children
        .split(/(`[^`]+`)/)
        .map((part, i) => (part.startsWith("`") ? <Code key={i}>{part.slice(1, -1)}</Code> : part))}
    </>
  );
}

export const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="relative rounded-md bg-muted px-[0.3rem] py-[0.2rem] font-mono text-[0.8rem] break-words">
    {children}
  </code>
);

export const H1 = ({ children }: { children: React.ReactNode }) => (
  <h1 className="scroll-m-20 text-3xl font-semibold tracking-tight sm:text-4xl">{children}</h1>
);

export const Lead = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[1.05rem] text-balance text-muted-foreground sm:text-base">{children}</p>
);

export const H2 = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <h2
    className={cn(
      "mt-12 scroll-m-20 border-b pb-2 text-xl font-semibold tracking-tight first:mt-0",
      className,
    )}
  >
    {children}
  </h2>
);

export const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mt-8 scroll-m-20 text-lg font-semibold tracking-tight">{children}</h3>
);

export const P = ({ children }: { children: React.ReactNode }) => (
  <p className="leading-relaxed [&:not(:first-child)]:mt-4">{children}</p>
);

export const Ul = ({ children }: { children: React.ReactNode }) => (
  <ul className="my-4 ml-6 list-disc [&>li]:mt-2">{children}</ul>
);

export const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="font-medium underline underline-offset-4">
    {children}
  </a>
);
