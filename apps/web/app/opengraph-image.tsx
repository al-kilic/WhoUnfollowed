import { readFile } from 'node:fs/promises';
import { ImageResponse } from 'next/og';

// Site-wide share image: Studio look (Geist, near-black, teal) with a
// liquid-glass card over soft colour light. Built for phones first:
// - big type, nothing under 24px, so it reads at ~350px wide (X, iMessage)
// - everything inside the centre 630px, so square crops (WhatsApp, Google
//   result thumbnails) still show the headline and the glass card
export const alt = 'WhoUnfollowed: see who unfollowed you, privately';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#f5f5f7';
const MUTE = 'rgba(245,245,247,0.62)';
const ACCENT = '#5fd3d8';

// Coloured light behind the glass (teal, violet, warm), all soft radials.
const LIGHT = [
  'radial-gradient(420px 320px at 38% 70%, rgba(76,195,200,0.55), rgba(76,195,200,0))',
  'radial-gradient(380px 300px at 66% 58%, rgba(168,85,247,0.45), rgba(168,85,247,0))',
  'radial-gradient(300px 240px at 60% 92%, rgba(251,146,60,0.35), rgba(251,146,60,0))',
  'radial-gradient(700px 400px at 50% 0%, rgba(255,255,255,0.06), rgba(255,255,255,0))',
].join(', ');

// Made-up accounts; gradient initials instead of faces.
const ROWS = [
  { initials: 'MS', handle: '@mara.shoots', av: 'linear-gradient(135deg, #4cc3c8, #2558c9)', chip: 'Unfollowed', c: '#ffd1e6', s: 'rgba(244,114,182,0.28)', b: 'rgba(244,114,182,0.55)' },
  { initials: 'DK', handle: '@dan.kitchen', av: 'linear-gradient(135deg, #a855f7, #f472b6)', chip: 'No follow back', c: '#ffe9b8', s: 'rgba(251,191,36,0.24)', b: 'rgba(251,191,36,0.5)' },
];


const glass = {
  background: 'linear-gradient(160deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.07) 45%, rgba(255,255,255,0.04) 100%)',
  border: '1.5px solid rgba(255,255,255,0.22)',
  boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 1.5px 0 rgba(255,255,255,0.45), inset 0 -1px 0 rgba(255,255,255,0.08)',
};

export default async function OgImage() {
  // Static URLs so the bundler copies the fonts next to the built route.
  const [medium, semibold] = await Promise.all([
    readFile(new URL('./_og-fonts/Geist-Medium.ttf', import.meta.url)),
    readFile(new URL('./_og-fonts/Geist-SemiBold.ttf', import.meta.url)),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#07080a',
        backgroundImage: LIGHT,
        fontFamily: 'Geist',
        color: INK,
        paddingTop: 40,
      }}
    >
      {/* glass pill wordmark */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 20px 9px 16px',
          borderRadius: 999,
          fontSize: 24,
          fontWeight: 600,
          ...glass,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: 6, background: ACCENT, boxShadow: `0 0 14px ${ACCENT}` }} />
        WhoUnfollowed
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 22,
          fontSize: 80,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.0,
        }}
      >
        <span>See who</span>
        <span>{'unfollowed you.'}</span>
      </div>

      {/* liquid glass card */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: 560,
          marginTop: 30,
          borderRadius: 32,
          padding: '8px 22px',
          ...glass,
        }}
      >
        {ROWS.map((r, i) => (
          <div
            key={r.handle}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 84,
              borderBottom: i < ROWS.length - 1 ? '1px solid rgba(255,255,255,0.12)' : 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 52,
                height: 52,
                borderRadius: 26,
                background: r.av,
                boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.45)',
                fontSize: 19,
                fontWeight: 600,
              }}
            >
              {r.initials}
            </div>
            <div style={{ display: 'flex', marginLeft: 18, fontSize: 28, fontWeight: 500 }}>{r.handle}</div>
            <div
              style={{
                display: 'flex',
                marginLeft: 'auto',
                padding: '8px 16px',
                borderRadius: 999,
                background: r.s,
                border: `1px solid ${r.b}`,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)',
                color: r.c,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {r.chip}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', marginTop: 26, fontSize: 26, fontWeight: 500, color: MUTE }}>
        <span style={{ color: ACCENT }}>No password.</span>
        <span>{' Nothing leaves your browser.'}</span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Geist', data: medium, weight: 500, style: 'normal' },
        { name: 'Geist', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  );
}
