import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from three beats, each a named constant:
// - the address: "Boss," — the line is said to the boss, directly,
//   not about the boss in the third person;
// - the moment: the all-hands where the boss presented the entrant's
//   idea as their own (the brief's exact stolen-idea moment);
// - the receipt: emailed in March, with a timestamp, a read receipt,
//   and the boss's own "great thinking!" reply. The joke is the paper
//   trail: the boss praised the idea in writing before stealing it
//   in person. Specific, relatable, and honest to the no-consequences
//   premise — this is the message every reader has typed and deleted.
const ADDRESS_BEAT = "Boss, that idea you just presented as yours?";
const MOMENT_BEAT = "I emailed it to you in March";
const RECEIPT_BEAT =
  "— with a timestamp, a read receipt, and your 'great thinking!' reply.";

function buildLine(): string {
  return `${ADDRESS_BEAT} ${MOMENT_BEAT} ${RECEIPT_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 200
// characters, not only white space. This line is 143 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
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
  if (!line.startsWith(`${ADDRESS_BEAT} ${MOMENT_BEAT} ${RECEIPT_BEAT}`)) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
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
  if ((line.match(/\?/g) ?? []).length !== 1) {
    fail("entry must hold exactly one question mark, in the address");
  }
  if ((line.match(/!/g) ?? []).length !== 1) {
    fail("entry must hold exactly one exclamation mark, in the quoted reply");
  }
  if (!line.endsWith("reply.")) {
    fail("entry must close on the receipt: the boss's reply");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
