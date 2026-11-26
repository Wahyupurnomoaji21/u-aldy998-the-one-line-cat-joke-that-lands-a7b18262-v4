// The Manager — a one-line cat joke for make.fun.
// The program is fully deterministic: the same bytes land in entry.txt
// on every run, with no network, no randomness and no secrets involved.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The joke, kept as one literal so the output can never drift apart
// from the source: a setup every cat owner recognises, then a turn
// that reframes the cat as the boss and the owner as the intern.
const JOKE =
  "My cat pushed my glass off the table at 3 a.m., then watched me clean it up like a manager supervising an intern.";

function outputDir() {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function guard(line) {
  const problems = [];
  if (line.length < 1 || line.length > 200) problems.push("length");
  if (line.includes("\n") || line.includes("\r")) problems.push("newline");
  if (line !== line.trim()) problems.push("padding");
  if (line.endsWith("\n")) problems.push("trailing-newline");
  return problems;
}

function emit() {
  const faults = guard(JOKE);
  if (faults.length > 0) {
    throw new Error(`entry failed validation: ${faults.join(", ")}`);
  }
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, JOKE, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== JOKE) {
    throw new Error("round-trip mismatch: entry.txt differs from JOKE");
  }
  console.log(`wrote ${target} (${JOKE.length} chars)`);
}

emit();
