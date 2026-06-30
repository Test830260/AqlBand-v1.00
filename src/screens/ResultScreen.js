import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { Button, XPBar } from '../components/UI';
import { levelFromXP } from '../utils/storage';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

function nextDifficulty(current) {
  const idx = DIFFICULTY_ORDER.indexOf(current);
  return DIFFICULTY_ORDER[Math.min(idx + 1, DIFFICULTY_ORDER.length - 1)];
}

export default function ResultScreen({ route, navigation }) {
  const { won, score, time, mistakes, difficulty, gameId, gameName, screenName } = route.params;
  const { finishGame, user, t } = useApp();
  const [result, setResult] = useState(null);

  useEffect(() => {
    (async () => {
      const r = await finishGame({ gameId, gameName, won, score, time, mistakes, difficulty });
      setResult(r);

    })();
  }, []);

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const { level, currentXP, xpToNext } = levelFromXP(user?.xp || 0);
  const next = nextDifficulty(difficulty);
  const isHardest = difficulty === 'hard';

  return (
    <LinearGradient colors={['#0a0a0f','#12101e','#0a0a0f']} style={s.bg}>
      <View style={s.card}>
        <Text style={s.emoji}>{won ? '🏆' : '💪'}</Text>
        <Text style={s.title}>{won ? t('congratulations') : t('gameOver')}</Text>
        <Text style={s.sub}>{won ? t('youWon') : gameName}</Text>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.statBox}>
            <Text style={s.statVal}>{score}</Text>
            <Text style={s.statLbl}>{t('score')}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.statBox}>
            <Text style={s.statVal}>{formatTime(time)}</Text>
            <Text style={s.statLbl}>{t('time')}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.statBox}>
            <Text style={[s.statVal, mistakes > 0 && { color: COLORS.error }]}>{mistakes}</Text>
            <Text style={s.statLbl}>{t('mistakes')}</Text>
          </View>
        </View>

        {/* XP & Coins */}
        {result && (
          <View style={s.rewardBox}>
            <View style={s.rewardRow}>
              <Text style={s.rewardIcon}>⚡</Text>
              <Text style={s.rewardText}>+{result.xpGained} XP</Text>
              {result.leveledUp && <Text style={s.levelUp}>⬆️ LV {result.newLevel}!</Text>}
            </View>
            <View style={s.rewardRow}>
              <Text style={s.rewardIcon}>🪙</Text>
              <Text style={s.rewardText}>+{result.coinsGained} {t('coins')}</Text>
            </View>
            <View style={s.xpWrap}>
              <XPBar currentXP={currentXP} xpToNext={xpToNext} level={level} />
            </View>
          </View>
        )}

        {/* Buttons */}
        {won && !isHardest && (
          <TouchableOpacity style={s.nextBtn}
            onPress={() => navigation.replace(screenName, { difficulty: next })}>
            <LinearGradient colors={['#10b981','#059669']} style={s.nextGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={s.nextText}>
                ⬆️ Keyingi daraja ({next === 'medium' ? "O'rta" : 'Qiyin'})
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <Button
          label={t('newGame')}
          gradient
          onPress={() => navigation.replace(screenName, { difficulty })}
          style={s.btn}
        />
        <Button
          label={t('backToMenu')}
          onPress={() => navigation.navigate('MainTabs')}
          style={{ marginTop: 10 }}
        />
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  bg:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card:     { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: COLORS.accentBorder, padding: 28, width: '100%', maxWidth: 400, alignItems: 'center' },
  emoji:    { fontSize: 60, marginBottom: 8 },
  title:    { fontSize: FONTS.xxl, fontWeight: '900', color: COLORS.accent, marginBottom: 4 },
  sub:      { fontSize: FONTS.md, color: COLORS.textSecondary, marginBottom: 24 },
  statsRow: { flexDirection: 'row', width: '100%', backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.lg, padding: 16, marginBottom: 16 },
  statBox:  { flex: 1, alignItems: 'center' },
  statVal:  { fontSize: FONTS.xl, fontWeight: '700', color: COLORS.textPrimary },
  statLbl:  { fontSize: FONTS.xs, color: COLORS.textMuted, marginTop: 4 },
  divider:  { width: 1, backgroundColor: COLORS.border },
  rewardBox:{ width: '100%', backgroundColor: COLORS.accentSoft, borderRadius: RADIUS.lg, padding: 14, marginBottom: 16, gap: 8 },
  rewardRow:{ flexDirection: 'row', alignItems: 'center', gap: 8 },
  rewardIcon:{ fontSize: 18 },
  rewardText:{ fontSize: FONTS.md, fontWeight: '700', color: COLORS.textPrimary },
  levelUp:  { fontSize: FONTS.sm, color: COLORS.warning, fontWeight: '700', marginLeft: 4 },
  xpWrap:   { marginTop: 4 },
  nextBtn:  { width: '100%', borderRadius: RADIUS.md, overflow: 'hidden', marginBottom: 10 },
  nextGrad: { paddingVertical: 14, alignItems: 'center' },
  nextText: { color: '#fff', fontSize: FONTS.md, fontWeight: '700' },
  btn:      { width: '100%' },
});
