import { CodeBlock } from "@/components/code-block";
import { ComponentPreview } from "@/components/component-preview";
import { A, Code, H1, H2, H3, Lead, Md, P, Ul } from "@/components/prose";
import { href } from "@/lib/router";
import { source, withDependencies } from "@/lib/registry";
import type { ComponentDoc } from "./components";
import { COMPONENTS, propsOf, docPath } from "./components";
import { Playground } from "./playground";
import { PLAYGROUNDS } from "./playgrounds";

const docOf = (registry: string) => COMPONENTS.find((c) => c.registry === registry);

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const items = withDependencies(doc.registry);
  const self = items[items.length - 1]!;
  const isCore = (i: (typeof items)[number]) =>
    i.files.every((f) => f.path.startsWith("src/ui/lib/"));
  const deps = items.slice(0, -1).filter((i) => !isCore(i));
  const anims = items.flatMap((i) =>
    i.files.filter((f) => f.path.endsWith(".anim")).map((f) => f.target),
  );
  return (
    <>
      <div className="space-y-2">
        <H1>{doc.title}</H1>
        <Lead>{doc.description}</Lead>
      </div>
      {doc.preview && <ComponentPreview name={doc.preview} />}
      <H2 className={doc.preview ? undefined : "mt-10"}>Installation</H2>
      <P>
        With the <A href={href("/docs/cli")}>CLI</A>, which copies everything it needs too:
      </P>
      <CodeBlock
        lang="bash"
        className="mt-4"
        code={`npx busy-barback-ui@latest fetch ${self.name}`}
      />
      <P>Or copy and paste the following code into your project.</P>
      {self.files
        .filter((f) => source(f.path) !== null)
        .map((f) => (
          <CodeBlock key={f.path} title={f.target} code={source(f.path)!} className="mt-4" />
        ))}
      {!isCore(self) && items.some(isCore) && (
        <P>
          It builds on the core, <Code>src/ui/lib</Code>, which you copy once: see{" "}
          <A href={href("/docs/installation")}>Installation</A>.
        </P>
      )}
      {deps.length > 0 && (
        <>
          <P>It also needs:</P>
          <Ul>
            {deps.map((d) => {
              const page = docOf(d.name);
              return (
                <li key={d.name}>
                  {page ? <A href={href(docPath(page))}>{page.title}</A> : d.title}
                  {": "}
                  {d.files
                    .filter((f) => !f.path.endsWith(".anim"))
                    .map((f, i) => (
                      <span key={f.path}>
                        {i > 0 && ", "}
                        <Code>{f.target}</Code>
                      </span>
                    ))}
                </li>
              );
            })}
          </Ul>
        </>
      )}
      {anims.length > 0 && (
        <>
          <P>And these animations, prebuilt for the default theme:</P>
          <Ul>
            {anims.map((a) => (
              <li key={a}>
                <Code>{a}</Code>
              </li>
            ))}
          </Ul>
        </>
      )}
      <H2>Usage</H2>
      <CodeBlock code={doc.usage.imports} className="mt-4" />
      <CodeBlock code={doc.usage.code} className="mt-4" />
      {doc.notes && (
        <Ul>
          {doc.notes.map((n) => (
            <li key={n}>
              <Md>{n}</Md>
            </li>
          ))}
        </Ul>
      )}
      {doc.examples && (
        <>
          <H2>Examples</H2>
          {doc.examples.map((ex) => (
            <div key={ex.name}>
              <H3>{ex.title}</H3>
              {ex.text && (
                <P>
                  <Md>{ex.text}</Md>
                </P>
              )}
              <ComponentPreview name={ex.name} />
            </div>
          ))}
        </>
      )}
      {PLAYGROUNDS[doc.slug] && (
        <>
          <H2>Playground</H2>
          <P>
            Change any prop and see it on the display. The code under it is the call you'd write.
          </P>
          {PLAYGROUNDS[doc.slug]!.map((spec) => (
            <div key={spec.call}>
              {PLAYGROUNDS[doc.slug]!.length > 1 && (
                <H3>
                  <code className="font-mono">{spec.call}</code>
                </H3>
              )}
              <Playground key={`${doc.slug}-${spec.call}`} spec={spec} />
            </div>
          ))}
        </>
      )}
      {doc.api && (
        <>
          <H2>API</H2>
          {doc.api.map((fn) => (
            <div key={fn.name}>
              <H3>
                <code className="font-mono">{fn.name}</code>
              </H3>
              <div className="mt-4 overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">Prop</th>
                      <th className="px-3 py-2 font-medium">Type</th>
                      <th className="px-3 py-2 font-medium">Default</th>
                      <th className="px-3 py-2 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propsOf(fn.props).map((p) => (
                      <tr key={p.name} className="border-t align-top">
                        <td className="px-3 py-2 font-mono text-[0.8rem] whitespace-nowrap">
                          {p.name}
                        </td>
                        <td className="px-3 py-2 font-mono text-[0.8rem] text-muted-foreground">
                          {p.type}
                        </td>
                        <td className="px-3 py-2 font-mono text-[0.8rem] text-muted-foreground">
                          {p.required ? "required" : (p.default ?? "—")}
                        </td>
                        <td className="px-3 py-2">
                          <Md>{p.description}</Md>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  );
}
