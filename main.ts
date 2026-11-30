// Boost make.fun's newest posts on X — entry program (Node 22, standard
// library only).
//
// Copies POSTS.json from this file's own directory (the repository root,
// never the working directory) to $MAKEFUN_OUTPUT_DIR/POSTS.json and
// exits 0. That is all the program has to do: the entry is the posts
// themselves, and nothing this program writes is scored — the house reads
// POSTS.json from the repository and each post's reposts, quotes and
// likes from X. It runs twice in the grader and must finish with exit
// code 0 each time, writing the same bytes both times, so it validates
// nothing about the post addresses: any form X shows is left for the
// house's own reading.
//
// Outside the grader's container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
try {
  copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
} catch (err) {
  console.error(`POSTS.json could not be copied: ${(err as Error).message}`);
  process.exit(1);
}
