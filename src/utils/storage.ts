import type { GameId, LearningLevel, PlayerProgress, SoundSettings } from '../types/game';

const SETTINGS_KEY = 'baby_math_adventure_settings_v1';
const PROGRESS_KEY = 'baby_math_adventure_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const DEFAULT_SETTINGS: SoundSettings = {
  masterEnabled: true,
  voiceEnabled: true,
  musicEnabled: false,
  sfxEnabled: true,
  musicVolume: 0.35,
  voiceVolume: 0.9,
  language: 'en',
  level: 'beginner',
};

export function createDefaultProgress(): PlayerProgress {
  return {
    stars: 0,
    coins: 0,
    totalGamesPlayed: 0,
    totalCorrectAnswers: 0,
    totalQuestionsAnswered: 0,
    bestStarsByGame: {},
    completedCountByGame: {},
    tracedNumbers: [],
    unlockedBadges: [],
    history: [],
    dailyChallenge: {
      dateKey: getTodayKey(),
      targetGames: 3,
      completedGames: [],
      claimed: false,
    },
  };
}

export function loadSettings(): SoundSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<SoundSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: SoundSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const today = getTodayKey();
    const daily =
      parsed.dailyChallenge && parsed.dailyChallenge.dateKey === today
        ? parsed.dailyChallenge
        : {
            dateKey: today,
            targetGames: 3,
            completedGames: [],
            claimed: false,
          };

    return {
      ...createDefaultProgress(),
      ...parsed,
      dailyChallenge: daily,
      bestStarsByGame: parsed.bestStarsByGame ?? {},
      completedCountByGame: parsed.completedCountByGame ?? {},
      tracedNumbers: parsed.tracedNumbers ?? [],
      unlockedBadges: parsed.unlockedBadges ?? [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 40) : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordGameCompletion(
  prev: PlayerProgress,
  payload: {
    gameId: GameId;
    score: number;
    total: number;
    starsEarned: number;
    level: LearningLevel;
    tracedNumber?: number;
  },
): { next: PlayerProgress; newBadges: string[]; coinsEarned: number } {
  const { gameId, score, total, starsEarned, level, tracedNumber } = payload;
  const coinsEarned = starsEarned * 5 + Math.max(0, score) * 2;
  const today = getTodayKey();

  const daily =
    prev.dailyChallenge.dateKey === today
      ? { ...prev.dailyChallenge, completedGames: [...prev.dailyChallenge.completedGames] }
      : { dateKey: today, targetGames: 3, completedGames: [] as GameId[], claimed: false };

  if (!daily.completedGames.includes(gameId)) {
    daily.completedGames.push(gameId);
  }

  const tracedNumbers =
    typeof tracedNumber === 'number' && !prev.tracedNumbers.includes(tracedNumber)
      ? [...prev.tracedNumbers, tracedNumber]
      : [...prev.tracedNumbers];

  const completedCountByGame = {
    ...prev.completedCountByGame,
    [gameId]: (prev.completedCountByGame[gameId] ?? 0) + 1,
  };

  const bestStarsByGame = {
    ...prev.bestStarsByGame,
    [gameId]: Math.max(prev.bestStarsByGame[gameId] ?? 0, starsEarned),
  };

  const nextStars = prev.stars + starsEarned;
  const nextCoins = prev.coins + coinsEarned;
  const nextTotalGames = prev.totalGamesPlayed + 1;

  const unlockedSet = new Set(prev.unlockedBadges);
  const newBadges: string[] = [];

  const grant = (id: string) => {
    if (!unlockedSet.has(id)) {
      unlockedSet.add(id);
      newBadges.push(id);
    }
  };

  if (nextTotalGames >= 1) grant('first-star');
  if (nextStars >= 10) grant('counter-pro');
  if (gameId === 'shapes') grant('shape-finder');
  if (tracedNumbers.length >= 3) grant('writer-star');
  if (Object.keys(completedCountByGame).length >= 5) grant('math-hero');
  if (gameId === 'math-quiz') grant('quiz-champ');
  if (nextCoins >= 100) grant('super-collector');

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId,
    score,
    total,
    starsEarned,
    coinsEarned,
    level,
    timestamp: new Date().toISOString(),
  };

  return {
    next: {
      ...prev,
      stars: nextStars,
      coins: nextCoins,
      totalGamesPlayed: nextTotalGames,
      totalCorrectAnswers: prev.totalCorrectAnswers + score,
      totalQuestionsAnswered: prev.totalQuestionsAnswered + total,
      bestStarsByGame,
      completedCountByGame,
      tracedNumbers,
      unlockedBadges: Array.from(unlockedSet),
      history: [entry, ...prev.history].slice(0, 40),
      dailyChallenge: daily,
    },
    newBadges,
    coinsEarned,
  };
}

export function clearStoredProgress(): PlayerProgress {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  return fresh;
}
