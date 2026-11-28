import {
  displayClear,
  displayDraw,
  type DisplayDrawParams,
  type RequestClient,
} from "@busy-app/busy-lib";

export type Element = NonNullable<DisplayDrawParams["elements"]>[number];

const OFF_SCREEN = 400;

export function createScreen(app: string, client: RequestClient, priority = 50) {
  const shown = new Map<string, string>();
  let busy = false;
  let next: { elements: Element[]; led: string | null } | null = null;
  const idleWaiters: (() => void)[] = [];
  const send = (elements: Element[], led: string | null) =>
    displayDraw(client, {
      application_name: app,
      priority,
      elements,
      ...(led ? { led_notification_color: led } : {}),
    });
  async function once(elements: Element[], led: string | null): Promise<void> {
    const changed = elements.filter((e) => shown.get(e.id) !== JSON.stringify(e));
    const present = new Set(elements.map((e) => e.id));
    const gone = [...shown.keys()].filter((id) => !present.has(id));
    try {
      if (led && changed.length === 0 && elements.length > 0) changed.push(elements[0]!);
      const hidden = gone.map((id) => ({
        ...(JSON.parse(shown.get(id)!) as Element),
        x: OFF_SCREEN,
      }));
      if (changed.length > 0 || hidden.length > 0) await send([...changed, ...hidden], led);
      if (gone.length > 0) await displayClear(client, { application_name: app, element_ids: gone });
    } catch (err) {
      console.error(
        `${app}: drawing everything again: ${err instanceof Error ? err.message : String(err)}`,
      );
      shown.clear();
      await displayClear(client, { application_name: app });
      if (elements.length > 0) await send(elements, led);
    }
    shown.clear();
    for (const e of elements) shown.set(e.id, JSON.stringify(e));
  }
  return {
    async draw(elements: Element[], led: string | null = null): Promise<void> {
      next = { elements, led: led ?? next?.led ?? null };
      if (busy) return;
      busy = true;
      while (next) {
        const { elements: now, led: light } = next;
        next = null;
        await once(now, light).catch((err: unknown) =>
          console.error(`${app}: ${err instanceof Error ? err.message : String(err)}`),
        );
      }
      busy = false;
      for (const resolve of idleWaiters.splice(0)) resolve();
    },
    idle(): Promise<void> {
      return busy ? new Promise((resolve) => idleWaiters.push(resolve)) : Promise.resolve();
    },
    forget(): void {
      shown.clear();
    },
  };
}
