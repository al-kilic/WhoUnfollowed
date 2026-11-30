import { z } from 'zod';

// Zod checks once whether `new Function` is allowed, to compile faster
// validators. Under our Content Security Policy that probe is logged as a
// violation (Search Console's live test shows it), even though Zod catches it.
// jitless skips the probe and the eval path; validation works the same.
// Schema files import `z` from here (not from 'zod') so the setting always
// runs first and a bundler can't drop it (the package is sideEffects: false).
z.config({ jitless: true });

export { z };
