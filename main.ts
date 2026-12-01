// Entry for make.fun's "The agent builds a game from one prompt" bounty (Node 22, standard library only).
// The entry is the post itself: an AI agent made a short video about building a browser game from one prompt,
// ending with make.fun's referral end card and the entrant's referral code; the video was posted natively on X
// from a public account with make.fun / @makefunai and a play code in the post's text. POST.json names the post.
//
// This program copies POST.json from the repository root to /output/POST.json, where the gate reads it, after
// validating that it names a real X post address. That is all the program has to do.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;

const source = join(BOT_DIR, 'POST.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

const url = (parsed as { url?: unknown }).url;
if (typeof url !== 'string' || !POST_URL.test(url)) {
  console.error('POST.json must hold {"url": "https://x.com/<handle>/status/<id>"}');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const target = join(OUTPUT_DIR, 'POST.json');
try {
  copyFileSync(source, target);
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// The gate reads the copy, so confirm it is byte-for-byte the validated source.
if (!readFileSync(target).equals(readFileSync(source))) {
  console.error('POST.json copy differs from the source; refusing to hand in a mismatched copy.');
  process.exit(1);
}

console.log(`POST.json validated and copied: ${url}`);
