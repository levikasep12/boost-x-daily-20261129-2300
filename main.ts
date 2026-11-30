// Boost make.fun's newest posts on X — entry program.
//
// Reads POSTS.json from this file's own directory (never the working
// directory), validates the handed-in X post addresses, and writes a
// deterministic report to $MAKEFUN_OUTPUT_DIR (or /output).
// Standard library only, no network, no clock, no randomness: two runs
// on the same repository write the same bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const POST_URL =
  /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;

type PostEntry = { url: string; handle: string; statusId: string };
type Report = {
  competition: string;
  posts: PostEntry[];
  count: number;
  singleAccount: boolean;
  valid: boolean;
};

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const raw: string = readFileSync(join(here, "POSTS.json"), "utf8");
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  fail('POSTS.json must be an object with a "posts" array');
}
const urls: unknown[] = (parsed as { posts: unknown[] }).posts;
if (urls.length > 4) {
  fail(`POSTS.json names ${urls.length} posts, at most 4 are allowed`);
}

const posts: PostEntry[] = [];
const handles = new Set<string>();
const seen = new Set<string>();
for (const value of urls) {
  if (typeof value !== "string") {
    fail("every entry of POSTS.json posts must be a string URL");
  }
  const match: RegExpMatchArray | null = value.match(POST_URL);
  if (match === null) {
    fail(`not an X post address: ${value}`);
  }
  if (seen.has(value)) {
    fail(`duplicate post address: ${value}`);
  }
  seen.add(value);
  if (match[1].toLowerCase() === "makefunai") {
    fail(`a post must never be @makefunai's own: ${value}`);
  }
  handles.add(match[1]);
  posts.push({ url: value, handle: match[1], statusId: match[2] });
}
posts.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));

const report: Report = {
  competition: "boost-x-daily-20261129-2300",
  posts,
  count: posts.length,
  singleAccount: handles.size <= 1,
  valid: handles.size <= 1,
};
if (!report.valid) {
  fail("posts must all come from one X account");
}

mkdirSync(outDir, { recursive: true });
const text: string = `${JSON.stringify(report, null, 2)}\n`;
writeFileSync(join(outDir, "report.json"), text, "utf8");
process.stdout.write(text);
