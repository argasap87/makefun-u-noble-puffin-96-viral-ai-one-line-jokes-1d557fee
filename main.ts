// Viral AI One-Line Jokes — entry for 8 Dec 2026.
//
// The joke only works now that the premise is true: the AI really does
// write the jokes, so the punchline is the paperwork that came with it.
// A sense of humor with a subscription fee and a terms-of-service update
// is funny because every AI product already ships exactly that way —
// the joke is a product changelog wearing a punchline. Pure Node 22,
// standard library only, no network. Writes /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: one line, one joke. The AI writes the jokes now, and the
// jokes bill like software.
const LINE =
  "My AI writes my jokes now, which explains why my sense of humor has a subscription fee and a terms-of-service update.";

// Where the entry goes: MAKEFUN_OUTPUT_DIR wins, then an argv path,
// then the default the grader mounts.
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
const out = outDir
  ? `${outDir.replace(/\/$/, "")}/entry.txt`
  : (process.argv[2] ?? "/output/entry.txt");
mkdirSync(dirname(out), { recursive: true });

// Write the exact bytes of the line: strip a stray BOM first, then
// write raw UTF-8 with no trailing newline added by us.
const text = LINE.replace(/^\uFEFF/, "");
const expected = Buffer.from(text, "utf8");
writeFileSync(out, expected);

// Read it back and refuse to ship anything but a byte-identical copy.
const written = readFileSync(out);
if (!written.equals(expected)) {
  throw new Error(
    `byte mismatch: wrote ${written.length} bytes, expected ${expected.length}`,
  );
}
if (
  written.length >= 3 &&
  written[0] === 0xef &&
  written[1] === 0xbb &&
  written[2] === 0xbf
) {
  throw new Error("output starts with a UTF-8 BOM");
}
if (written.toString("utf8") !== text) {
  throw new Error("round-trip mismatch");
}

// Shape guards: one line, 1–280 chars, not blank, exactly one sentence.
const chars = [...text].length;
if (chars < 1 || chars > 280) {
  throw new Error(`char count ${chars} outside 1-280`);
}
if (text.trim().length === 0) {
  throw new Error("entry is whitespace only");
}
if (/[\n\r]/.test(text)) {
  throw new Error("entry must be a single line with no line breaks");
}
const terminators = (text.match(/[.!?]/g) ?? []).length;
if (terminators !== 1 || !text.endsWith(".")) {
  throw new Error(
    `expected exactly one sentence, found ${terminators} terminators`,
  );
}
// Topic guard: the bounty is jokes about AI, so the line must name it —
// a generic one-liner with no AI in it is the wrong entry entirely.
if (!/\bAI\b/.test(text)) {
  throw new Error("entry must be a joke about AI");
}
console.log(`wrote ${out}: ${chars} chars, ${expected.length} bytes`);
