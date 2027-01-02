import { AVATARS } from '@/components/home/fx/data';
import { cv } from '@/components/home/cssVars';

// Followers circling a profile photo; the grey ones have unfollowed. Stock
// portraits (public/home/av) and made-up handles, as on the homepage.
const INNER = [27, 30, -37, 35, 42];
const OUTER = [31, 33, -16, 40, 43, 28, 39, -13];
const photo = (n: number) => AVATARS[Math.abs(n) - 1]!;

function Ring({ people, r, size, className }: { people: number[]; r: number; size: number; className: string }) {
  return (
    <div className={className}>
      {people.map((n, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} src={photo(n)} alt="" width={40} height={40} decoding="async" className={n < 0 ? 'gone' : undefined}
          style={cv({ '--a': `${Math.round((i * 360) / people.length)}deg`, '--r': `calc(var(--w)*${r})`, '--z': `calc(var(--w)*${size})` })} />
      ))}
    </div>
  );
}

export function FollowerOrbit({ alt, label }: { alt: string; label: string }) {
  return (
    <div className="pu-orbit" role="img" aria-label={alt}>
      <span className="pu-line" /><span className="pu-line out" />
      <Ring className="pu-ring" people={INNER} r={0.3} size={0.135} />
      <Ring className="pu-ring out" people={OUTER} r={0.48} size={0.115} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pu-me" src={photo(14)} alt="" width={92} height={92} decoding="async" />
      {([['@mio.travels', 36, 'a'], ['@oak.and.ash', 44, 'b']] as const).map(([handle, n, side]) => (
        <div key={handle} className={`pu-tag ${side}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo(n)} alt="" width={34} height={34} decoding="async" />
          <span><b>{handle}</b><em>{label}</em></span>
        </div>
      ))}
    </div>
  );
}
