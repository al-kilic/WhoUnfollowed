import type { BlogPost } from './posts';

// "More from the blog" picks: the posts next to this one in the same topic
// cluster (wrapping around), skipping the cluster's pillar, which the topic
// block above already links. Every supporting post then gets links from its
// neighbours, instead of every page linking the same first two posts. Falls
// back to other clusters' posts when a cluster is too small.
export function relatedPosts(post: BlogPost, all: BlogPost[], pillarSlug: string, count = 2): BlogPost[] {
  const peers = all.filter((p) => p.cluster === post.cluster && p.slug !== pillarSlug);
  const picks: BlogPost[] = [];
  const at = peers.findIndex((p) => p.slug === post.slug);
  for (let step = 1; picks.length < count && step < peers.length + 1; step++) {
    const next = peers[(at + step) % peers.length];
    if (next && next.slug !== post.slug && !picks.includes(next)) picks.push(next);
  }
  for (const p of all) {
    if (picks.length >= count) break;
    if (p.slug !== post.slug && p.slug !== pillarSlug && !picks.includes(p)) picks.push(p);
  }
  return picks;
}
