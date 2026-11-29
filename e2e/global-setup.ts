// Runs once, after the web server is up (Playwright starts webServer first), before any spec.
// Refuses to test a stale build:
//   1. out/ must be newer than every source and content file (e2e/freshness.ts);
//   2. the server on E2E_PORT must be serving this out/ (a server left running from an
//      earlier run is reused outside CI, and it may serve another checkout's out/).
// E2E_ALLOW_STALE_OUT=1 turns both failures into a printed warning.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { FullConfig } from "@playwright/test";
import { checkOutFresh } from "./freshness";

export default async function globalSetup(config: FullConfig) {
  const root = join(__dirname, "..");
  const allowStale = process.env.E2E_ALLOW_STALE_OUT === "1";
  const fresh = checkOutFresh(root, { allowStale });
  if (!fresh.ok) throw new Error(fresh.message);
  if (fresh.warning) console.warn(`WARNING (E2E_ALLOW_STALE_OUT=1): ${fresh.warning}`);

  const baseURL = config.projects[0]?.use.baseURL;
  if (!baseURL) return;
  let served = "";
  try {
    served = await (await fetch(new URL("/", baseURL))).text();
  } catch (err) {
    throw new Error(`e2e: could not fetch ${baseURL}/ to check what the server serves: ${err}`);
  }
  if (served !== readFileSync(join(root, "out", "index.html"), "utf-8")) {
    const message =
      `e2e: the server at ${baseURL} is not serving this checkout's out/ (an old server still running?). ` +
      "Stop it, or pick a free port with E2E_PORT=<port>.";
    if (!allowStale) throw new Error(message);
    console.warn(`WARNING (E2E_ALLOW_STALE_OUT=1): ${message}`);
  }
}
