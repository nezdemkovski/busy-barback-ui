import { NAV } from "@/docs/nav";
import { href } from "@/lib/router";
import { cn } from "@/lib/utils";

export function DocsSidebar({ route }: { route: string }) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 pr-4 md:block">
      {NAV.map((section) => (
        <div key={section.title} className="mb-6">
          <h4 className="mb-2 px-2 text-xs font-medium text-muted-foreground">{section.title}</h4>
          <ul className="grid gap-0.5">
            {section.items.map((it) => (
              <li key={it.path}>
                <a
                  href={href(it.path)}
                  className={cn(
                    "flex h-8 items-center rounded-md px-2 text-sm transition-colors hover:bg-accent",
                    route === it.path
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-foreground/80",
                  )}
                >
                  {it.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </aside>
  );
}

export function Pager({ route }: { route: string }) {
  const all = NAV.flatMap((s) => s.items);
  const i = all.findIndex((it) => it.path === route);
  const prev = all[i - 1],
    next = all[i + 1];
  return (
    <div className="mt-16 flex items-center justify-between border-t pt-6 text-sm">
      {prev ? (
        <a href={href(prev.path)} className="text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={href(next.path)} className="text-muted-foreground hover:text-foreground">
          {next.title} →
        </a>
      )}
    </div>
  );
}
