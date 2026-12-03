// A file picked during Studio setup, held in this tab's memory until setup is
// done, then handed to the homepage upload box (same tab, client-side
// navigation, so it never leaves the browser). Taking it clears it.
let pending: File[] | null = null;

export function holdPendingUpload(files: File[]): void {
  pending = files.length ? files : null;
}

export function takePendingUpload(): File[] | null {
  const files = pending;
  pending = null;
  return files;
}
