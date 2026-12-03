'use client';

import { useState } from 'react';
import type { OnboardingFreq, OnboardingInput } from '@ig-tracker/core';
import type { CardKey } from './onboarding.content';

// Studio setup state. Steps: 0 welcome, 1 about you, 2 full export,
// 3 reminder rhythm, 4 where to start, 5 feedback, 6 done.
export interface ObState {
  step: number;
  name: string;
  kind: OnboardingInput['kind'] | null;
  niche: OnboardingInput['niche'] | null;
  size: OnboardingInput['size'] | null;
  goal: OnboardingInput['goal'] | null;
  hasExport: 'yes' | 'no' | null;
  remindTomorrow: boolean;
  freq: OnboardingFreq;
  weekday: number;
  files: File[] | null;
}

export function useOnboardingState(name: string) {
  const [s, setS] = useState<ObState>({
    step: 0, name, kind: null, niche: null, size: null, goal: null,
    hasExport: null, remindTomorrow: true, freq: '2weeks', weekday: 0, files: null,
  });
  const set = (patch: Partial<ObState>) => setS((prev) => ({ ...prev, ...patch }));
  return [s, set] as const;
}

export const aboutMissing = (s: ObState) => [s.kind, s.niche, s.size, s.goal].filter((v) => !v).length;

// The three "where to start" pages, the one that fits the goal first.
export const CARD_HREF: Record<CardKey, string> = {
  left: '/app/results', history: '/app/history', radar: '/app/radar',
  read: '/app/today', people: '/app/radar/people', plan: '/app/plan',
};
const FIRST: Record<OnboardingInput['goal'], [free: CardKey, pro: CardKey]> = {
  left: ['left', 'people'], grow: ['radar', 'read'], cleanup: ['radar', 'people'], plan: ['history', 'plan'],
};

export function startCards(isPro: boolean, goal: OnboardingInput['goal'] | null): CardKey[] {
  const list: CardKey[] = isPro ? ['read', 'people', 'plan'] : ['left', 'history', 'radar'];
  const first = goal ? FIRST[goal][isPro ? 1 : 0] : null;
  return first ? [first, ...list.filter((k) => k !== first)] : list;
}

export function toInput(s: ObState, locale: OnboardingInput['locale']): OnboardingInput | null {
  if (!s.kind || !s.niche || !s.size || !s.goal || !s.hasExport) return null;
  return {
    name: s.name, kind: s.kind, niche: s.niche, size: s.size, goal: s.goal, hasExport: s.hasExport,
    remindTomorrow: s.hasExport === 'no' && s.remindTomorrow, freq: s.freq, weekday: s.weekday, locale,
  };
}
