// Indonesia in One Line — make.fun bounty entry (program/v1).
//
// Writes a single promotional line about Indonesia to
// $MAKEFUN_OUTPUT_DIR/entry.txt, after passing it through an original
// verify gate. The gate runs twice: once before writing, once after
// reading the file back, so the bytes on disk are exactly the line
// that passed.
//
// Run: MAKEFUN_OUTPUT_DIR=<dir> node main.ts
// Requires: Node >= 22 (type stripping) and nothing else.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Watch the sun rise over Mount Bromo's smoking crater, eat rendang hot off the wok in Padang, then swim with manta rays in Raja Ampat — Indonesia is the trip you keep postponing, and the one you'll never forget.";

// Words that must appear at least twice in total: they anchor the line
// in things a reader can see, taste, hear or feel, instead of adjectives.
const SENSORY_WORDS = [
  "sunrise",
  "smoking",
  "crater",
  "hot",
  "wok",
  "swim",
  "manta",
  "rays",
  "waves",
  "taste",
  "smell",
  "spice",
  "dawn",
  "mist",
];

// Named Indonesian places, dishes or things: the line must name at
// least one, so it is about Indonesia and not anywhere warm.
const INDONESIAN_MARKERS = [
  "indonesia",
  "bromo",
  "padang",
  "raja ampat",
  "komodo",
  "bali",
  "rendang",
  "borobudur",
  "ubud",
  "yogyakarta",
];

// Travel-ad clichés that would make the line sound like every advert.
const CLICHES = [
  "paradise",
  "hidden gem",
  "bucket list",
  "must-visit",
  "must visit",
  "land of",
  "best-kept secret",
  "best kept secret",
  "tropical paradise",
  "once in a lifetime",
  "breathtaking",
  "unforgettable experience",
];

// Persuasion hooks: words that push a reader who has never been
// there toward booking, not just admiring from afar.
const PERSUASION_HOOKS = [
  "postpon",
  "book",
  "never forget",
  "come ",
  "visit",
  "don't wait",
  "do not wait",
  "pack your",
  "go ",
  "see it",
  "taste it",
];

// Meta-text: the line must sell the country, never talk to the judge,
// the competition, or itself.
const META_WORDS = [
  "judge",
  "competition",
  "contest",
  "entry",
  "vote",
  "pick me",
  "choose me",
  "bounty",
  "make.fun",
];

function fail(reason: string): never {
  console.error(`verify failed: ${reason}`);
  process.exit(1);
}

function verify(line: string, stage: string): void {
  const chars = [...line];

  // 1. One line only, 1–280 characters (the sealed gate's own bounds).
  if (line.includes("\n") || line.includes("\r")) {
    fail(`${stage}: line contains a line break`);
  }
  if (chars.length < 1 || chars.length > 280) {
    fail(`${stage}: ${chars.length} characters, must be 1–280`);
  }
  if (line.trim().length === 0) {
    fail(`${stage}: line is only whitespace`);
  }

  const lower = line.toLowerCase();

  // 2. It must be about Indonesia: at least TWO distinct named
  // Indonesian places / dishes. One marker could be a throwaway
  // mention; two prove the line actually tours the country — the
  // brief asks for beaches, mountains, food, culture and people,
  // so a single name is not enough.
  const markerHits = INDONESIAN_MARKERS.filter((m) => lower.includes(m));
  if (markerHits.length < 2) {
    fail(
      `${stage}: only ${markerHits.length} Indonesian marker(s), need at least 2`,
    );
  }

  // 3. It must be vivid: at least two sensory words, so the reader
  // pictures, tastes or feels something concrete.
  const sensoryHits = SENSORY_WORDS.filter((w) => lower.includes(w));
  if (sensoryHits.length < 2) {
    fail(
      `${stage}: only ${sensoryHits.length} sensory word(s), need at least 2`,
    );
  }

  // 4. No travel-ad clichés.
  for (const cliche of CLICHES) {
    if (lower.includes(cliche)) {
      fail(`${stage}: contains cliché "${cliche}"`);
    }
  }

  // 5. No meta-text aimed at the judge or the competition.
  for (const word of META_WORDS) {
    if (lower.includes(word)) {
      fail(`${stage}: contains meta-text "${word}"`);
    }
  }

  // 6. It must end like a sentence, not trail off mid-thought.
  if (!/[.!?]$/.test(line.trim())) {
    fail(`${stage}: line does not end with sentence punctuation`);
  }

  // 7. It must push the reader to act: a vivid description alone
  // does not book a flight. The line needs a persuasion hook —
  // urgency, an invitation, or a reason the trip cannot wait.
  if (!PERSUASION_HOOKS.some((h) => lower.includes(h))) {
    fail(`${stage}: no persuasion hook (book / visit / postponing / never forget …)`);
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    fail("MAKEFUN_OUTPUT_DIR is not set");
  }

  // Gate pass 1: verify the line before anything touches disk.
  verify(LINE, "pre-write");

  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  // Write byte-for-byte, no trailing newline: the sealed gate counts
  // every character, so the file must be exactly the line.
  writeFileSync(outPath, LINE, "utf8");

  // Gate pass 2: read it back and re-verify, so a write error or an
  // encoding surprise cannot slip a different text through.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) {
    fail("post-write: bytes on disk differ from the verified line");
  }
  verify(written, "post-write");

  console.log(
    `wrote ${outPath} (${[...LINE].length} characters, verified twice)`,
  );
}

main();
