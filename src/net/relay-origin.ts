/**
 * Which pages the deployed relay serves (relay/README.md). The relay
 * closes a socket from any page but the original game's own with 4003, before
 * it makes a room: `ORIGIN` in relay/server.py is the rule, and RELAY_ORIGIN
 * below is the same pattern (tests/relay-origin.test.ts holds the two
 * together).
 *
 * So a copy of the game published anywhere else (a fork's GitHub Pages site,
 * a dev server) can't play online through it. The menu asks here before it
 * opens an online lobby, and where the answer is no its online buttons
 * explain that instead (src/ui/online-off.ts) of opening a lobby that could
 * only end in the relay's error.
 *
 * Engine-free and tiny, so main.ts can import it without the relay's socket.
 */

/** The page origins the relay accepts: the same pattern as ORIGIN in relay/server.py. */
export const RELAY_ORIGIN = /^https:\/\/(?:simonw\.github\.io|(?:[a-z0-9-]+\.)+simonw\.workers\.dev)$/;

/** Would the relay take a socket from a page at this origin (`location.origin`)? */
export const relayAccepts = (origin: string): boolean => RELAY_ORIGIN.test(origin);

/** The original game, where online play works. */
export const ORIGINAL_GAME_URL = "https://simonw.github.io/battledrones/";
