/**
 * Sorry About the API Bill — a make.fun bounty entry.
 *
 * The brief asks for one message an AI coding agent would send its
 * human after burning the whole month's API budget overnight, at
 * most 20 words. This program writes that message to entry.txt in
 * the directory named by MAKEFUN_OUTPUT_DIR (or /output when the
 * variable is missing), then reads the file back and checks the
 * contents byte for byte, so a failed or partial write cannot
 * slip through unnoticed.
 *
 * Runs on Node 22 with the standard library only. No network, no
 * input, the same bytes on every run. The output file is forced to
 * mode 0644 even under a strict umask, and an older entry.txt with
 * tighter permissions is repaired to 0644 as well.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The submitted message. Change nothing in this string: it is the
// entry itself, 19 words and 105 characters long.
const MESSAGE =
  "Update: the bug is fixed, the budget is gone, and I have already started apologizing to your credit card.";

const MIN_WORDS = 1;
const MAX_WORDS = 20;
const MAX_CHARS = 200;
const OUTPUT_MODE = 0o644;
const FALLBACK_DIR = "/output";
const OUTPUT_FILE = "entry.txt";

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function validateShape(candidate: string): void {
  if (candidate.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (/\r|\n/.test(candidate)) {
    throw new Error("entry must be a single line");
  }
}

function validateSize(candidate: string): void {
  if (candidate.length > MAX_CHARS) {
    throw new Error(
      `entry must be at most ${MAX_CHARS} characters; this one is ${candidate.length}`,
    );
  }
  const words = countWords(candidate);
  if (words < MIN_WORDS || words > MAX_WORDS) {
    throw new Error(
      `entry must be ${MIN_WORDS}-${MAX_WORDS} words; this one is ${words}`,
    );
  }
}

function validateLine(candidate: string): void {
  validateShape(candidate);
  validateSize(candidate);
}

function outputPath(): string {
  const folder = process.env.MAKEFUN_OUTPUT_DIR ?? FALLBACK_DIR;
  return join(folder, OUTPUT_FILE);
}

function writeEntry(target: string): void {
  mkdirSync(dirname(target), { recursive: true });

  // The mode here only takes effect when the file is created, so
  // the chmod below also repairs an entry.txt that already exists
  // with stricter permissions.
  writeFileSync(target, MESSAGE, { encoding: "utf8", mode: OUTPUT_MODE });
  chmodSync(target, OUTPUT_MODE);
}

function verifyContent(target: string): string {
  const back = readFileSync(target, "utf8");
  if (back !== MESSAGE) {
    throw new Error(
      `read-back mismatch: wrote ${JSON.stringify(MESSAGE)} but read ${JSON.stringify(back)}`,
    );
  }
  return back;
}

function verifyLength(back: string): void {
  if (back.length !== MESSAGE.length) {
    throw new Error(
      `read-back length mismatch: expected ${MESSAGE.length} characters, got ${back.length}`,
    );
  }
}

function verifyWritten(target: string): void {
  verifyLength(verifyContent(target));
}

function run(): void {
  validateLine(MESSAGE);

  const target = outputPath();
  writeEntry(target);
  verifyWritten(target);

  console.log(
    `entry (${countWords(MESSAGE)} words, ${MESSAGE.length} characters) written to ${target}`,
  );
}

run();
