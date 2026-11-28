/**
 * Online play on a copy of the game the relay doesn't serve
 * (src/net/relay-origin.ts, src/ui/online-off.ts): the client's rule is the
 * relay's own, and the sheet the online buttons open says why, what still
 * works and where online play does. (main.ts, which no test can boot, wires
 * them to the menu: it is read as text here.)
 */
import { describe, expect, it } from "vitest";
import { ORIGINAL_GAME_URL, RELAY_ORIGIN, relayAccepts } from "../src/net/relay-origin";
import { ONLINE_OFF_TAG, onlineOffHtml } from "../src/ui/online-off";

/** The relay's server and main.ts's boot, as text. */
const texts = import.meta.glob(["../relay/server.py", "../src/main.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const read = (path: string): string => texts[path]!;

describe("which pages the relay serves", () => {
  it("takes the original game's pages", () => {
    expect(relayAccepts("https://simonw.github.io")).toBe(true);
    expect(relayAccepts("https://battledrones.simonw.workers.dev")).toBe(true);
    expect(relayAccepts("https://pr-12.battledrones.simonw.workers.dev")).toBe(true);
  });

  it("takes no other page: a fork's site, a dev server, a lookalike, plain http", () => {
    for (const origin of [
      "https://caforiss.github.io",
      "http://localhost:5173",
      "https://localhost:5173",
      "http://simonw.github.io",
      "https://simonw.github.io.example.com",
      "https://notsimonw.github.io",
      "https://simonw.workers.dev",
      "https://simonw.github.io/battledrones/",
      "null",
      ""
    ])
      expect(relayAccepts(origin), origin).toBe(false);
  });

  it("is the same pattern as the relay's ORIGIN (relay/server.py)", () => {
    const py = /^ORIGIN = re\.compile\(r"(.+)"\)$/m.exec(read("../relay/server.py"));
    expect(py, "ORIGIN = re.compile(r\"…\") in relay/server.py").not.toBeNull();
    // (the pattern uses nothing Python and JavaScript read differently)
    expect(new RegExp(py![1]!).source).toBe(RELAY_ORIGIN.source);
  });

  it("the original game is one of the pages the relay takes", () => {
    expect(relayAccepts(new URL(ORIGINAL_GAME_URL).origin)).toBe(true);
  });
});

describe("the sheet an online button opens where the relay isn't served", () => {
  const base = { host: "caforiss.github.io", sound: true, four: false };

  it("says why, names this copy and links to the original game", () => {
    const html = onlineOffHtml(base);
    expect(html).toContain("Online play isn't available here");
    expect(html).toContain("<b>caforiss.github.io</b>");
    expect(html).toContain(`href="${ORIGINAL_GAME_URL}"`);
    expect(html).toContain("simonw.github.io/battledrones ");
    expect(html).toContain('target="_blank" rel="noopener"');
    expect(html).toContain("sheet-close");
    expect(html).not.toContain("invite link");
  });

  it("offers the sound duel only where this phone can play one, and says it needs a two-player map on a four-player one", () => {
    expect(onlineOffHtml(base)).toContain("Duel a friend (sound)</b>:");
    expect(onlineOffHtml({ ...base, four: true })).toContain("Duel a friend (sound)</b>, on any two-player map:");
    expect(onlineOffHtml({ ...base, sound: false })).not.toContain("(sound)");
    expect(onlineOffHtml({ ...base, sound: false })).toContain("Everything against the AI");
  });

  it("an invite link opened here says it can't be joined", () => {
    expect(onlineOffHtml({ ...base, invited: true })).toContain("That invite link can't be joined from this copy of the game.");
  });

  it("escapes the host", () => {
    const html = onlineOffHtml({ ...base, host: `x"><img src=x>` });
    expect(html).not.toContain("<img");
    expect(html).toContain("x&quot;&gt;&lt;img src=x&gt;");
  });
});

describe("main.ts, which no test can boot", () => {
  const main = read("../src/main.ts");

  it("asks the rule once, of this page's origin", () => {
    expect(main.match(/relayAccepts\(/g)).toHaveLength(1);
    expect(main).toContain("const onlineOff = !relayAccepts(location.origin);");
  });

  it("opens no online lobby and takes no invite link where the relay isn't served", () => {
    // the online button's tap explains before it reaches either lobby
    const tap = /onlineBtn\.addEventListener\("click", \(\) => \{([\s\S]*?)\n  \}\);/.exec(main)![1]!;
    expect(tap.indexOf("if (onlineOff)")).toBeGreaterThanOrEqual(0);
    expect(tap.indexOf("if (onlineOff)")).toBeLessThan(tap.indexOf("openFfaHost()"));
    expect(tap.indexOf("if (onlineOff)")).toBeLessThan(tap.indexOf("duelTap("));
    // neither kind of invite link is offered to join
    expect(main).toContain("const invite = duelRematch || onlineOff ? null : inviteCode();");
    expect(main).toContain("const ffaJoin = duelRematch || onlineOff ? null : ffaInvite();");
  });

  it("marks the button with the sheet's tag", () => {
    expect(main).toContain("`<small>${ONLINE_OFF_TAG}</small>`");
    expect(ONLINE_OFF_TAG).toMatch(/why\?$/);
  });
});
