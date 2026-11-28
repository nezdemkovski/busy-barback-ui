import { FileCodeIcon, TerminalIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

const cache = new Map<string, string>();

let highlighter: Promise<HighlighterCore> | null = null;
const getHighlighter = () =>
  (highlighter ??= createHighlighterCore({
    themes: [import("@shikijs/themes/github-light-default"), import("@shikijs/themes/vesper")],
    langs: [import("@shikijs/langs/typescript"), import("@shikijs/langs/bash")],
    engine: createJavaScriptRegexEngine(),
  }));

const LANGS = new Set(["ts", "typescript", "bash"]);

async function highlight(code: string, lang: string) {
  const h = await getHighlighter();
  return h.codeToHtml(code, {
    lang: LANGS.has(lang) ? lang : "text",
    themes: { light: "github-light-default", dark: "vesper" },
    defaultColor: "light",
  });
}

function useHighlighted(code: string, lang: string) {
  const key = `${lang}\n${code}`;
  const [html, setHtml] = useState(() => cache.get(key) ?? null);
  useEffect(() => {
    if (cache.has(key)) return setHtml(cache.get(key)!);
    let live = true;
    void highlight(code, lang).then((h) => {
      cache.set(key, h);
      if (live) setHtml(h);
    });
    return () => {
      live = false;
    };
  }, [key, code, lang]);
  return html;
}

export type CodeBlockProps = {
  code: string;
  lang?: string;
  title?: string;
  lineNumbers?: boolean;
  collapsible?: boolean;
  bare?: boolean;
  className?: string;
};

export function CodeBlock({
  code,
  lang = "ts",
  title,
  lineNumbers = code.includes("\n"),
  collapsible = false,
  bare = false,
  className,
}: CodeBlockProps) {
  const html = useHighlighted(code, lang);
  const [open, setOpen] = useState(!collapsible);
  const Icon = lang === "bash" ? TerminalIcon : FileCodeIcon;
  return (
    <figure
      data-line-numbers={lineNumbers || undefined}
      className={cn(
        "group/code relative overflow-hidden bg-code text-[13px]",
        !bare && "rounded-xl border",
        className,
      )}
    >
      {title && (
        <figcaption className="flex h-11 items-center gap-2 border-b px-4 font-mono text-[13px] text-muted-foreground">
          <Icon className="size-4 opacity-70" />
          <span className="truncate">{title}</span>
          <CopyButton value={code} className="ml-auto -mr-2" />
        </figcaption>
      )}
      {!title && (
        <CopyButton
          value={code}
          className="absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover/code:opacity-100 focus-visible:opacity-100"
        />
      )}
      <div
        className={cn(
          "code no-scrollbar overflow-auto overscroll-contain py-3.5 font-mono leading-[1.85] [&_pre]:outline-none",
          lineNumbers ? "pr-4" : "px-4",
          open ? "max-h-96" : "max-h-28 overflow-hidden",
        )}
      >
        {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <pre>{code}</pre>}
      </div>
      {!open && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-code/30 via-code/85 to-code pb-2">
          <Button
            size="sm"
            variant="outline"
            className="relative z-10 rounded-lg bg-background text-foreground shadow-none hover:bg-muted dark:bg-background dark:hover:bg-muted"
            onClick={() => setOpen(true)}
          >
            View Code
          </Button>
        </div>
      )}
    </figure>
  );
}
