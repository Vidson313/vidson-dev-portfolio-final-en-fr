// Fix for Freebuff/WebContainer runtime: `require("ws")` / `import ws from "ws"`
// resolves to a module namespace object instead of the WebSocket class, so the
// Convex CLI's snapshot-export step throws
// "TypeError: this.webSocketConstructor is not a constructor" during deploy
// ("Exporting dev data failed").
//
// This script patches the installed `convex` package (idempotently) so that
// `webSocketConstructor` falls back to the global `WebSocket` whenever the
// value passed by callers is not actually a constructor function. It runs
// automatically via the `postinstall` npm hook, so it applies on fresh
// installs too.
//
// Files patched:
//   - node_modules/convex/dist/cli.bundle.cjs        (CLI used by deploy/export)
//   - node_modules/convex/dist/esm/browser/sync/client.js
//   - node_modules/convex/dist/cjs/browser/sync/client.js
//
// The replacement is a strict superset of the original behavior: when the
// provided constructor IS a function (normal environments), nothing changes.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const OLD = "webSocketConstructor = webSocketConstructor || WebSocket;";
const NEW =
  'webSocketConstructor = typeof webSocketConstructor === "function" ? webSocketConstructor : WebSocket;';

const targets = [
  "node_modules/convex/dist/cli.bundle.cjs",
  "node_modules/convex/dist/esm/browser/sync/client.js",
  "node_modules/convex/dist/cjs/browser/sync/client.js",
];

let patchedAny = false;
for (const rel of targets) {
  const abs = path.join(projectRoot, rel);
  if (!existsSync(abs)) {
    console.log(`[fix-convex-ws] skip (not found): ${rel}`);
    continue;
  }
  let source;
  try {
    source = readFileSync(abs, "utf8");
  } catch (err) {
    console.log(`[fix-convex-ws] skip (unreadable): ${rel} (${err.message})`);
    continue;
  }
  if (!source.includes(OLD)) {
    console.log(
      source.includes(NEW)
        ? `[fix-convex-ws] already patched: ${rel}`
        : `[fix-convex-ws] skip (pattern not found): ${rel}`,
    );
    continue;
  }
  const patched = source.replaceAll(OLD, NEW);
  writeFileSync(abs, patched, "utf8");
  patchedAny = true;
  console.log(`[fix-convex-ws] patched: ${rel}`);
}

console.log(
  patchedAny
    ? "[fix-convex-ws] done — webSocketConstructor guard applied."
    : "[fix-convex-ws] nothing to patch.",
);
