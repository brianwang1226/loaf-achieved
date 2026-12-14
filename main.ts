import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Loaf Achieved: a tiny flour-dusted kitchen robot hoists its first
// sourdough — a huge lopsided loaf sagging off the board while one
// glowing eye squints with pride. The picture ships with the repo as
// entry.png (1024x1024, under the 1 MiB cap); this program writes it
// to the output directory as entry.png.
const here = dirname(fileURLToPath(import.meta.url));
const png = readFileSync(join(here, "entry.png"));
// Guard: the competition caps the image at 1 MiB and 1024x1024 px.
// Validate the bytes we ship instead of trusting the file on disk:
// a bad PNG or an oversized file must fail loudly here, not at the judge.
const MAX_BYTES = 1024 * 1024;
function validatePng(bytes: Buffer): void {
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("entry.png is not a PNG file");
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width === 0 || height === 0) {
    throw new Error(`entry.png has empty dimensions ${width}x${height}`);
  }
  if (width > 1024 || height > 1024) {
    throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
  }
  // The IHDR chunk type must follow the 8-byte signature and its
  // 4-byte length; anything else means the header is not a real PNG.
  if (bytes.subarray(12, 16).toString("ascii") !== "IHDR") {
    throw new Error("entry.png is missing its IHDR chunk");
  }
}
validatePng(png);
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "entry.png"), png);
