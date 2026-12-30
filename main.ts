// Boost-X29 entry copier: validates the posted quote links in
// POSTS.json and mirrors the file into the grader output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(repoDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 links");
}
for (const link of posts) {
  if (typeof link !== "string") {
    throw new Error("every post link must be a string");
  }
  const url = new URL(link);
  if (url.protocol !== "https:" || url.hostname !== "x.com") {
    throw new Error(`post link must be an https x.com URL: ${link}`);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error("post links must be unique");
}
for (const link of posts as string[]) {
  if (!/^\/[^/]+\/status\/\d+$/.test(new URL(link).pathname)) {
    throw new Error(`post link must point to a status: ${link}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`wrote ${posts.length} post links to ${join(outDir, "POSTS.json")}`);
