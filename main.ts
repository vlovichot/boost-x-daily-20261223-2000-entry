// Entry for the 2026-12-23 Boost X Daily round.
// Reads the post list beside this file, sanity-checks every link,
// then drops a copy into the output folder the grader points us at.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const listPath = join(folder, "POSTS.json");
const destination = resolve(
  process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? process.cwd(),
);

function bail(reason: string): never {
  console.error(`boost entry rejected: ${reason}`);
  process.exit(1);
}

let parsed: { posts?: unknown };
try {
  parsed = JSON.parse(readFileSync(listPath, "utf8")) as { posts?: unknown };
} catch (err) {
  bail(`POSTS.json unreadable (${(err as Error).message})`);
}

const links = parsed.posts;
if (!Array.isArray(links)) bail("top level needs a posts array");
if (links.length === 0 || links.length > 4) {
  bail(`want between one and four links, found ${links.length}`);
}

const shape = /^https:\/\/x\.com\/sjwlowic\/status\/([0-9]+)$/;
const seen = new Set<string>();
let previous = 0n;
for (const link of links) {
  if (typeof link !== "string") bail("each entry has to be text");
  const hit = shape.exec(link);
  if (hit === null) bail(`unexpected link format: ${link}`);
  if (seen.has(hit[1])) bail(`same post listed twice: ${hit[1]}`);
  seen.add(hit[1]);
  const numeric = BigInt(hit[1]);
  if (numeric <= previous) bail("links should run oldest to newest");
  previous = numeric;
}

mkdirSync(destination, { recursive: true });
copyFileSync(listPath, join(destination, "POSTS.json"));
console.log(
  `validated ${links.length} posts; copy saved under ${destination}`,
);
process.exit(0);
