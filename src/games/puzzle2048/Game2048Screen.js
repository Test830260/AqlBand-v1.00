import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, PanResponder, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { newBoard, move, isGameOver, hasWon, TILE_COLORS } from './logic2048';

const { width: SW } = Dimensions.get('window');
const GRID = Math.min(SW - 24, 360);
const TILE = (GRID - 10) / 4;

export default function Game2048Screen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { t } = useApp();
  const [board, setBoard] = useState(() => newBoard());
  const [score, setScore] = useState(0);
  const [time, setTime]   = useState(0);
  const [over, setOver]   = useState(false);
  const [won, setWon]     = useState(false);

  useEffect(() => {
    if (over || won) return;
    const id = setInterval(() => setTime(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [over, won]);

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (_, g) => {
      const { dx, dy } = g;
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      let dir;
      if (Math.abs(dx) > Math.abs(dy)) dir = dx > 0 ? 'right' : 'left';
      else dir = dy > 0 ? 'down' : 'up';
      handleMove(dir);
    },
  })).current;

  const handleMove = (dir) => {
    setBoard(prev => {
      const { board: next, score: gained, moved } = move(prev, dir);
      if (!moved) return prev;
      setScore(s => s + gained);
      if (hasWon(next) && !won) {
        setWon(true);
        navigation.replace('Result', { won: true, score: score + gained, time, mistakes: 0, difficulty, gameId: 'game2048', gameName: '2048', screenName: 'Game2048' });
      } else if (isGameOver(next)) {
        setOver(true);
        navigation.replace('Result', { won: false, score: score + gained, time, mistakes: 0, difficulty, gameId: 'game2048', gameName: '2048', screenName: 'Game2048' });
      }
      return next;
    });
  };

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  return (
    <View style={s.container}>
      <LinearGradient colors={['#12101e','#0a0a0f']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={s.headerBtn}>✕</Text></TouchableOpacity>
        <View style={s.scoreWrap}>
          <Text style={s.scoreLabel}>BALL</Text>
          <Text style={s.scoreVal}>{score}</Text>
        </View>
        <Text style={s.timer}>{formatTime(time)}</Text>
      </LinearGradient>

      <Text style={s.hint}>Katak birlashtirish uchun suring →</Text>

      <View style={s.gridWrap} {...panResponder.panHandlers}>
        <View style={[s.grid, { width: GRID, height: GRID }]}>
          {board.map((row, r) => (
            <View key={r} style={s.row}>
              {row.map((val, c) => {
                const colors = TILE_COLORS[val] || TILE_COLORS[0];
                return (
                  <View key={c} style={[s.tile, { width: TILE, height: TILE, backgroundColor: colors.bg }]}>
                    {val !== 0 && <Text style={[s.tileText, { color: colors.text, fontSize: val >= 1000 ? 16 : val >= 100 ? 20 : 26 }]}>{val}</Text>}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Direction buttons fallback */}
      <View style={s.dpad}>
        <TouchableOpacity style={s.dBtn} onPress={() => handleMove('up')}><Text style={s.dBtnText}>↑</Text></TouchableOpacity>
        <View style={s.dRow}>
          <TouchableOpacity style={s.dBtn} onPress={() => handleMove('left')}><Text style={s.dBtnText}>←</Text></TouchableOpacity>
          <TouchableOpacity style={s.dBtn} onPress={() => handleMove('down')}><Text style={s.dBtnText}>↓</Text></TouchableOpacity>
          <TouchableOpacity style={s.dBtn} onPress={() => handleMove('right')}><Text style={s.dBtnText}>→</Text></TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center' },
  header:    { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12 },
  headerBtn: { fontSize: 20, color: COLORS.textSecondary },
  scoreWrap: { alignItems: 'center' },
  scoreLabel:{ fontSize: FONTS.xs, color: COLORS.textMuted },
  scoreVal:  { fontSize: FONTS.xl, fontWeight: '700', color: COLORS.accent },
  timer:     { fontSize: FONTS.md, color: COLORS.textSecondary },
  hint:      { fontSize: FONTS.xs, color: COLORS.textMuted, marginTop: 8, marginBottom: 12 },
  gridWrap:  { },
  grid:      { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: 5, gap: 2 },
  row:       { flexDirection: 'row', gap: 2 },
  tile:      { borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', margin: 1 },
  tileText:  { fontWeight: '800' },
  dpad:      { marginTop: 20, alignItems: 'center', gap: 6 },
  dRow:      { flexDirection: 'row', gap: 6 },
  dBtn:      { width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  dBtnText:  { fontSize: 22, color: COLORS.textPrimary },
});
