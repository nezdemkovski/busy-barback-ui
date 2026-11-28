import { describe, expect, mock, test } from "bun:test";

const sent: { draw?: { id: string; x?: number }[]; clear?: string[] }[] = [];
mock.module("@busy-app/busy-lib", () => ({
  displayDraw: async (_c: unknown, p: { elements: { id: string; x?: number }[] }) =>
    void sent.push({ draw: p.elements }),
  displayClear: async (_c: unknown, p: { element_ids?: string[] }) =>
    void sent.push({ clear: p.element_ids ?? [] }),
}));
import { createApp, Key, Press, type InputEvent } from "../src/kit/app";
import { createNav } from "../src/kit/nav";
import { createNet } from "../src/kit/net";
import { createPoller } from "../src/kit/poll";
import { readSettings, setting } from "../src/kit/settings";
import { cached, keep, keepCached, load } from "../src/kit/store";
import { createScreen, type Element } from "../src/ui/lib/screen";

const client = {} as never;

function fakeApp(backExits = true) {
  let handler: ((e: InputEvent) => void) | null = null;
  let unbound = false;
  const app = createApp({
    id: "test",
    client,
    backExits,
    listen: (_t, h) => {
      handler = h;
      return () => {
        unbound = true;
      };
    },
  });
  return { app, press: (e: InputEvent) => handler!(e), unbound: () => unbound };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("createApp", () => {
  test("routes keys and wheel to handlers", () => {
    const { app, press } = fakeApp();
    const got: string[] = [];
    app.on(Key.ok, Press.short, () => void got.push("ok"));
    app.onWheel((d) => void got.push(`wheel ${d}`));
    press({ key: "ok", action: "press" });
    press({ key: "ok", action: "short" });
    press({ key: "encoder", action: "clockwise", delta: 1 });
    press({ key: "encoder", action: "counterclockwise", delta: -1 });
    expect(got).toEqual(["ok", "wheel 1", "wheel -1"]);
  });

  test("a short Back exits, clears timers and unbinds after the handler", async () => {
    const { app, press, unbound } = fakeApp();
    let fired = false;
    app.after(20, () => (fired = true));
    app.every(10, () => (fired = true));
    press({ key: "back", action: "short" });
    expect(app.exited).toBe(true);
    expect(unbound()).toBe(false);
    await sleep(40);
    expect(fired).toBe(false);
    expect(unbound()).toBe(true);
  });

  test("a Back handler that returns true keeps the app open", () => {
    const { app, press } = fakeApp();
    app.on(Key.back, Press.short, () => true);
    press({ key: "back", action: "short" });
    expect(app.exited).toBe(false);
  });
});

describe("createNav", () => {
  const counts = { list: 3, about: 1 } as const;
  const make = () => {
    let changes = 0;
    const nav = createNav({
      tabs: ["list", "about"] as const,
      count: (t) => counts[t],
      canOpen: (t) => t === "list",
      openCount: () => 4,
      onChange: () => changes++,
    });
    return { nav, changes: () => changes };
  };

  test("the wheel stops at the ends and only changes count", () => {
    const { nav, changes } = make();
    nav.step(-1);
    expect(nav.index).toBe(0);
    expect(changes()).toBe(0);
    nav.step(5);
    expect(nav.index).toBe(2);
    expect(changes()).toBe(1);
  });

  test("tabs wrap and reset the position", () => {
    const { nav } = make();
    nav.step(2);
    nav.nextTab();
    expect(nav.tab).toBe("about");
    expect(nav.index).toBe(0);
    nav.nextTab();
    expect(nav.tab).toBe("list");
  });

  test("open scrolls inside the item, close goes back to where the list was", () => {
    const { nav } = make();
    nav.step(1);
    expect(nav.open()).toBe(true);
    expect(nav.opened).toBe(1);
    nav.step(10);
    expect(nav.index).toBe(3);
    expect(nav.count).toBe(4);
    expect(nav.close()).toBe(true);
    expect(nav.index).toBe(1);
    expect(nav.close()).toBe(false);
  });

  test("select jumps to a position and closes what is open", () => {
    const { nav, changes } = make();
    nav.select(2);
    expect(nav.index).toBe(2);
    nav.open();
    nav.select(0);
    expect([nav.opened, nav.index]).toEqual([null, 0]);
    nav.select(0);
    expect(changes()).toBe(3);
  });

  test("OK inside an open item steps on", () => {
    const { app, press } = fakeApp();
    const { nav } = make();
    nav.bind(app);
    press({ key: "ok", action: "short" });
    press({ key: "ok", action: "short" });
    expect([nav.opened, nav.index]).toEqual([0, 1]);
  });

  test("bound to an app: Start, wheel, OK and Back", () => {
    const { app, press } = fakeApp();
    const { nav } = make();
    nav.bind(app);
    press({ key: "encoder", action: "clockwise", delta: 1 });
    press({ key: "ok", action: "short" });
    expect(nav.opened).toBe(1);
    press({ key: "back", action: "short" });
    expect(nav.opened).toBe(null);
    expect(app.exited).toBe(false);
    press({ key: "start", action: "short" });
    expect(nav.tab).toBe("about");
    press({ key: "back", action: "short" });
    expect(app.exited).toBe(true);
  });
});

describe("createNet", () => {
  test("a superseded task waiting behind an active request never starts", async () => {
    const net = createNet({ idle: async () => {} });
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const active = net.run(() => gate);
    const stale = mock(async () => "old tab");
    const skipped = net.runIf(() => false, stale);
    const latest = net.runIf(
      () => true,
      async () => "active tab",
    );
    release();
    await active;
    expect(await skipped).toBeUndefined();
    expect(await latest).toBe("active tab");
    expect(stale).not.toHaveBeenCalled();
    expect(net.busy).toBe(false);
  });

  test("runs one request at a time, each after the screen is idle", async () => {
    const order: string[] = [];
    let idleCalls = 0;
    const net = createNet({ idle: async () => void idleCalls++ });
    const job = (name: string, ms: number) =>
      net.run(async () => {
        order.push(`start ${name}`);
        await sleep(ms);
        order.push(`end ${name}`);
        return name;
      });
    const [a, b] = await Promise.all([job("a", 20), job("b", 1)]);
    expect([a, b]).toEqual(["a", "b"]);
    expect(order).toEqual(["start a", "end a", "start b", "end b"]);
    expect(idleCalls).toBe(2);
    expect(net.busy).toBe(false);
  });

  test("a failed request doesn't stop the queue, and a slow one times out", async () => {
    const net = createNet({ idle: async () => {}, timeoutMs: 10 });
    await expect(net.run(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
    await expect(net.run(() => sleep(50))).rejects.toThrow("timeout");
    expect(await net.run(async () => 1)).toBe(1);
  });

  test("after a timeout the next request waits for the slow one to end", async () => {
    const net = createNet({ idle: async () => {}, timeoutMs: 10 });
    const order: string[] = [];
    const slow = net.run(async () => {
      await sleep(40);
      order.push("slow ended");
    });
    const next = net.run(async () => void order.push("next started"));
    await expect(slow).rejects.toThrow("timeout");
    await next;
    expect(order).toEqual(["slow ended", "next started"]);
  });

  test("a task that throws at once frees the queue", async () => {
    const net = createNet({ idle: async () => {} });
    await expect(
      net.run(() => {
        throw new Error("sync");
      }),
    ).rejects.toThrow("sync");
    expect(await net.run(async () => 2)).toBe(2);
  });

  test("whenIdle keeps every waiter", async () => {
    const net = createNet({ idle: async () => {} });
    const calls: number[] = [];
    const p = net.run(() => sleep(5));
    net.whenIdle(() => calls.push(1));
    net.whenIdle(() => calls.push(2));
    await p;
    await sleep(1);
    expect(calls).toEqual([1, 2]);
  });

  test("whenIdle waits for the requests to end", async () => {
    const net = createNet({ idle: async () => {} });
    let drawn = false;
    const p = net.run(() => sleep(10));
    net.whenIdle(() => (drawn = true));
    expect(drawn).toBe(false);
    await p;
    await sleep(1);
    expect(drawn).toBe(true);
  });
});

function fakeTimers() {
  let time = 0;
  const queue: { at: number; fn: () => void; id: number }[] = [];
  let next = 0;
  return {
    now: () => time,
    after: (ms: number, fn: () => void) => {
      const id = next++;
      queue.push({ at: time + ms, fn, id });
      return () => {
        const i = queue.findIndex((q) => q.id === id);
        if (i >= 0) queue.splice(i, 1);
      };
    },
    async advance(ms: number) {
      const end = time + ms;
      for (;;) {
        queue.sort((a, b) => a.at - b.at);
        const q = queue[0];
        if (!q || q.at > end) break;
        queue.shift();
        time = q.at;
        q.fn();
        await sleep(0);
      }
      time = end;
    },
  };
}

describe("createPoller", () => {
  test("coalesces a tab's pending poll and skips other tabs behind a slow request", async () => {
    const net = createNet({ idle: async () => {} });
    const t = fakeTimers();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const starts: string[] = [];
    const tabTask = (tab: "friends" | "sales") => ({
      every: 1000,
      run: () =>
        net.runIf(
          () => poller.active === tab,
          async () => void starts.push(tab),
        ),
    });
    const poller = createPoller<"now" | "friends" | "sales">({
      app: t,
      now: t.now,
      coalesce: true,
      tasks: {
        now: { every: 1000, run: () => net.run(() => gate) },
        friends: tabTask("friends"),
        sales: tabTask("sales"),
      },
    });

    poller.switchTo("now");
    await sleep(0);
    for (const tab of ["friends", "sales", "friends", "sales"] as const) poller.switchTo(tab);
    const drained = new Promise<void>((resolve) => {
      // Let the poll tasks take their places before observing the queue drain.
      setTimeout(() => net.whenIdle(resolve), 0);
    });
    await sleep(0);
    release();
    await drained;
    expect(starts).toEqual(["sales"]);
    poller.stop();
  });

  test("refresh works when taken off the poller", async () => {
    const t = fakeTimers();
    let runs = 0;
    const { switchTo, refresh } = createPoller({
      app: { after: t.after },
      now: t.now,
      tasks: { now: { every: 1000, run: async () => void runs++ } },
    });
    switchTo("now");
    await sleep(0);
    refresh();
    await sleep(0);
    expect(runs).toBe(2);
  });

  test("polls only the active task, backs off on failure", async () => {
    const t = fakeTimers();
    const runs: string[] = [];
    let fail = true;
    const poller = createPoller({
      app: { after: t.after },
      now: t.now,
      backoff: [100, 200],
      tasks: {
        now: { every: 1000, run: async () => void runs.push(`now@${t.now()}`) },
        sales: {
          every: 1000,
          run: async () => {
            runs.push(`sales@${t.now()}`);
            if (fail) throw new Error("x");
          },
        },
      },
    });
    poller.switchTo("sales");
    await sleep(0);
    await t.advance(350);
    expect(runs).toEqual(["sales@0", "sales@100", "sales@300"]);
    fail = false;
    poller.switchTo("now");
    await sleep(0);
    await t.advance(1000);
    expect(runs.slice(3)).toEqual(["now@350", "now@1350"]);
  });

  test("a fresh task waits for the rest of its interval on a switch back", async () => {
    const t = fakeTimers();
    const runs: number[] = [];
    const poller = createPoller({
      app: { after: t.after },
      now: t.now,
      tasks: {
        a: { every: 1000, fresh: 500, run: async () => void runs.push(t.now()) },
        b: { every: 1000, run: async () => {} },
      },
    });
    poller.switchTo("a");
    await sleep(0);
    await t.advance(200);
    poller.switchTo("b");
    await sleep(0);
    poller.switchTo("a");
    await sleep(0);
    await t.advance(900);
    expect(runs).toEqual([0, 1000]);
  });
});

describe("settings and store", () => {
  test("readSettings takes valid values and falls back on the rest", () => {
    const s = readSettings(
      { name: "  Ann ", refresh: 9999, blink: "yes", style: "cinema", tint: "#ff0000" },
      {
        name: setting.text(""),
        refresh: setting.integer(60, { min: 30, max: 600 }),
        blink: setting.flag(true),
        style: setting.choice(["glance", "cinema"] as const, "glance"),
        tint: setting.color("#FFFFFFFF"),
        missing: setting.integer(5),
      },
    );
    expect(s).toEqual({
      name: "Ann",
      refresh: 600,
      blink: true,
      style: "cinema",
      tint: "#FF0000FF",
      missing: 5,
    });
  });

  test("keep, load and cached", () => {
    const mem = new Map<string, string>();
    (globalThis as unknown as { localStorage: unknown }).localStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    };
    keep("a", { n: 1 });
    expect(load<{ n: number }>("a")).toEqual({ n: 1 });
    keep("a", null);
    expect(load("a")).toBe(null);
    keepCached("c", 42, 1000);
    expect(cached<number>("c", 500, 1400)).toBe(42);
    expect(cached<number>("c", 500, 1600)).toBe(null);
  });

  test("keep writes to flash only when something changed", () => {
    let writes = 0;
    const mem = new Map<string, string>();
    (globalThis as unknown as { localStorage: unknown }).localStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        writes++;
        mem.set(k, v);
      },
      removeItem: (k: string) => void mem.delete(k),
    };
    keep("a", { n: 1 });
    keep("a", { n: 1 });
    expect(writes).toBe(1);
    keep("a", { n: 2 });
    expect(writes).toBe(2);
    keepCached("c", 42, 0);
    keepCached("c", 42, 60_000);
    expect(writes).toBe(3);
    keepCached("c", 42, 11 * 60_000);
    expect(writes).toBe(4);
  });
});

