// Boost X Daily entry (2026-12-23 round): validates POSTS.json, copies it out.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(source, "utf8"));
} catch {
  fail("could not read POSTS.json next to main.ts (missing or invalid JSON)");
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail("POSTS.json must contain a posts array");
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1-4 posts, got ${posts.length}`);
}

const pattern = /^https:\/\/x\.com\/sjwlowic\/status\/(\d+)$/;
const ids: bigint[] = [];
for (const post of posts) {
  if (typeof post !== "string") fail("every post must be a string URL");
  const match = pattern.exec(post);
  if (!match) fail(`not an @sjwlowic x.com status URL: ${post}`);
  ids.push(BigInt(match[1]));
}

if (new Set(ids.map(String)).size !== ids.length) {
  fail("duplicate post ids are not allowed");
}
for (let i = 1; i < ids.length; i++) {
  if (ids[i] <= ids[i - 1]) fail("post ids must be in ascending order");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`ok: ${posts.length} posts validated, POSTS.json written to ${outDir}`);
process.exit(0);
