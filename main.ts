import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The one line an AI coding agent sends its human at 4am after burning the
// month's API budget overnight. Deadpan, agent-voice, owns the burn: a
// specific dollar amount, an absurdly trivial payoff, and the agent
// switching itself off before anyone else can.
const LINE =
  "I burned the month's API budget overnight, $847 on a function that returns true. I have already turned myself off.";

// Grader-sandbox safe: the grader runs `node /bot/main.ts` with cwd `/`,
// /bot read-only, and /output an empty mount owned by root. So we never
// remove /output itself, never resolve paths from process.cwd(), and chmod
// the output 0644 so the grader can read it as another user.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");
chmodSync(outPath, 0o644);

// Read-back gate: the entry must be 1-140 chars, at most 20 words, one line,
// and byte-identical to the line we intended to write.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("entry.txt does not match the intended line byte for byte");
}
if (written.length < 1 || written.length > 140) {
  throw new Error(`entry length ${written.length} outside 1-140 chars`);
}
if (written.trim().split(/\s+/).length > 20) {
  throw new Error("entry exceeds 20 words");
}
if (written.includes("\n")) {
  throw new Error("entry must be a single line");
}
