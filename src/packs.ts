// A book's packs of mods (Sixth World Companion's vehicle packs). Adding one
// adds each of its mods, marked with the pack they came from, so the whole
// pack can be taken off again.

import type { InstalledMod, Pack } from "./types.ts";

/** The mods with a pack's added, each marked with the pack's id. */
export function addPack(mods: InstalledMod[], pack: Pack): InstalledMod[] {
  return [...mods, ...pack.mods.map((m) => ({ ...m, pack: pack.id }))];
}

/** The mods without a pack's. The same mod picked separately stays. */
export function removePack(mods: InstalledMod[], id: string): InstalledMod[] {
  return mods.filter((m) => m.pack !== id);
}

/** The mods a pack added that are still on the vehicle. */
export function modsOf(mods: InstalledMod[], id: string): InstalledMod[] {
  return mods.filter((m) => m.pack === id);
}

/** Whether a mod is as the pack lists it. */
function asListed(mod: InstalledMod, listed: InstalledMod): boolean {
  return mod.id === listed.id && mod.rating === listed.rating && mod.count === listed.count && mod.note === listed.note;
}

/**
 * Marks the packs in a design saved before mods recorded theirs (0.6.0 and
 * earlier): a pack whose every mod is there, unmarked and as it's listed.
 */
export function recognizePacks(mods: InstalledMod[], packs: Pack[]): InstalledMod[] {
  let result = mods;
  for (const pack of packs) {
    if (modsOf(result, pack.id).length) continue;
    const found = new Set<number>();
    for (const listed of pack.mods) {
      const at = result.findIndex((m, i) => !m.pack && !found.has(i) && asListed(m, listed));
      if (at >= 0) found.add(at);
    }
    if (found.size === pack.mods.length) {
      result = result.map((m, i) => (found.has(i) ? { ...m, pack: pack.id } : m));
    }
  }
  return result;
}
