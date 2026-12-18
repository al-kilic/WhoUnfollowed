import { POST_PHOTOS } from './data';
import { shuffle, type FxCtx } from './ctx';

// The coach post's three slides: bundled photos, a different set each visit.
// Returns the calendar's "Yours" chip, which shows the first slide's photo.
export function coachPhotos(x: FxCtx): HTMLElement | null {
  const slides = x.$$('#slides .slide'), mine = x.$('.cal .p.mine');
  // HomeCoach already renders the first three photos (and the calendar chip) in
  // the server HTML, so they show at first paint; nothing to swap in.
  if (slides.every((s) => s.querySelector('img'))) return mine;
  const bundled = shuffle([...POST_PHOTOS]);
  slides.forEach((s, k) => {
    const im = document.createElement('img'); im.alt = x.t.postAlt; im.decoding = 'async';
    im.src = bundled[k % bundled.length]!;
    s.querySelectorAll('img').forEach((o) => o.remove());
    s.appendChild(im); s.classList.add('ph');
  });
  if (mine) {
    mine.style.backgroundImage = `linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),url(${bundled[0]!})`;
    mine.style.backgroundSize = 'cover'; mine.style.backgroundPosition = 'center';
  }
  return mine;
}
