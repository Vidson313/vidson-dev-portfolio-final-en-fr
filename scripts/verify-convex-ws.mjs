// Independent check: prints for each patched file whether the OLD unguarded
// patterns are gone and whether the guard is present.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const GUARD = 'typeof webSocketConstructor === "function" ? webSocketConstructor : WebSocket';
const OLD_1 = "webSocketConstructor = webSocketConstructor || WebSocket;";
const OLD_2 = "this.webSocketConstructor = webSocketConstructor;";

const files = [
  "node_modules/convex/dist/cli.bundle.cjs",
  "node_modules/convex/dist/esm/browser/sync/client.js",
  "node_modules/convex/dist/cjs/browser/sync/client.js",
  "node_modules/convex/dist/esm/browser/sync/web_socket_manager.js",
  "node_modules/convex/dist/cjs/browser/sync/web_socket_manager.js",
];

let ok = true;
for (const rel of files) {
  const abs = path.join(projectRoot, rel);
  if (!existsSync(abs)) {
    console.log(`${rel}: MISSING`);
    ok = false;
    continue;
  }
  const c = readFileSync(abs, "utf8");
  const guardCount = c.split(GUARD).length - 1;
  const old1 = c.includes(OLD_1);
  const old2 = c.includes(OLD_2);
  const status = guardCount > 0 && !old1 && !old2 ? "OK" : "FAIL";
  if (status === "FAIL") ok = false;
  console.log(
    `${status}  ${rel}\n      guard=${guardCount}  oldPattern1=${old1}  oldPattern2=${old2}`,
  );
}
console.log(ok ? "\nALL PATCHED" : "\nPATCH MISSING");
process.exit(ok ? 0 : 1);
