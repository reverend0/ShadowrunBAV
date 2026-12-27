// Writes a release's extra files, once its Windows installers and Linux
// packages are built and signed (see RELEASING.md):
//
// - latest.json, the update manifest installed copies check: the version,
//   the notes, and each package's download link and signature;
// - SHA256SUMS.txt, the packages' checksums.
//
// Usage: node scripts/release-files.mjs [notes.md]
// Both files land in target/release/bundle/, beside the packages' folders.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { manifest, packages } from "./release-manifest.mjs";

const { version } = JSON.parse(readFileSync("src-tauri/tauri.conf.json", "utf8"));
const bundle = "target/release/bundle";
const files = packages(version).map(({ file }) => file);

for (const file of files) {
  const path = join(bundle, file);
  if (!existsSync(path)) throw new Error(`${path} is missing: build ${version} first (see RELEASING.md).`);
  if (!existsSync(`${path}.sig`)) throw new Error(`${path}.sig is missing: sign it first (see RELEASING.md).`);
}

const notesFile = process.argv[2];
const latest = manifest({
  version,
  notes: notesFile ? readFileSync(notesFile, "utf8").trim() : `ShadowrunBAV ${version}`,
  date: new Date().toISOString(),
  signature: (file) => readFileSync(join(bundle, `${file}.sig`), "utf8").trim(),
});
writeFileSync(join(bundle, "latest.json"), `${JSON.stringify(latest, null, 2)}\n`);

const sums = files.map((file) => {
  const hash = createHash("sha256").update(readFileSync(join(bundle, file))).digest("hex");
  return `${hash}  ${basename(file)}`;
});
writeFileSync(join(bundle, "SHA256SUMS.txt"), `${sums.join("\n")}\n`);

console.log(`Wrote ${bundle}/latest.json and SHA256SUMS.txt for ${version}.`);
