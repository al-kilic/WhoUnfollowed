// The site-wide share image (app/opengraph-image.tsx). A page that sets its
// own `openGraph` or `twitter` metadata replaces the parent's whole object,
// image included, so pages without a custom image spread these in.
export const DEFAULT_OG_IMAGES = [
  { url: '/opengraph-image', width: 1200, height: 630, alt: 'WhoUnfollowed: see who unfollowed you, privately' },
];
export const DEFAULT_TWITTER_IMAGES = ['/opengraph-image'];