const r = (id: string, x: number, colors = ["#FFFFFFFF"]): Element =>
  ({
    id,
    type: "rectangle",
    x,
    y: 0,
    width: 2,
    height: 2,
    fill: "solid",
    fill_colors: colors,
    border_width: 0,
  }) as Element;

describe("createScreen", () => {
  test("sends only what changed, and hides then clears what went away", async () => {
    sent.length = 0;
    const screen = createScreen("t", client);
    await screen.draw([r("a", 0), r("b", 5)]);
    expect(sent.at(-1)!.draw!.map((e) => e.id)).toEqual(["a", "b"]);
    await screen.draw([r("a", 0), r("b", 5)]);
    expect(sent).toHaveLength(1);
    await screen.draw([r("a", 0), r("b", 5, ["#FF0000FF"])]);
    expect(sent.at(-1)!.draw!.map((e) => e.id)).toEqual(["b"]);
    await screen.draw([r("a", 1)]);
    const [draw, clear] = sent.slice(-2);
    expect(draw!.draw!.map((e) => [e.id, e.x])).toEqual([
      ["a", 1],
      ["b", 400],
    ]);
    expect(clear!.clear).toEqual(["b"]);
  });

  test("a frame that arrives while one is sent replaces the ones before it", async () => {
    sent.length = 0;
    const screen = createScreen("t", client);
    const first = screen.draw([r("a", 0)]);
    void screen.draw([r("a", 1)]);
    void screen.draw([r("a", 2)]);
    await first;
    await screen.idle();
    expect(sent.map((s) => s.draw![0]!.x)).toEqual([0, 2]);
  });
});
