/** Lists the built files in out/sw.js so the app opens offline. Village lists are left to be saved as they are used. */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const files = readdirSync("out", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.slice("out".length))
  .filter((f) => /^\/(_next\/static|icons)\/|^\/data\/[^/]+$|^\/manifest\.webmanifest$/.test(f))
  .sort();
const hash = createHash("sha256");
for (const f of ["/index.html", ...files]) hash.update(f).update(readFileSync(`out${f}`));

const worker = readFileSync("out/sw.js", "utf8")
  .replace('VERSION = "dev"', `VERSION = "${hash.digest("hex").slice(0, 12)}"`)
  .replace("FILES = []", `FILES = ${JSON.stringify(["/", ...files])}`);
if (worker.includes('"dev"') || worker.includes("FILES = []")) throw new Error("public/sw.js no longer has the lines to fill in");
writeFileSync("out/sw.js", worker);
console.log(`sw.js saves ${files.length + 1} files for offline use`);
