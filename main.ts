// Funniest One-Line Out-of-Office Reply — make.fun entry.
// Writes a single out-of-office auto-reply (one line, 1-160 chars)
// to /output/entry.txt and verifies it with a sha256 read-back.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "I've left the office to pursue my dream of being unreachable. Your email has been forwarded to my future self, who is also ignoring it.";

function main(): void {
  // Fail-fast gate validation (mirror of the sealed scorer's gate):
  // UTF-8 text of 1 to 160 characters, not only white space, single line.
  if (ENTRY.length < 1 || ENTRY.length > 160) {
    throw new Error(`entry length ${ENTRY.length} outside gate 1-160 chars`);
  }
  if (ENTRY.trim().length === 0) throw new Error("entry is only whitespace");
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (ENTRY.includes("\uFEFF")) throw new Error("entry contains a BOM");
  for (const ch of ENTRY) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      throw new Error("entry contains a control character");
    }
  }
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  if (bytes > 640) throw new Error(`entry too large: ${bytes} bytes`);
  if (Buffer.from(ENTRY, "utf8").toString("utf8") !== ENTRY) {
    throw new Error("entry is not valid UTF-8 round-trip text");
  }
  if (!existsSync("/output")) mkdirSync("/output", { recursive: true });
  // Empty /output's CONTENTS only; never remove the mounted dir itself.
  for (const name of readdirSync("/output")) {
    rmSync(`/output/${name}`, { recursive: true, force: true });
  }
  writeFileSync("/output/entry.txt", ENTRY, "utf8");
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== ENTRY) throw new Error("read-back mismatch");
  const hash = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote /output/entry.txt (${back.length} chars, sha256 ${hash})`);
}

main();
