# Releasing ShadowrunBAV

Windows installers are built on the owner's machine, and Linux packages on GitHub (`.github/workflows/linux.yml`); all are signed on the owner's machine and published on this repository's GitHub releases page. Installed copies check its latest release for updates (see "Updates" in `DESIGN.md`).

## The signing key

Updates are signed, and the app only installs an update that matches the public key in `src-tauri/tauri.conf.json`. The private key is `%USERPROFILE%\.tauri\shadowrunbav.key` (no password). It never goes in the repository. Back it up somewhere safe: without it, no update can reach installed copies, and a new key would mean every user installing the next version by hand.

## Steps

1. Set the new version in `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and `crates/bav-core/Cargo.toml`, and run `npm install` and `cargo check` so the lock files follow.
2. Run the checks in `CONTRIBUTING.md`, commit, and push.
3. Start the Linux build of that commit:

   ```powershell
   gh workflow run linux.yml --ref main
   ```

4. Meanwhile, build the Windows installers, signed (PowerShell):

   ```powershell
   $env:TAURI_SIGNING_PRIVATE_KEY = Get-Content "$HOME\.tauri\shadowrunbav.key" -Raw
   $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = ""
   npm run tauri build
   ```

   Each installer in `target\release\bundle\nsis\` and `\msi\` gets a `.sig` beside it.
5. When the Linux build is done, download its packages beside the installers and sign them, in the same window (the key is still set). `--commit` makes sure they're this commit's:

   ```powershell
   $v = "0.6.0"; $b = "target/release/bundle"
   $run = gh run list --workflow linux.yml --commit (git rev-parse HEAD) --status success --limit 1 --json databaseId --jq ".[0].databaseId"
   gh run download $run -n linux-packages -D $b
   gh run download $run -n linux-screenshots -D target/linux-screenshots
   $linux = "$b/appimage/ShadowrunBAV_${v}_amd64.AppImage", "$b/deb/ShadowrunBAV_${v}_amd64.deb", "$b/rpm/ShadowrunBAV-$v-1.x86_64.rpm"
   foreach ($file in $linux) { npx tauri signer sign --app-version $v $file }
   ```

   Look at the screenshots: the window should have drawn as it does on Windows.
6. Write the release notes to a file, then the update manifest and checksums:

   ```powershell
   node scripts/release-files.mjs notes.md
   ```

   This writes `latest.json` and `SHA256SUMS.txt` in `target\release\bundle\`, and stops if a package or signature is missing.
7. Tag and publish, with the packages, their signatures, the manifest, and the checksums:

   ```powershell
   $files = @("$b/nsis/ShadowrunBAV_${v}_x64-setup.exe", "$b/msi/ShadowrunBAV_${v}_x64_en-US.msi") + $linux
   git tag "v$v"; git push origin "v$v"
   gh release create "v$v" --title "ShadowrunBAV $v" --notes-file notes.md $files ($files | ForEach-Object { "$_.sig" }) "$b/latest.json" "$b/SHA256SUMS.txt"
   ```

Installed copies find it the next time they check (10 seconds after starting, then every 6 hours, or with Check for updates). Version 0.1.1 has no updater, so its users install the first version with one by hand.
