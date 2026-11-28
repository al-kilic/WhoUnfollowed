// Heading text to a stable anchor id: 'Do "X" apps work?' -> 'do-x-apps-work'.
// Redirects in next.config.js and in-post links use these ids, so keep it stable.
export function headingId(text: string): string {
  return text.toLowerCase().replace(/\*\*/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
