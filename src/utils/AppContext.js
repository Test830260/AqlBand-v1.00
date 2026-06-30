import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getUser, saveUser, getSettings, saveSettings, getStats, saveStats,
  getGameXP, saveGameXP, levelFromXP, calcXP, calcCoins,
  calcTotalXPFromGames, addHistory, updateScore
} from './storage';
import { TRANSLATIONS } from './i18n';
import { setSoundEnabled, setVibrationEnabled } from './sound';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser]         = useState(null);
  const [settings, setSettings] = useState(null);
  const [stats, setStats]       = useState(null);
  const [gameXP, setGameXP]     = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    (async () => {
      const [u, s, st, gxp] = await Promise.all([
        getUser(), getSettings(), getStats(), getGameXP()
      ]);
      setUser(u);
      setSettings(s);
      setStats(st);
      setGameXP(gxp);
      setSoundEnabled(s?.sound !== false);
      setVibrationEnabled(s?.vibration !== false);
      setLoading(false);
    })();
  }, []);

  const t = (key) => {
    const lang = settings?.language || 'uz';
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.uz[key] || key;
  };

  const updateUser = async (partial) => {
    const updated = { ...user, ...partial };
    setUser(updated);
    await saveUser(updated);
  };

  const updateSettings = async (partial) => {
    const updated = { ...settings, ...partial };
    setSettings(updated);
    await saveSettings(updated);
    if ('sound' in partial) setSoundEnabled(partial.sound);
    if ('vibration' in partial) setVibrationEnabled(partial.vibration);
  };

  const finishGame = async ({ gameId, gameName, won, score, time, mistakes, difficulty }) => {
    const xpGained    = calcXP({ won, time, mistakes, difficulty });
    const coinsGained = calcCoins({ won, difficulty });

    const newGameXP = { ...gameXP, [gameId]: (gameXP[gameId] || 0) + xpGained };
    setGameXP(newGameXP);
    await saveGameXP(newGameXP);

    const totalXP = calcTotalXPFromGames(newGameXP);
    const { level, currentXP, xpToNext } = levelFromXP(totalXP);
    const leveledUp = level > (user.level || 1);

    const updatedUser = {
      ...user,
      xp: totalXP,
      level,
      xpToNext,
      coins: (user.coins || 0) + coinsGained,
    };
    setUser(updatedUser);
    await saveUser(updatedUser);

    const newStats = {
      ...stats,
      gamesPlayed:   (stats.gamesPlayed || 0) + 1,
      gamesWon:      (stats.gamesWon || 0) + (won ? 1 : 0),
      totalScore:    (stats.totalScore || 0) + score,
      totalTime:     (stats.totalTime || 0) + time,
      currentStreak: won ? (stats.currentStreak || 0) + 1 : 0,
      bestStreak:    won
        ? Math.max(stats.bestStreak || 0, (stats.currentStreak || 0) + 1)
        : (stats.bestStreak || 0),
    };
    setStats(newStats);
    await saveStats(newStats);

    await addHistory({ gameId, gameName, won, score, time, mistakes, difficulty, xpGained, coinsGained });
    await updateScore(gameId + '_' + difficulty, score);

    return { xpGained, coinsGained, leveledUp, newLevel: level };
  };

  const spendCoins = async (amount) => {
    if ((user.coins || 0) < amount) return false;
    const updated = { ...user, coins: user.coins - amount };
    setUser(updated);
    await saveUser(updated);
    return true;
  };

  return (
    <AppContext.Provider value={{
      user, settings, stats, gameXP, loading,
      t, updateUser, updateSettings, finishGame, spendCoins
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
