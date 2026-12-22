export type Language = 'en' | 'ur';

export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

export type GameId =
  | 'counting'
  | 'numbers'
  | 'addition'
  | 'subtraction'
  | 'shapes'
  | 'big-small'
  | 'missing-numbers'
  | 'number-puzzle'
  | 'count-match'
  | 'more-less'
  | 'number-tracing'
  | 'math-quiz';

export type ActiveRoute = 'home' | 'rewards' | 'settings' | GameId;

export type ShapeId =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'star'
  | 'heart'
  | 'oval'
  | 'diamond';

export interface SoundSettings {
  masterEnabled: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0 to 1
  voiceVolume: number; // 0 to 1
  language: Language;
  level: LearningLevel;
}

export interface LearningHistoryEntry {
  id: string;
  gameId: GameId;
  score: number;
  total: number;
  starsEarned: number;
  coinsEarned: number;
  level: LearningLevel;
  timestamp: string;
}

export interface DailyChallengeState {
  dateKey: string;
  targetGames: number;
  completedGames: GameId[];
  claimed: boolean;
}

export interface PlayerProgress {
  stars: number;
  coins: number;
  totalGamesPlayed: number;
  totalCorrectAnswers: number;
  totalQuestionsAnswered: number;
  bestStarsByGame: Partial<Record<GameId, number>>;
  completedCountByGame: Partial<Record<GameId, number>>;
  tracedNumbers: number[];
  unlockedBadges: string[];
  history: LearningHistoryEntry[];
  dailyChallenge: DailyChallengeState;
}

export interface GameMeta {
  id: GameId;
  titleEn: string;
  titleUr: string;
  subtitleEn: string;
  subtitleUr: string;
  color: string;
  shadowColor: string;
  softBg: string;
  textColor: string;
  recommendedLevel: LearningLevel;
  minUnlockStars: number;
  iconKey: string;
}
