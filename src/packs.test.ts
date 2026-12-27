import { describe, expect, it } from "vitest";
import { addPack, modsOf, recognizePacks, removePack } from "./packs.ts";
import type { InstalledMod, Pack } from "./types.ts";

function mod(id: string, change: Partial<InstalledMod> = {}): InstalledMod {
  return { id, rating: 0, count: 1, built_in: false, note: "", use_slots: false, pack: "", ...change };
}

const tricks: Pack = {
  id: "tricks",
  name: "Tricks",
  book: "a-book",
  min_body: null,
  mods: [mod("oil"), mod("spikes", { count: 6 }), mod("gas", { note: "5 doses" })],
};

describe("packs of mods", () => {
  it("removes every mod the pack added", () => {
    expect(removePack(addPack([], tricks), "tricks")).toEqual([]);
  });

  it("keeps mods picked separately, even the same mod", () => {
    const own = [mod("oil"), mod("ram", { rating: 2 })];
    expect(removePack(addPack(own, tricks), "tricks")).toEqual(own);
  });

  it("removes a pack's mod that was changed since", () => {
    const mods = addPack([], tricks).map((m) => ({ ...m, count: 9, built_in: true, note: "rear" }));
    expect(removePack(mods, "tricks")).toEqual([]);
  });

  it("removes only the pack asked for", () => {
    const other = { ...tricks, id: "other" };
    const mods = removePack(addPack(addPack([], tricks), other), "tricks");
    expect(mods).toEqual(modsOf(mods, "other"));
    expect(mods).toHaveLength(3);
  });

  it("lists what's left of a pack after one of its mods is removed", () => {
    const mods = addPack([], tricks).filter((m) => m.id !== "oil");
    expect(modsOf(mods, "tricks").map((m) => m.id)).toEqual(["spikes", "gas"]);
  });

  it("recognizes a pack in a design saved before packs were recorded", () => {
    const old = [mod("ram"), ...tricks.mods];
    const mods = recognizePacks(old, [tricks]);
    expect(removePack(mods, "tricks")).toEqual([mod("ram")]);
  });

  it("doesn't take a few of the same mods for the pack", () => {
    const old = [mod("oil"), mod("spikes", { count: 6 })];
    expect(recognizePacks(old, [tricks])).toEqual(old);
  });

  it("doesn't mark separately picked mods when the pack is already recorded", () => {
    const mods = [...tricks.mods, ...addPack([], tricks)];
    expect(recognizePacks(mods, [tricks])).toEqual(mods);
  });
});
