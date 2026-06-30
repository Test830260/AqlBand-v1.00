import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER:     'aqlband_user',
  SETTINGS: 'aqlband_settings',
  STATS:    'aqlband_stats',
  HISTORY:  'aqlband_history',
  SCORES:   'aqlband_scores',
  GAME_XP:  'aqlband_game_xp',
};

const PREFIXES = ['Aqlli','Tez','Mohir','Jasur','Zukko','Epchil','Dono','Botir','Chaqqon','Dovyurak'];
const SUFFIXES = ['Yulduz','Sherzo','Ninja','Pro','Ustoz','Zafar','Aql','Qoplan','Burgut','Sher'];
export function randomNickname() {
  const p = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const s = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
  const n = Math.floor(Math.random() * 99) + 1;
  return `${p}${s}${n}`;
}

export const AVATARS = [
  // O'g'il bolalar uchun
  '🦁','🐯','🦊','🐺','🦅','🐉','🦈','🦂',
  // Qizlar uchun
  '🦋','🌸','🌺','🦄','🐬','🦚','🌙','⭐',
  // Neytral
  '🧠','🎯','⚡','🔥','🌟','💎','🚀','👑',
  '🎭','🏆','🎪','🌈','🎨','🎸','🔮','🌊',
];

const DEFAULT_USER = {
  nickname: randomNickname(),
  avatar: '🧠',
  level: 1,
  xp: 0,
  xpToNext: 100,
  coins: 150,
  joinDate: new Date().toISOString(),
};

const DEFAULT_SETTINGS = {
  language: 'uz',
  sound: true,
  vibration: true,
  notifications: true,
};

const DEFAULT_STATS = {
  gamesPlayed: 0,
  gamesWon: 0,
  totalScore: 0,
  bestStreak: 0,
  currentStreak: 0,
  totalTime: 0,
};

// Har o'yin uchun alohida XP
const DEFAULT_GAME_XP = {
  sudoku: 0,
  word: 0,
  memory: 0,
  game2048: 0,
};

export async function getUser() {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER);
    if (data) return JSON.parse(data);
    const newUser = { ...DEFAULT_USER };
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(newUser));
    return newUser;
  } catch { return { ...DEFAULT_USER }; }
}

export async function saveUser(user) {
  try { await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user)); } catch {}
}

export async function getSettings() {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : { ...DEFAULT_SETTINGS };
  } catch { return { ...DEFAULT_SETTINGS }; }
}

export async function saveSettings(settings) {
  try { await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings)); } catch {}
}

export async function getStats() {
  try {
    const data = await AsyncStorage.getItem(KEYS.STATS);
    return data ? { ...DEFAULT_STATS, ...JSON.parse(data) } : { ...DEFAULT_STATS };
  } catch { return { ...DEFAULT_STATS }; }
}

export async function saveStats(stats) {
  try { await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(stats)); } catch {}
}

export async function getGameXP() {
  try {
    const data = await AsyncStorage.getItem(KEYS.GAME_XP);
    return data ? { ...DEFAULT_GAME_XP, ...JSON.parse(data) } : { ...DEFAULT_GAME_XP };
  } catch { return { ...DEFAULT_GAME_XP }; }
}

export async function saveGameXP(gameXP) {
  try { await AsyncStorage.setItem(KEYS.GAME_XP, JSON.stringify(gameXP)); } catch {}
}

export async function getHistory() {
  try {
    const data = await AsyncStorage.getItem(KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function addHistory(entry) {
  try {
    const hist = await getHistory();
    hist.unshift({ ...entry, date: new Date().toISOString() });
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(hist.slice(0, 20)));
  } catch {}
}

export async function getScores() {
  try {
    const data = await AsyncStorage.getItem(KEYS.SCORES);
    return data ? JSON.parse(data) : {};
  } catch { return {}; }
}

export async function updateScore(gameId, score) {
  try {
    const scores = await getScores();
    if (!scores[gameId] || score > scores[gameId]) {
      scores[gameId] = score;
      await AsyncStorage.setItem(KEYS.SCORES, JSON.stringify(scores));
    }
  } catch {}
}

// XP hisoblash
export function calcXP(gameResult) {
  const { won, time, mistakes, difficulty } = gameResult;
  if (!won) return 5;
  const base = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 40 : 70;
  const timeBon = Math.max(0, 30 - Math.floor(time / 60)) * 2;
  const mistakePen = mistakes * 5;
  return Math.max(5, base + timeBon - mistakePen);
}

export function calcCoins(gameResult) {
  const { won, difficulty } = gameResult;
  if (!won) return 2;
  return difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 20;
}

// Umumiy XP = barcha o'yinlar XP o'rtachasi
export function calcTotalXPFromGames(gameXP) {
  const values = Object.values(gameXP);
  if (values.length === 0) return 0;
  return Math.floor(values.reduce((a, b) => a + b, 0) / values.length);
}

export function levelFromXP(totalXP) {
  let level = 1;
  let required = 100;
  let accumulated = 0;
  while (accumulated + required <= totalXP) {
    accumulated += required;
    level++;
    required = Math.floor(required * 1.4);
  }
  return { level, currentXP: totalXP - accumulated, xpToNext: required };
}

export function getRankTitle(level, lang = 'uz') {
  const ranks = {
    uz: ['Yangi boshlovchi','Qiziquvchi','Izlovchi','Mohir','Ustoz','Grandmaster','Afsona'],
    ru: ['Новичок','Любопытный','Искатель','Умелый','Мастер','Грандмастер','Легенда'],
    en: ['Beginner','Curious','Seeker','Skilled','Master','Grandmaster','Legend'],
  };
  const r = ranks[lang] || ranks.uz;
  if (level < 5)  return r[0];
  if (level < 10) return r[1];
  if (level < 20) return r[2];
  if (level < 35) return r[3];
  if (level < 55) return r[4];
  if (level < 80) return r[5];
  return r[6];
}
