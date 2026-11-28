import { DocsSidebar, Pager } from "@/components/docs-sidebar";
import { SiteHeader } from "@/components/site-header";
import { ComponentPage } from "@/docs/component-page";
import { componentDoc, kitDoc } from "@/docs/components";
import { BlocksPage } from "@/docs/blocks-page";
import { Animations, Cli, Home, Installation, Introduction, Theming } from "@/docs/pages";
import { useRoute } from "@/lib/router";

const DOCS: Record<string, () => React.ReactNode> = {
  "/docs": Introduction,
  "/docs/installation": Installation,
  "/docs/cli": Cli,
  "/docs/theming": Theming,
  "/docs/animations": Animations,
  "/blocks": BlocksPage,
};

export default function App() {
  const route = useRoute();
  const slug = /^\/docs\/(?:components|charts)\/(.+)$/.exec(route)?.[1];
  const kitSlug = /^\/docs\/kit\/(.+)$/.exec(route)?.[1];
  const doc = slug ? componentDoc(slug) : kitSlug ? kitDoc(kitSlug) : undefined;
  const Page = DOCS[route];
  return (
    <div className="min-h-svh">
      <SiteHeader route={route} />
      {doc || Page ? (
        <div className="mx-auto flex max-w-screen-2xl gap-10 px-4 sm:px-6">
          <DocsSidebar route={route} />
          <main className="min-w-0 max-w-3xl flex-1 py-8 pb-16">
            {doc ? <ComponentPage key={doc.slug} doc={doc} /> : Page && <Page />}
            <Pager route={route} />
          </main>
        </div>
      ) : (
        <Home />
      )}
    </div>
  );
}
