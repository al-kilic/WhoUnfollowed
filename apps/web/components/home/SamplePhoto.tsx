import { AVATARS } from './fx/data';

// A sample profile photo in the server HTML, so a slot never shows a letter or
// an empty ring first and the photo a second later. Fixed per slot (not shuffled).
export function SamplePhoto({ i, alt = '', size = 40, lazy = true }: { i: number; alt?: string; size?: number; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={AVATARS[i % AVATARS.length]!} alt={alt} width={size} height={size} loading={lazy ? 'lazy' : 'eager'} decoding="async" />;
}
