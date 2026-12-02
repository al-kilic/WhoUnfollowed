'use client';

import { useEffect, useRef } from 'react';

// Calls onSeen once, the first time at least half of the element is on screen.
// For "offer seen" analytics: an offer at the bottom of a long page is not seen
// just because the page rendered. Without IntersectionObserver it never fires.
export function useSeenOnce<T extends Element>(onSeen: () => void, enabled = true) {
  const ref = useRef<T>(null);
  const cb = useRef(onSeen);
  useEffect(() => { cb.current = onSeen; });

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { io.disconnect(); cb.current(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  return ref;
}
