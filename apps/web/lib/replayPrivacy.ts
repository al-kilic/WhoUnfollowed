// Session replays (the self-hosted Umami recorder, built on rrweb) copy the
// page's DOM. Its own masking only covers form inputs, so pages that show a
// member's data hide it with rrweb's two classes:
// - REPLAY_MASK: every text node inside is replaced by asterisks (layout,
//   clicks and scroll still record, so heatmaps keep working).
// - REPLAY_BLOCK: the element is dropped and replaced by an empty box of the
//   same size. Needed for photos and avatars, which text masking leaves alone.
export const REPLAY_MASK = 'rr-mask';
export const REPLAY_BLOCK = 'rr-block';

// Pages that show anything from an export, an account or Pro AI (verify-email
// prints the member's address). Old pages that only redirect are listed too,
// so nothing leaks before the redirect.
const PRIVATE_PATH = /^(?:\/(?:es|pt))?\/(?:app|results|diff|welcome|dashboard|history|account|coach|settings|verify-email)(?:\/|$)/;

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PATH.test(pathname);
}
