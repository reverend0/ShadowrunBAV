// A release's packages, and the update manifest (latest.json) that tells
// installed copies which of them to download. Used by release-files.mjs,
// which reads and writes the files.

/**
 * Each package: its path under target/release/bundle/, and the names the
 * updater looks it up by. A copy asks for its own kind first
 * ("linux-x86_64-deb"), then for its system ("linux-x86_64").
 */
export function packages(version) {
  return [
    { file: `nsis/ShadowrunBAV_${version}_x64-setup.exe`, platforms: ["windows-x86_64", "windows-x86_64-nsis"] },
    { file: `msi/ShadowrunBAV_${version}_x64_en-US.msi`, platforms: ["windows-x86_64-msi"] },
    { file: `appimage/ShadowrunBAV_${version}_amd64.AppImage`, platforms: ["linux-x86_64", "linux-x86_64-appimage"] },
    { file: `deb/ShadowrunBAV_${version}_amd64.deb`, platforms: ["linux-x86_64-deb"] },
    { file: `rpm/ShadowrunBAV-${version}-1.x86_64.rpm`, platforms: ["linux-x86_64-rpm"] },
  ];
}

/** The manifest. `signature` gives a package's signature, by its `file`. */
export function manifest({ version, notes, date, signature }) {
  const download = `https://github.com/reverend0/ShadowrunBAV/releases/download/v${version}`;
  const platforms = {};
  for (const { file, platforms: names } of packages(version)) {
    const entry = { signature: signature(file), url: `${download}/${file.split("/").pop()}` };
    for (const name of names) platforms[name] = entry;
  }
  return { version, notes, pub_date: date, platforms };
}
