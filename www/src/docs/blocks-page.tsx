import { ComponentPreview } from "@/components/component-preview";
import { A, H1, Lead, P } from "@/components/prose";
import { href } from "@/lib/router";
import { BLOCKS } from "./blocks";
import { COMPONENTS, docPath } from "./components";

export function BlocksPage() {
  return (
    <>
      <div className="space-y-2">
        <H1>Blocks</H1>
        <Lead>
          Whole screens built from the components. Copy one into your app and make it yours.
        </Lead>
      </div>
      <P>
        Blocks are examples, not part of the library. Each is a single file that only uses
        components, so you can see how they fit together.
      </P>
      {BLOCKS.map((b) => (
        <section key={b.name} id={b.name} className="mt-12 scroll-m-20">
          <h2 className="text-xl font-semibold tracking-tight">{b.title}</h2>
          <p className="mt-1 text-muted-foreground">{b.description}</p>
          <ComponentPreview name={`blocks/${b.name}`} />
          <p className="text-sm text-muted-foreground">
            Uses{" "}
            {b.uses.map((u, i) => {
              const doc = COMPONENTS.find((c) => c.registry === u);
              return (
                <span key={u}>
                  {i > 0 && ", "}
                  {doc ? <A href={href(docPath(doc))}>{doc.title}</A> : u}
                </span>
              );
            })}
            .
          </p>
        </section>
      ))}
    </>
  );
}
