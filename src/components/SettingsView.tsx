import { useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  Music,
  Mic,
  Sparkles,
  Globe2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { LEVEL_INFO } from '../data/assets';
import { t } from '../data/i18n';
import type { Language, LearningLevel, SoundSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface SettingsViewProps {
  settings: SoundSettings;
  onUpdate: (next: SoundSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export function SettingsView({ settings, onUpdate, onResetProgress, onBack }: SettingsViewProps) {
  const lang = settings.language;
  const isUr = lang === 'ur';

  // Simple parent-only gate so toddlers don't accidentally reset progress or change sound
  const [gateA] = useState(() => Math.floor(Math.random() * 5) + 3);
  const [gateB] = useState(() => Math.floor(Math.random() * 4) + 2);
  const [gateInput, setGateInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [gateErr, setGateErr] = useState(false);

  const [resetStep, setResetStep] = useState<'idle' | 'confirm' | 'done'>('idle');
  const urduVoiceFound = soundEngine.isUrduVoiceAvailable();

  const toggle = (key: 'masterEnabled' | 'voiceEnabled' | 'musicEnabled' | 'sfxEnabled') => {
    soundEngine.playTap();
    onUpdate({ ...settings, [key]: !settings[key] });
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(gateInput.trim()) === gateA + gateB) {
      soundEngine.playCorrect();
      setUnlocked(true);
      setGateErr(false);
    } else {
      soundEngine.playTryAgain();
      setGateErr(true);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 pb-14 pt-4">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="toy-btn inline-flex h-11 items-center gap-1.5 rounded-2xl bg-white px-4 font-display text-base font-bold text-slate-700 cursor-pointer"
          style={{ boxShadow: '0 4px 0 #CBD5E1' }}
        >
          <ArrowLeft className="h-5 w-5" />
          {t(lang, 'backHome')}
        </button>
        <h1 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {t(lang, 'parentSettings')}
        </h1>
      </div>

      {!unlocked ? (
        <div className="rounded-[2rem] bg-white p-8 text-center toy-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <ShieldCheck className="h-9 w-9" />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-800">{t(lang, 'parentGateTitle')}</h2>
          <p className="mt-2 text-base font-semibold text-slate-500">
            {t(lang, 'parentGatePrompt')}{' '}
            <span className="font-display text-xl font-bold text-violet-700">
              {gateA} + {gateB}
            </span>
            ?
          </p>
          <form onSubmit={handleUnlock} className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <input
              type="number"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateErr(false);
              }}
              placeholder="Answer"
              className="h-12 w-32 rounded-2xl border-2 border-slate-200 px-4 text-center font-display text-xl font-bold text-slate-800 focus:border-violet-400 focus:outline-none"
            />
            <button
              type="submit"
              className="toy-btn rounded-2xl bg-violet-500 px-7 py-3 font-display text-base font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 4px 0 #6D28D9' }}
            >
              Unlock
            </button>
          </form>
          {gateErr && (
            <p className="mt-3 text-sm font-bold text-rose-500">Please enter the correct sum.</p>
          )}
          <button
            type="button"
            onClick={() => setUnlocked(true)}
            className="mt-5 text-xs font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer"
          >
            Quick sound controls
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Sound Controls */}
          <section className="rounded-[2rem] bg-white p-5 sm:p-6 toy-card space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-800">Sound &amp; Voice</h2>

            {(
              [
                { key: 'masterEnabled' as const, label: t(lang, 'masterSound'), icon: Volume2, color: 'bg-emerald-500' },
                { key: 'voiceEnabled' as const, label: t(lang, 'voiceGuide'), icon: Mic, color: 'bg-sky-500' },
                { key: 'musicEnabled' as const, label: t(lang, 'bgMusic'), icon: Music, color: 'bg-amber-500' },
                { key: 'sfxEnabled' as const, label: t(lang, 'soundFx'), icon: Sparkles, color: 'bg-rose-500' },
              ]
            ).map((row) => {
              const Icon = row.icon;
              const on = settings[row.key];
              return (
                <div key={row.key} className="flex items-center justify-between gap-4 py-1">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${row.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-bold text-slate-700">{row.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(row.key)}
                    className={`relative h-8 w-14 rounded-full transition-colors cursor-pointer ${
                      on ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                    aria-pressed={on}
                  >
                    <span
                      className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                        on ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            {/* Volumes */}
            <div className="pt-3 border-t border-slate-100 space-y-4">
              <div>
                <div className="flex justify-between text-sm font-bold text-slate-600 mb-1.5">
                  <span>{t(lang, 'musicVol')}</span>
                  <span className="tabular-nums">{Math.round(settings.musicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.musicVolume}
                  onChange={(e) => onUpdate({ ...settings, musicVolume: Number(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold text-slate-600 mb-1.5">
                  <span>{t(lang, 'voiceVol')}</span>
                  <span className="tabular-nums">{Math.round(settings.voiceVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={settings.voiceVolume}
                  onChange={(e) => onUpdate({ ...settings, voiceVolume: Number(e.target.value) })}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* Language Selection */}
          <section className="rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
            <div className="flex items-center gap-2 mb-3">
              <Globe2 className="h-5 w-5 text-sky-500" />
              <h2 className="font-display text-xl font-bold text-slate-800">{t(lang, 'language')}</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['en', 'ur'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onUpdate({ ...settings, language: l });
                  }}
                  className={`toy-btn rounded-2xl py-3.5 font-display text-lg font-bold cursor-pointer ${
                    settings.language === l ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                  style={settings.language === l ? { boxShadow: '0 4px 0 #0369A1' } : { boxShadow: '0 3px 0 #CBD5E1' }}
                >
                  {l === 'en' ? 'English' : 'اردو (Urdu)'}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs font-semibold text-slate-500">
              {urduVoiceFound
                ? 'Urdu speech voice is installed on this device.'
                : 'Note: If Urdu speech is not installed on your browser/device, Urdu text instructions are displayed with English spoken fallback.'}
            </p>
          </section>

          {/* Age-based Level Selection */}
          <section className="rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
            <h2 className="font-display text-xl font-bold text-slate-800 mb-3">{t(lang, 'pickLevel')}</h2>
            <div className="space-y-2.5">
              {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => {
                const info = LEVEL_INFO[lvl];
                const active = settings.level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onUpdate({ ...settings, level: lvl });
                    }}
                    className={`w-full rounded-2xl p-4 text-left border-2 transition-colors cursor-pointer ${
                      active ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between font-display text-lg font-bold text-slate-800">
                      <span>{info.labelEn} · {info.ageEn}</span>
                      <span className="text-sm" style={{ color: info.color }}>{info.rangeEn}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">{info.descEn}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reset Progress */}
          <section className="rounded-[2rem] bg-rose-50/70 p-5 sm:p-6 toy-card flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-rose-900">{t(lang, 'resetProgress')}</h2>
              <p className="text-xs font-semibold text-rose-700/80">Clears locally saved stars, coins, badges, and history.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (resetStep === 'idle') {
                  setResetStep('confirm');
                } else if (resetStep === 'confirm') {
                  onResetProgress();
                  setResetStep('done');
                  window.setTimeout(() => setResetStep('idle'), 2000);
                }
              }}
              className="toy-btn inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 font-display text-sm font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 4px 0 #BE123C' }}
            >
              <Trash2 className="h-4 w-4" />
              {resetStep === 'idle'
                ? t(lang, 'resetProgress')
                : resetStep === 'confirm'
                  ? t(lang, 'resetConfirm')
                  : t(lang, 'resetDone')}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
