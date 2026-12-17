import { Bricolage_Grotesque, Geist, Geist_Mono } from 'next/font/google';

// The homepage's type, self-hosted by next/font (no request to Google at
// runtime). Latin only: the site is English, Spanish and Portuguese, and the
// extra latin-ext files cost two more preloaded downloads. Bricolage Grotesque for display, Geist for UI, Geist Mono for labels.
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-hm-display', display: 'swap' });
const ui = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const HM_FONTS = `${display.variable} ${ui.variable} ${mono.variable}`;
