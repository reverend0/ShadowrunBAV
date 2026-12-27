// Asking where to save. Windows' save dialog adds the extension to a name
// typed without one; Linux's doesn't, and Rust writes only `.bav` and `.pdf`
// files (files.rs), so the name is completed here.

/** The save dialog, opened on a file name or path: the choice, or null if cancelled. */
export type SaveDialog = (defaultPath: string) => Promise<string | null>;

function hasExtension(path: string, extension: string): boolean {
  return path.toLowerCase().endsWith(`.${extension}`);
}

/**
 * Where to save, always with `extension`, or null if cancelled. A name typed
 * without it is offered again with it added, rather than used at once, so
 * the dialog itself asks before replacing a file of that name.
 */
export async function askWhere(dialog: SaveDialog, defaultPath: string, extension: string): Promise<string | null> {
  let where = await dialog(defaultPath);
  while (where && !hasExtension(where, extension)) where = await dialog(`${where}.${extension}`);
  return where;
}
