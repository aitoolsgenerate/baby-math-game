export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeOptions(answer: number, min: number, max: number, count = 4): number[] {
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < count && guard < 100) {
    guard++;
    const delta = randInt(-3, 3);
    const candidate = answer + delta;
    if (candidate >= min && candidate <= max && candidate !== answer) {
      set.add(candidate);
    }
  }
  let fallback = min;
  while (set.size < count && fallback <= max + 5) {
    set.add(fallback);
    fallback++;
  }
  return shuffle(Array.from(set));
}

export interface GameCommonProps {
  lang: 'en' | 'ur';
  level: 'beginner' | 'intermediate' | 'advanced';
  onBack: () => void;
  onComplete: (result: {
    score: number;
    total: number;
    starsEarned: number;
    tracedNumber?: number;
  }) => { coinsEarned: number; newBadges: string[] };
}
