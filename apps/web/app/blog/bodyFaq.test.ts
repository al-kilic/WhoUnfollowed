import { describe, expect, it } from 'vitest';
import { bodyFaq } from './bodyFaq';

describe('bodyFaq', () => {
  it('reads bold-question paragraphs and strips markdown from the answer', () => {
    const body = 'Intro text.\n\n**Does muting unfollow them?** No. See [the guide](/blog/x) and **this**.\n\n**Not a question** text.\n\n## Heading?';
    expect(bodyFaq(body)).toEqual([{ q: 'Does muting unfollow them?', a: 'No. See the guide and this.' }]);
  });
  it('returns nothing for a body without Q&A paragraphs', () => {
    expect(bodyFaq('Just text.\n\n- a list')).toEqual([]);
  });
});
