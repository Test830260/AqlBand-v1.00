import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { BannerAd, XPBar, StatBox, Card } from '../components/UI';
import { getHistory, levelFromXP, getRankTitle } from '../utils/storage';
import { useFocusEffect } from '@react-navigation/native';

const GAME_LIST = [
  { id:'sudoku',   name:'Sudoku',      icon:'🔢', color:'#5a4fcf', screen:'Sudoku' },
  { id:'word',     name:"So'z topish", icon:'🔤', color:'#0ea5e9', screen:'Word' },
  { id:'memory',   name:'Xotira',      icon:'🃏', color:'#10b981', screen:'Memory' },
  { id:'game2048', name:'2048',        icon:'🟪', color:'#f59e0b', screen:'Game2048' },
  { id:'tictactoe',name:'X va O',      icon:'⭕', color:'#ef4444', screen:'TicTacToe' },
  { id:'puzzle15', name:'15-Puzzle',   icon:'🔀', color:'#8b5cf6', screen:'Puzzle15' },
];

export default function HomeScreen({ navigation }) {
  const { user, stats, t } = useApp();
  const [history, setHistory] = useState([]);

  useFocusEffect(useCallback(() => {
    (async () => {
      const h = await getHistory();
      // Har o'yindan faqat oxirgisini ko'rsatish
      const seen = new Set();
      const unique = [];
      for (const item of h) {
        if (!seen.has(item.gameId)) {
          seen.add(item.gameId);
          unique.push(item);
        }
      }
      setHistory(unique.slice(0, 5));
    })();
  }, []));

  if (!user) return null;

  const { level, currentXP, xpToNext } = levelFromXP(user.xp || 0);
  const rank = getRankTitle(level, 'uz');
  const winRate = stats?.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;

  const recommended = GAME_LIST.filter(g => {
    const played = history.map(h => h.gameId);
    return !played.includes(g.id);
  }).slice(0, 2);

  const openGame = (gameId, screen) => {
    navigation.navigate('Difficulty', {
      gameIcon: GAME_LIST.find(g => g.id === gameId)?.icon || '🎮',
      gameName: GAME_LIST.find(g => g.id === gameId)?.name || screen,
      screenName: screen,
    });
  };

  return (
    <View style={s.container}>
      <BannerAd />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Hero */}
        <LinearGradient colors={['#1a1730','#0a0a0f']} style={s.hero}>
          <View style={s.heroTop}>
            <View>
              <Text style={s.greeting}>{t('hello')}, <Text style={s.nick}>{user.avatar} {user.nickname}</Text></Text>
              <Text style={s.rankLabel}>{rank}</Text>
            </View>
            <View style={s.coinBadge}>
              <Text style={s.coinText}>🪙 {user.coins || 0}</Text>
            </View>
          </View>
          <XPBar currentXP={currentXP} xpToNext={xpToNext} level={level} />
        </LinearGradient>

        {/* Stats */}
        <Text style={s.sectionTitle}>{t('statistics')}</Text>
        <Card style={s.statsCard}>
          <View style={s.statsRow}>
            <StatBox icon="🎮" value={stats?.gamesPlayed || 0} label={t('gamesPlayed')} />
            <StatBox icon="⭐" value={stats?.totalScore || 0} label={t('totalScore')} />
            <StatBox icon="🔥" value={stats?.bestStreak || 0} label={t('bestStreak')} />
            <StatBox icon="🏆" value={`${winRate}%`} label={t('winRate')} />
          </View>
        </Card>

        {/* Recommended */}
        <Text style={s.sectionTitle}>{t('recommended')}</Text>
        <View style={s.quickRow}>
          {(recommended.length ? recommended : GAME_LIST.slice(0,2)).map(g => (
            <TouchableOpacity key={g.id} style={s.quickCard}
              onPress={() => openGame(g.id, g.screen)} activeOpacity={0.85}>
              <LinearGradient colors={[g.color + '33', g.color + '11']} style={s.quickGrad}>
                <Text style={s.quickIcon}>{g.icon}</Text>
                <Text style={s.quickName}>{g.name}</Text>
                <Text style={s.quickPlay}>{t('playNow')} →</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent */}
        <Text style={s.sectionTitle}>{t('recentGames')}</Text>
        {history.length === 0 ? (
          <Card><Text style={s.empty}>{t('noRecentGames')}</Text></Card>
        ) : (
          history.map((h, i) => {
            const game = GAME_LIST.find(g => g.id === h.gameId);
            return (
              <TouchableOpacity key={i} onPress={() => openGame(h.gameId, game?.screen || h.gameId)} activeOpacity={0.8}>
                <Card style={s.histCard}>
                  <View style={s.histRow}>
                    <Text style={s.histIcon}>{game?.icon || '🎮'}</Text>
                    <View style={s.histInfo}>
                      <Text style={s.histName}>{game?.name || h.gameId}</Text>
                      <Text style={s.histDetail}>{h.difficulty} • {h.score} ball</Text>
                    </View>
                    <View style={s.histRight}>
                      <Text style={[s.histResult, h.won ? s.won : s.lost]}>
                        {h.won ? "✓ G'alaba" : '✗ Yutqazdi'}
                      </Text>
                      <Text style={s.histCoins}>+{h.coinsGained}🪙</Text>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex:1, backgroundColor:COLORS.bg },
  scroll:       { paddingBottom:16 },
  hero:         { padding:20, paddingTop:12, marginBottom:4 },
  heroTop:      { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 },
  greeting:     { fontSize:FONTS.md, color:COLORS.textSecondary },
  nick:         { fontSize:FONTS.lg, color:COLORS.textPrimary, fontWeight:'700' },
  rankLabel:    { fontSize:FONTS.xs, color:COLORS.accent, fontWeight:'600', marginTop:3 },
  coinBadge:    { backgroundColor:COLORS.bgCard, paddingHorizontal:14, paddingVertical:7, borderRadius:20, borderWidth:1, borderColor:COLORS.border },
  coinText:     { fontSize:FONTS.md, fontWeight:'700', color:COLORS.coin },
  sectionTitle: { fontSize:FONTS.xs, color:COLORS.textSecondary, fontWeight:'700', letterSpacing:0.8, textTransform:'uppercase', marginTop:16, marginBottom:8, paddingHorizontal:16 },
  statsCard:    { marginHorizontal:16 },
  statsRow:     { flexDirection:'row' },
  quickRow:     { flexDirection:'row', gap:10, paddingHorizontal:16 },
  quickCard:    { flex:1, borderRadius:RADIUS.lg, overflow:'hidden', borderWidth:1, borderColor:COLORS.border },
  quickGrad:    { padding:16, alignItems:'center', gap:6 },
  quickIcon:    { fontSize:30 },
  quickName:    { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  quickPlay:    { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'600' },
  histCard:     { marginHorizontal:16, marginBottom:8, padding:12 },
  histRow:      { flexDirection:'row', alignItems:'center', gap:12 },
  histIcon:     { fontSize:26 },
  histInfo:     { flex:1 },
  histName:     { fontSize:FONTS.md, fontWeight:'600', color:COLORS.textPrimary },
  histDetail:   { fontSize:FONTS.sm, color:COLORS.textSecondary, marginTop:2 },
  histRight:    { alignItems:'flex-end' },
  histResult:   { fontSize:FONTS.sm, fontWeight:'700' },
  histCoins:    { fontSize:FONTS.xs, color:COLORS.coin, marginTop:2 },
  won:          { color:COLORS.success },
  lost:         { color:COLORS.error },
  empty:        { color:COLORS.textMuted, textAlign:'center', padding:8 },
});
