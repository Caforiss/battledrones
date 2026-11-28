/**
 * "Online play isn't available here": what the menu's online buttons say on a
 * copy of the game the relay doesn't serve (src/net/relay-origin.ts), where a
 * lobby could only end in the relay's "origin not allowed" close.
 *
 * The button stays where it is, marked as not on offer (ONLINE_OFF_TAG under
 * its label), and its tap opens this sheet: why online play can't work on
 * this copy, what still does (the sound duel, where this phone and map offer
 * it, and everything against the AI), and a way to the original game. An
 * invite link opened on such a copy gets the same sheet.
 *
 * Pure text: main.ts puts it in a sheet (ui/career.ts openSheet).
 */
import { ORIGINAL_GAME_URL } from "../net/relay-origin";
import "./online-off.css";

/** The line under an online button's label on a copy that can't play online. */
export const ONLINE_OFF_TAG = "Not on this copy · why?";

export interface OnlineOffView {
  /** This copy's host, as the player knows it (`location.host`). */
  host: string;
  /** This phone can duel by sound (a secure page with a microphone and AudioWorklet). */
  sound: boolean;
  /** The map on show is a four-player one: the sound duel is for two phones, so it isn't offered on it. */
  four: boolean;
  /** Opened by an invite link, not by a tap on the button. */
  invited?: boolean;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);

/** The original game's address as a player would read it: no scheme, no trailing slash. */
const shortUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** The sheet's inside. */
export function onlineOffHtml(v: OnlineOffView): string {
  const sound = !v.sound
    ? ""
    : `<li><b>🔊 Duel a friend (sound)</b>${
        v.four ? ", on any two-player map" : ""
      }: two phones side by side talk through their speakers and microphones. No internet needed.</li>`;
  return `<h2>🌐 Online play isn't available here</h2>
    ${v.invited ? `<p class="sh-sub oo-invite">That invite link can't be joined from this copy of the game.</p>` : ""}
    <p class="sh-sub">Online battles go through a small relay server that connects the players' phones. It only accepts the original game's site, so this copy (<b>${esc(v.host)}</b>) can't use it. Nothing is wrong with your phone or your connection.</p>
    <p class="oo-lbl">What still works here</p>
    <ul class="oo-list">
      ${sound}
      <li><b>Everything against the AI</b>: Skirmish, Last Stand, Ops, the Daily Op and four-player battles.</li>
    </ul>
    <p class="sh-note">To play online, both of you can open the original game at ${esc(shortUrl(ORIGINAL_GAME_URL))} and start the battle there.</p>
    <div class="sh-actions">
      <a class="cta alt" href="${esc(ORIGINAL_GAME_URL)}" target="_blank" rel="noopener">Open the original ↗</a>
      <button class="cta sheet-close">Got it</button>
    </div>`;
}
