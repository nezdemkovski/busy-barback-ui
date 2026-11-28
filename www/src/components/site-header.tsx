import { MenuIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { NAV } from "@/docs/nav";
import { href } from "@/lib/router";
import { cn } from "@/lib/utils";
import { ModeToggle } from "./mode-toggle";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2 0-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

export const GITHUB = "https://github.com/nezdemkovski/busy-barback-ui";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 8 6"
      className={cn("size-5", className)}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect x="0" y="0" width="8" height="6" rx="1" className="fill-foreground" />
      <rect x="1" y="1" width="2" height="2" className="fill-background" />
      <rect x="4" y="1" width="3" height="1" className="fill-background" />
      <rect x="4" y="3" width="2" height="1" className="fill-background opacity-60" />
    </svg>
  );
}

function MobileNav({ route }: { route: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" className="size-8" onClick={() => setOpen(!open)}>
        {open ? <XIcon /> : <MenuIcon />}
        <span className="sr-only">Menu</span>
      </Button>
      {open && (
        <nav className="fixed inset-x-0 top-14 bottom-0 overflow-y-auto border-t bg-background px-4 py-6">
          {NAV.map((section) => (
            <div key={section.title} className="mb-6">
              <h4 className="mb-2 text-xs font-medium text-muted-foreground">{section.title}</h4>
              {section.items.map((it) => (
                <a
                  key={it.path}
                  href={href(it.path)}
                  className={cn(
                    "block py-1.5 text-lg",
                    route === it.path ? "font-medium" : "text-foreground/80",
                  )}
                >
                  {it.title}
                </a>
              ))}
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}

const link = (path: string, title: string, active: boolean) => (
  <a
    href={href(path)}
    className={cn(
      "text-sm transition-colors hover:text-foreground",
      active ? "text-foreground" : "text-muted-foreground",
    )}
  >
    {title}
  </a>
);

export function SiteHeader({ route }: { route: string }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-6 px-4 sm:px-6">
        <a href={href("/")} className="flex items-center gap-2 font-semibold whitespace-nowrap">
          <Logo />
          busy-barback/ui
        </a>
        <nav className="hidden items-center gap-5 md:flex">
          {link(
            "/docs",
            "Docs",
            route.startsWith("/docs") &&
              !route.startsWith("/docs/components") &&
              !route.startsWith("/docs/charts"),
          )}
          {link("/docs/components/picture", "Components", route.startsWith("/docs/components"))}
          {link("/docs/charts/bar-chart", "Charts", route.startsWith("/docs/charts"))}
          {link("/blocks", "Blocks", route === "/blocks")}
          {link("/docs/theming", "Theming", route === "/docs/theming")}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" size="icon" className="size-8">
            <a href={GITHUB} target="_blank" rel="noreferrer">
              <GithubIcon />
              <span className="sr-only">GitHub</span>
            </a>
          </Button>
          <ModeToggle />
          <MobileNav route={route} />
        </div>
      </div>
    </header>
  );
}
