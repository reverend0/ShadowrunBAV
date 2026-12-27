import { describe, expect, it } from "vitest";
import { askWhere } from "./saving.ts";

/** A save dialog that gives these answers in turn, and what it was opened on. */
function dialog(...answers: (string | null)[]) {
  const openedOn: string[] = [];
  const ask = async (defaultPath: string) => {
    openedOn.push(defaultPath);
    return answers.shift() ?? null;
  };
  return { ask, openedOn };
}

describe("asking where to save", () => {
  it("takes a name with its extension, in any case, at once", async () => {
    for (const name of ["/home/me/Raptor.bav", "C:\\Designs\\Raptor.BAV"]) {
      const { ask, openedOn } = dialog(name);
      expect(await askWhere(ask, "Vehicle.bav", "bav")).toBe(name);
      expect(openedOn).toEqual(["Vehicle.bav"]);
    }
  });

  it("offers a name typed without its extension again with it, so the dialog checks for that file", async () => {
    const { ask, openedOn } = dialog("/home/me/Raptor", "/home/me/Raptor.bav");
    expect(await askWhere(ask, "Vehicle.bav", "bav")).toBe("/home/me/Raptor.bav");
    expect(openedOn).toEqual(["Vehicle.bav", "/home/me/Raptor.bav"]);
  });

  it("gives null when either dialog is cancelled", async () => {
    expect(await askWhere(dialog(null).ask, "Vehicle.pdf", "pdf")).toBeNull();
    expect(await askWhere(dialog("/home/me/Raptor", null).ask, "Vehicle.pdf", "pdf")).toBeNull();
  });
});
