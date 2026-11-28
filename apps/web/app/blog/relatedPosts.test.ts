import { describe, expect, it } from 'vitest';
import { relatedPosts } from './relatedPosts';
import type { BlogPost } from './posts';

const post = (slug: string, cluster: BlogPost['cluster']) => ({ slug, cluster }) as BlogPost;
const all = [post('pillar', 'unfollowers'), post('a', 'unfollowers'), post('b', 'unfollowers'), post('c', 'unfollowers'), post('x', 'tiktok')];

describe('relatedPosts', () => {
  it('picks the next posts in the same cluster, wrapping, without the pillar', () => {
    expect(relatedPosts(all[2]!, all, 'pillar').map((p) => p.slug)).toEqual(['c', 'a']);
  });
  it('gives the pillar its first supporting posts', () => {
    expect(relatedPosts(all[0]!, all, 'pillar').map((p) => p.slug)).toEqual(['a', 'b']);
  });
  it('fills from other clusters when the cluster is too small', () => {
    expect(relatedPosts(all[4]!, all, 'pillar').map((p) => p.slug)).toEqual(['a', 'b']);
  });
});
