import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The message every reader has typed and deleted, in three moves:
// the address — "Boss," said to the boss directly, not about the boss
// in the third person; the moment — the all-hands where the boss
// presented the entrant's idea as their own; and the receipt —
// emailed in March, with a timestamp, a read receipt, and the boss's
// own "great thinking!" reply. The joke is the paper trail: the boss
// praised the idea in writing before stealing it in person. Specific,
// relatable, and honest to the no-consequences premise.
const ADDRESS = "Boss, that idea you just presented as yours?";
const MOMENT = "I emailed it to you in March";
const RECEIPT =
  "— with a timestamp, a read receipt, and your 'great thinking!' reply.";

const BEATS = [ADDRESS, MOMENT, RECEIPT] as const;

function compose(): string {
  return BEATS.join(" ");
}

// The entry gate allows 1-200 characters of single-line UTF-8 text.
// This entry is 143 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

const ENTRY = compose();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // The three moves must appear once each, in address-moment-receipt
  // order, joined by exactly one space.
  for (const beat of BEATS) {
    if (count(line, beat) !== 1) {
      fail(`entry must contain each beat exactly once: ${beat}`);
    }
  }
  const positions = BEATS.map((beat) => line.indexOf(beat));
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
  }
  // Said to the boss, about the exact stolen-idea moment, with the
  // paper trail that makes it undeniable.
  if (!line.startsWith("Boss,")) {
    fail("entry must address the boss directly");
  }
  if (!line.includes("presented as yours")) {
    fail("entry must name the exact moment: the stolen idea");
  }
  if (!line.includes("emailed it to you in March")) {
    fail("entry must hold the true detail: emailed in March");
  }
  if (!line.includes("timestamp") || !line.includes("read receipt")) {
    fail("entry must hold the receipt: timestamp and read receipt");
  }
  if (!line.includes("great thinking!")) {
    fail("entry must hold the boss's own reply");
  }
  // Exactly one question mark (the address) and one exclamation mark
  // (the boss's quoted reply), and the line closes on the receipt:
  // the shape of the confrontation, locked in.
  if (count(line, "?") !== 1) {
    fail("entry must hold exactly one question mark, in the address");
  }
  if (count(line, "!") !== 1) {
    fail("entry must hold exactly one exclamation mark, in the quoted reply");
  }
  if (!line.endsWith("reply.")) {
    fail("entry must close on the receipt: the boss's reply");
  }
  // Exactly one em-dash: the single pivot from the emailed fact to
  // the receipt that proves it. A second dash would split the paper
  // trail the line is built on.
  if (count(line, "—") !== 1) {
    fail("entry must hold exactly one em-dash, before the receipt");
  }
}

function main(): void {
  validate(ENTRY);
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  if (readFileSync(target, "utf8") !== ENTRY) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${ENTRY.length} chars to ${target}`);
}

main();
