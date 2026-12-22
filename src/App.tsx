import { useEffect, useState, useCallback } from 'react';
import type { ActiveRoute, GameId, Language, LearningLevel, PlayerProgress, SoundSettings } from './types/game';
import {
  clearStoredProgress,
  loadProgress,
  loadSettings,
  recordGameCompletion,
  saveProgress,
  saveSettings,
} from './utils/storage';
import { soundEngine } from './utils/audio';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { RewardsView } from './components/RewardsView';
import { SettingsView } from './components/SettingsView';
import { GameQuickNav } from './components/GameQuickNav';
import { CountingGame } from './games/CountingGame';
import { NumberRecognitionGame } from './games/NumberRecognitionGame';
import { AdditionGame } from './games/AdditionGame';
import { SubtractionGame } from './games/SubtractionGame';
import { ShapeMatchingGame } from './games/ShapeMatchingGame';
import { BigSmallGame } from './games/BigSmallGame';
import { MissingNumbersGame } from './games/MissingNumbersGame';
import { NumberPuzzleGame } from './games/NumberPuzzleGame';
import { CountMatchGame } from './games/CountMatchGame';
import { MoreLessGame } from './games/MoreLessGame';
import { NumberTracingGame } from './games/NumberTracingGame';
import { MathQuizGame } from './games/MathQuizGame';

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [settings, setSettings] = useState<SoundSettings>(() => loadSettings());
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());

  useEffect(() => {
    soundEngine.updateSettings(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Stop stray speech when navigating away
  const navigate = useCallback((nextRoute: ActiveRoute) => {
    soundEngine.stopVoice();
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleSound = () => {
    setSettings((prev) => ({ ...prev, masterEnabled: !prev.masterEnabled }));
  };

  const handleChangeLevel = (level: LearningLevel) => {
    setSettings((prev) => ({ ...prev, level }));
  };

  const handleChangeLanguage = (language: Language) => {
    setSettings((prev) => ({ ...prev, language }));
  };

  const handleClaimDaily = () => {
    setProgress((prev) => {
      if (prev.dailyChallenge.claimed) return prev;
      const unlocked = new Set(prev.unlockedBadges);
      unlocked.add('daily-winner');
      return {
        ...prev,
        coins: prev.coins + 25,
        stars: prev.stars + 3,
        unlockedBadges: Array.from(unlocked),
        dailyChallenge: { ...prev.dailyChallenge, claimed: true },
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(clearStoredProgress());
  };

  const makeGameCompleteHandler = (gameId: GameId) => {
    return (result: {
      score: number;
      total: number;
      starsEarned: number;
      tracedNumber?: number;
    }) => {
      const res = recordGameCompletion(progress, {
        gameId,
        score: result.score,
        total: result.total,
        starsEarned: result.starsEarned,
        level: settings.level,
        tracedNumber: result.tracedNumber,
      });
      setProgress(res.next);
      return { coinsEarned: res.coinsEarned, newBadges: res.newBadges };
    };
  };

  const isGameRoute = route !== 'home' && route !== 'rewards' && route !== 'settings';

  const renderGame = (gameId: GameId) => {
    const props = {
      lang: settings.language,
      level: settings.level,
      onBack: () => navigate('home'),
      onComplete: makeGameCompleteHandler(gameId),
    };

    switch (gameId) {
      case 'counting':
        return <CountingGame key="counting" {...props} />;
      case 'numbers':
        return <NumberRecognitionGame key="numbers" {...props} />;
      case 'addition':
        return <AdditionGame key="addition" {...props} />;
      case 'subtraction':
        return <SubtractionGame key="subtraction" {...props} />;
      case 'shapes':
        return <ShapeMatchingGame key="shapes" {...props} />;
      case 'big-small':
        return <BigSmallGame key="big-small" {...props} />;
      case 'missing-numbers':
        return <MissingNumbersGame key="missing-numbers" {...props} />;
      case 'number-puzzle':
        return <NumberPuzzleGame key="number-puzzle" {...props} />;
      case 'count-match':
        return <CountMatchGame key="count-match" {...props} />;
      case 'more-less':
        return <MoreLessGame key="more-less" {...props} />;
      case 'number-tracing':
        return <NumberTracingGame key="number-tracing" {...props} initialTracedNumbers={progress.tracedNumbers} />;
      case 'math-quiz':
        return <MathQuizGame key="math-quiz" {...props} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2] text-slate-800">
      <Header
        route={route}
        lang={settings.language}
        settings={settings}
        progress={progress}
        onNavigate={navigate}
        onToggleSound={handleToggleSound}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeScreen
            settings={settings}
            progress={progress}
            onSelectGame={(id) => navigate(id)}
            onNavigate={navigate}
            onChangeLevel={handleChangeLevel}
            onChangeLanguage={handleChangeLanguage}
            onClaimDaily={handleClaimDaily}
          />
        )}

        {route === 'rewards' && (
          <RewardsView
            lang={settings.language}
            progress={progress}
            onBack={() => navigate('home')}
            onSelectGame={(id) => navigate(id)}
            onClaimDaily={handleClaimDaily}
          />
        )}

        {route === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdate={setSettings}
            onResetProgress={handleResetProgress}
            onBack={() => navigate('home')}
          />
        )}

        {isGameRoute && (
          <>
            <GameQuickNav
              activeGameId={route}
              lang={settings.language}
              onSelect={(id) => navigate(id)}
            />
            {renderGame(route)}
          </>
        )}
      </main>

      <footer className="py-5 text-center text-xs font-semibold text-slate-400">
        Baby Math Adventure · Learn Numbers, Count &amp; Play
      </footer>
    </div>
  );
}
