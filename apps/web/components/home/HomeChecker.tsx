import NextLink from 'next/link';
import type { HomeCopy } from './copy';
import { Ic } from './icons';

// A short plain section for the searches people type ("unfollower tracker",
// "unfollower checker"), with links into the guides. English only for now.
export function HomeChecker({ c }: { c: HomeCopy['checker'] }) {
  if (!c) return null;
  return (
    <section className="sec chk" id="checker">
      <div className="wrap chk-g">
        <div className="rv">
          <span className="lab">{c.lab}</span>
          <h2>{c.h2}</h2>
          <p>{c.p}</p>
        </div>
        <ul className="rv">
          {c.links.map(([href, label]) => (
            <li key={href}><NextLink href={href!}>{label}<Ic n="arrow" s={15} /></NextLink></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
