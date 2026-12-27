import { describe, expect, it } from "vitest";
import { manifest, packages } from "./release-manifest.mjs";

const m = manifest({
  version: "1.2.3",
  notes: "Notes",
  date: "2026-12-27T00:00:00.000Z",
  signature: (file) => `signed ${file}`,
});
const file = (platform) => m.platforms[platform]?.url.split("/").pop();

describe("the update manifest", () => {
  it("offers each copy the kind of package it was installed from", () => {
    expect(file("windows-x86_64-nsis")).toBe("ShadowrunBAV_1.2.3_x64-setup.exe");
    expect(file("windows-x86_64-msi")).toBe("ShadowrunBAV_1.2.3_x64_en-US.msi");
    expect(file("linux-x86_64-appimage")).toBe("ShadowrunBAV_1.2.3_amd64.AppImage");
    expect(file("linux-x86_64-deb")).toBe("ShadowrunBAV_1.2.3_amd64.deb");
    expect(file("linux-x86_64-rpm")).toBe("ShadowrunBAV-1.2.3-1.x86_64.rpm");
  });

  it("falls back to the installer on Windows and the AppImage on Linux", () => {
    expect(m.platforms["windows-x86_64"]).toEqual(m.platforms["windows-x86_64-nsis"]);
    expect(m.platforms["linux-x86_64"]).toEqual(m.platforms["linux-x86_64-appimage"]);
  });

  it("gives each package its own signature and its release's download link", () => {
    for (const { file: path, platforms } of packages("1.2.3")) {
      for (const platform of platforms) expect(m.platforms[platform].signature).toBe(`signed ${path}`);
    }
    expect(m.platforms["linux-x86_64-deb"].url).toBe(
      "https://github.com/reverend0/ShadowrunBAV/releases/download/v1.2.3/ShadowrunBAV_1.2.3_amd64.deb",
    );
  });
});
