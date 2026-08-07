// Fix for Freebuff/WebContainer runtime: `require("ws")` / `import ws from "ws"`
// resolves to a module namespace object instead of the WebSocket class, so the
// Convex CLI's snapshot-export step throws
// "TypeError: this.webSocketConstructor is not a constructor" during deploy
// ("Exporting dev data failed" -> "Creating snapshot export").
//
// This script patches the installed `convex` package (idempotently) so that
// `webSocketConstructor` falls back to the global `WebSocket` whenever the
// value passed by callers is not actually a constructor function. It runs
// automatically via the `postinstall` npm hook, so it applies on fresh
// installs too.
//
// Files patched:
//   - node_modules/convex/dist/cli.bundle.cjs              (CLI used by deploy/export)
//   - node_modules/convex/dist/esm/browser/sync/client.js
//   - node_modules/convex/dist/cjs/browser/sync/client.js
//   - node_modules/convex/dist/esm/browser/sync/web_socket_manager.js
//   - node_modules/convex/dist/cjs/browser/sync/web_socket_manager.js
//
// Two patterns are guarded, at both layers of the WebSocket stack:
//   1. BaseConvexClient resolves the constructor before handing it to the
//      WebSocketManager:
//        webSocketConstructor = webSocketConstructor || WebSocket;
//   2. WebSocketManager stores it and later calls `new this.webSocketConstructor(uri)`
//      (the exact crash site):
//        this.webSocketConstructor = webSocketConstructor;
//
// The replacement is a strict superset of the original behavior: when the
// provided constructor IS a function (normal environments), nothing changes.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const GUARD =
  'typeof webSocketConstructor === "function" ? webSocketConstructor : WebSocket';

// [old pattern, new pattern]
const REPLACEMENTS = [
  [
    "webSocketConstructor = webSocketConstructor || WebSocket;",
    `webSocketConstructor = ${GUARD};`,
  ],
  [
    "this.webSocketConstructor = webSocketConstructor;",
    `this.webSocketConstructor = ${GUARD};`,
  ],
];

const targets = [
  "node_modules/convex/dist/cli.bundle.cjs",
  "node_modules/convex/dist/esm/browser/sync/client.js",
  "node_modules/convex/dist/cjs/browser/sync/client.js",
  "node_modules/convex/dist/esm/browser/sync/web_socket_manager.js",
  "node_modules/convex/dist/cjs/browser/sync/web_socket_manager.js",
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
  const hasOld = REPLACEMENTS.some(([oldPat]) => source.includes(oldPat));
  const hasGuard = REPLACEMENTS.some(([, newPat]) => source.includes(newPat));
  if (hasGuard) {
    console.log(`[fix-convex-ws] already patched: ${rel}`);
    continue;
  }
  if (!hasOld) {
    console.log(`[fix-convex-ws] skip (patterns not found): ${rel}`);
    continue;
  }
  for (const [oldPat, newPat] of REPLACEMENTS) {
    source = source.replaceAll(oldPat, newPat);
  }
  writeFileSync(abs, source, "utf8");
  patchedAny = true;
  console.log(`[fix-convex-ws] patched: ${rel}`);
}

console.log(
  patchedAny
    ? "[fix-convex-ws] done — webSocketConstructor guards applied."
    : "[fix-convex-ws] nothing to patch.",
);
