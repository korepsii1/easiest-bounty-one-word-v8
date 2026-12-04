// Easiest v8 — one-word entry: the word in entry.txt is copied, checked,
// and delivered to the grading output directory.
//
// The grader runs `node /bot/main.ts` from `/` with a read-only checkout,
// so this file never trusts the current working directory: the entry is
// found next to this script (or under MAKEFUN_BOT_DIR), and the result
// goes to MAKEFUN_OUTPUT_DIR (or /output). Nothing here touches the
// network; it only moves one validated word from one file to another.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 280;
const DEFAULT_OUT = "/output";

const HERE = resolve(dirname(fileURLToPath(import.meta.url)));
const BOT_DIR = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : HERE;
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : DEFAULT_OUT;

function fail(message: string): never {
  process.stderr.write(`easiest-v8: ${message}\n`);
  process.exit(1);
}

// Read the entry word: strip a BOM and one trailing newline, then enforce
// the bounty gate — exactly one word, 1–280 characters, no whitespace.
const raw = readFileSync(join(BOT_DIR, "entry.txt"), "utf8");
const word = raw.replace(/^\uFEFF/, "").replace(/\n$/, "");
if (word === "") fail("entry.txt holds no word");
if (word.length > LIMIT) {
  fail(`word is ${word.length} chars, limit is ${LIMIT}`);
}
if (/\s/.test(word)) fail("word must be a single token without whitespace");

mkdirSync(OUT_DIR, { recursive: true });
const target = join(OUT_DIR, "entry.txt");
writeFileSync(target, `${word}\n`, "utf8");

// Read the output back: the delivered file must be byte-identical to
// the entry word plus its trailing newline, or the run is a failure.
const back = readFileSync(target, "utf8");
if (back !== `${word}\n`) fail("written output differs from the entry word");

process.stdout.write(`easiest-v8: wrote ${JSON.stringify(word)} to ${target}\n`);
