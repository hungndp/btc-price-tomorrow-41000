// Bitcoin Price Tomorrow: One Number, One Reason.
// Deterministic: no network, no clock, no randomness. Writes the call to
// $MAKEFUN_OUTPUT_DIR/entry.txt and verifies the gate (1-280 chars) first.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CALL = "BTC $41,000 at the Dec 7 00:00 UTC close. After a -17.6% day to $42,326, the break of $45,000 found no buyers and thin weekend liquidity carries the slide to the $40,000 shelf. Wrong if BTC reclaims $45,000 on volume.";

const GATE_MIN = 1;
const GATE_MAX = 280;
const CALL_PRICE = "$41,000";
const TARGET = "Dec 7 00:00 UTC";

function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

function gateCheck(text: string): string[] {
  const problems: string[] = [];
  if (text.length < GATE_MIN || text.length > GATE_MAX) {
    problems.push(`length ${text.length} outside ${GATE_MIN}-${GATE_MAX}`);
  }
  if (!text.includes(CALL_PRICE)) problems.push("call price missing");
  if (!text.includes(TARGET)) problems.push("target time missing");
  if (!text.includes("Wrong if")) problems.push("invalidation clause missing");
  if (!text.startsWith(`BTC ${CALL_PRICE}`)) problems.push("call price must lead the text");
  if (!text.includes("$45,000")) problems.push("concrete broken level missing from reasoning");
  if (text.trim().length === 0) problems.push("blank text");
  return problems;
}

function main(): void {
  const problems = gateCheck(CALL);
  if (problems.length > 0) {
    throw new Error(`gate failed: ${problems.join("; ")}`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, CALL, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== CALL) throw new Error("read-back mismatch");
  console.log(`wrote entry.txt: ${CALL.length} chars, ${wordCount(CALL)} words, called price ${CALL_PRICE}`);
}

main();
