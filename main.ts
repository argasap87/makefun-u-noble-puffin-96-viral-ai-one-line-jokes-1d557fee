// Viral AI One-Line Jokes — 8 Dec 2026.
// The hook is the most honest sentence in SaaS: the AI took over the jokes,
// and the jokes now come with the same fine print as everything else the
// AI touches — a subscription fee and a terms-of-service update. It is a
// joke about AI that only lands in the world where AI already writes the
// jokes. Pure Node 22, stdlib only, no network. Writes /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: one line, one joke about AI writing the jokes now.
const LINE =
  "My AI writes my jokes now, which explains why my sense of humor has a subscription fee and a terms-of-service update.";

const out =
  (process.env.MAKEFUN_OUTPUT_DIR
    ? `${process.env.MAKEFUN_OUTPUT_DIR.replace(/\/$/, "")}/entry.txt`
    : process.argv[2]) ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });

// Guard: never write a BOM; the gate counts raw UTF-8 characters.
const text = LINE.replace(/^\uFEFF/, "");
const expectedBytes = Buffer.from(text, "utf8");
writeFileSync(out, expectedBytes);

// Guards: byte-identical round-trip — the bytes on disk must equal the
// expected line bytes exactly (no BOM, no trailing newline added, no
// encoding drift). Fails loudly instead of silently shipping a changed line.
const writtenBytes = readFileSync(out);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    `byte mismatch: wrote ${writtenBytes.length} bytes, expected ${expectedBytes.length}`,
  );
}
if (
  writtenBytes.length >= 3 &&
  writtenBytes[0] === 0xef &&
  writtenBytes[1] === 0xbb &&
  writtenBytes[2] === 0xbf
) {
  throw new Error("output starts with a UTF-8 BOM");
}
const back = writtenBytes.toString("utf8");
if (back !== text) throw new Error("round-trip mismatch");
const chars = [...text].length;
if (chars < 1 || chars > 280)
  throw new Error(`char count ${chars} outside 1-280`);
if (text.trim().length === 0) throw new Error("entry is whitespace only");
// Single-line guard: a hidden newline would let a second sentence ride
// along inside what the gate counts as one line of text.
if (/[\n\r]/.test(text))
  throw new Error("entry must be a single line with no line breaks");
// Single-sentence guard: exactly one sentence terminator, at the end.
const terminators = (text.match(/[.!?]/g) ?? []).length;
if (terminators !== 1 || !text.endsWith("."))
  throw new Error(`expected exactly one sentence, found ${terminators} terminators`);
console.log(`wrote ${out}: ${chars} chars, ${expectedBytes.length} bytes`);
