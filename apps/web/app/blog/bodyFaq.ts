// FAQ pairs already visible in a post body, written as one paragraph each:
// "**Does muting someone unfollow them?** No. It only hides ...". Used for the
// FAQPage JSON-LD when a post has no `faq` field, so the markup only ever
// repeats text the reader can see (Bing and Google both require that).
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`/g, '').trim();

export function bodyFaq(body: string): { q: string; a: string }[] {
  return body
    .split('\n\n')
    .map((p) => /^\*\*([^*]+\?)\*\*\s+([\s\S]+)$/.exec(p.trim()))
    .filter((m): m is RegExpExecArray => Boolean(m))
    .map((m) => ({ q: plain(m[1]!), a: plain(m[2]!) }))
    .filter((x) => x.a.length > 0);
}
