import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { newMemoryGame, calcMemoryScore } from './memoryLogic';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');
const PAIR_COLORS = ['#7c6af7','#0ea5e9','#10b981','#f59e0b','#f87171','#a855f7','#06b6d4','#84cc16','#fb923c','#e879f9','#34d399','#fbbf24','#60a5fa','#f472b6','#4ade80','#fb7185'];

function getColorMap(cards) {
  const emojiList = [];
  const colorMap = {};
  cards.forEach(c => { if (!emojiList.includes(c.emoji)) emojiList.push(c.emoji); });
  emojiList.forEach((e, i) => { colorMap[e] = PAIR_COLORS[i % PAIR_COLORS.length]; });
  return colorMap;
}

function getCost(count) { return 15 * Math.pow(2, count); }

export default function MemoryScreen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { t, spendCoins, user } = useApp();
  const [game, setGame]       = useState(() => ({ ...newMemoryGame(difficulty), revealUsed: 0, mistakes: 0 }));
  const [locked, setLocked]   = useState(false);
  const [flipped, setFlipped] = useState([]);
  const flipTimer = useRef(null);
  const colorMap  = useRef(getColorMap(game.cards)).current;

  useEffect(() => {
    if (game.finished) return;
    const id = setInterval(() => setGame(g => ({ ...g, time: g.time + 1 })), 1000);
    return () => clearInterval(id);
  }, [game.finished]);

  useEffect(() => {
    if (game.finished) {
      playSound('win');
      const score = calcMemoryScore(game.moves, game.time, difficulty, game.total);
      setTimeout(() => navigation.replace('Result', {
        won:true, score, time:game.time,
        mistakes: game.mistakes,
        difficulty, gameId:'memory', gameName:t('memoryGame'), screenName:'Memory'
      }), 700);
    }
  }, [game.finished]);

  const handlePress = (id) => {
    if (locked) return;
    const card = game.cards.find(c => c.id === id);
    if (!card || card.flipped || card.matched) return;
    playSound('tap');

    const newFlipped = [...flipped, id];
    const newCards = game.cards.map(c => c.id === id ? { ...c, flipped:true } : c);

    if (newFlipped.length === 2) {
      const [a, b] = newFlipped.map(fid => newCards.find(c => c.id === fid));
      if (a.emoji === b.emoji) {
        const matched = newCards.map(c => c.id===a.id||c.id===b.id ? {...c, matched:true} : c);
        const newMatched = game.matched + 1;
        const finished = newMatched === game.total;
        playSound('correct');
        setGame(g => ({ ...g, cards:matched, matched:newMatched, moves:g.moves+1, finished }));
        setFlipped([]);
      } else {
        playSound('error');
        setGame(g => ({ ...g, cards:newCards, moves:g.moves+1, mistakes:g.mistakes+1 }));
        setFlipped(newFlipped);
        setLocked(true);
        flipTimer.current = setTimeout(() => {
          setGame(g => ({ ...g, cards:g.cards.map(c => newFlipped.includes(c.id)&&!c.matched ? {...c,flipped:false} : c) }));
          setFlipped([]); setLocked(false);
        }, 900);
      }
    } else {
      setGame(g => ({ ...g, cards:newCards }));
      setFlipped(newFlipped);
    }
  };

  const revealPair = async () => {
    const cost = getCost(game.revealUsed);
    Alert.alert('💡 Juft ochish', `${cost} coin sarflanadi`, [
      { text:'Bekor', style:'cancel' },
      { text:`${cost} 🪙`, onPress: async () => {
        const ok = await spendCoins(cost);
        if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
        playSound('hint');
        // Topilmagan birinchi juftni topib ko'rsatamiz
        setGame(g => {
          const unmatched = g.cards.filter(c => !c.matched);
          if (unmatched.length < 2) return g;
          const firstEmoji = unmatched[0].emoji;
          const pair = unmatched.filter(c => c.emoji === firstEmoji);
          const cards = g.cards.map(c => pair.find(p => p.id===c.id) ? {...c, matched:true} : c);
          const newMatched = g.matched + 1;
          const finished = newMatched === g.total;
          return { ...g, cards, matched:newMatched, revealUsed:g.revealUsed+1, finished };
        });
      }},
    ]);
  };

  useEffect(() => () => { if (flipTimer.current) clearTimeout(flipTimer.current); }, []);

  const cols = 4;
  const cardSize = (Math.min(SW - 32, 380) - (cols-1)*10) / cols;
  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';

  return (
    <View style={s.container}>
      <GameHeader
        title={t('memoryGame')}
        badge={diffLabel}
        timer={formatTime(game.time)}
        xp={user?.xp||0}
        onBack={() => navigation.goBack()}
      />

      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.statChip}>
          <Text style={s.statNum}>{game.matched}/{game.total}</Text>
          <Text style={s.statLbl}>Topildi</Text>
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{game.moves}</Text>
          <Text style={s.statLbl}>Harakat</Text>
        </View>
        <View style={s.statChip}>
          <Text style={[s.statNum, game.mistakes>0 && {color:COLORS.error}]}>{game.mistakes}</Text>
          <Text style={s.statLbl}>Xato</Text>
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{user?.coins||0}</Text>
          <Text style={s.statLbl}>🪙</Text>
        </View>
      </View>

      {/* Cards grid */}
      <View style={s.grid}>
        {game.cards.map(card => {
          const pairColor = colorMap[card.emoji] || COLORS.accent;
          const isRevealed = card.flipped || card.matched;
          return (
            <TouchableOpacity key={card.id} onPress={() => handlePress(card.id)}
              activeOpacity={0.8}
              style={[s.card, { width:cardSize, height:cardSize },
                isRevealed
                  ? { backgroundColor:pairColor+'22', borderColor:pairColor, borderWidth:2.5 }
                  : { backgroundColor:'#1a1a2e', borderColor:'rgba(124,106,247,0.3)', borderWidth:1.5 },
                card.matched && { borderWidth:3, borderColor:pairColor },
              ]}>
              {isRevealed ? (
                <Text style={s.cardEmoji}>{card.emoji}</Text>
              ) : (
                <View style={s.cardBack}>
                  <Text style={s.cardBackSymbol}>?</Text>
                  <View style={s.dotsRow}>
                    {[0,1,2].map(i => <View key={i} style={s.dot} />)}
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Action */}
      <TouchableOpacity style={s.revealBtn} onPress={revealPair}>
        <Text style={s.revealIcon}>💡</Text>
        <Text style={s.revealText}>Juft ochish</Text>
        <View style={s.revealCost}>
          <Text style={s.revealCostText}>{getCost(game.revealUsed)} 🪙</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  statsRow:       { flexDirection:'row', justifyContent:'space-around', width:'100%', paddingHorizontal:16, paddingVertical:8, backgroundColor:COLORS.bgCard, borderBottomWidth:1, borderColor:COLORS.border },
  statChip:       { alignItems:'center' },
  statNum:        { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  statLbl:        { fontSize:9, color:COLORS.textMuted },
  grid:           { flexDirection:'row', flexWrap:'wrap', gap:10, padding:16, justifyContent:'center', marginTop:10 },
  card:           { borderRadius:RADIUS.md, alignItems:'center', justifyContent:'center' },
  cardEmoji:      { fontSize:30 },
  cardBack:       { alignItems:'center', gap:6 },
  cardBackSymbol: { fontSize:26, fontWeight:'900', color:'rgba(124,106,247,0.4)' },
  dotsRow:        { flexDirection:'row', gap:4 },
  dot:            { width:5, height:5, borderRadius:3, backgroundColor:'rgba(124,106,247,0.3)' },
  revealBtn:      { flexDirection:'row', alignItems:'center', gap:10, marginTop:12, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, paddingVertical:12, paddingHorizontal:20, borderWidth:1, borderColor:COLORS.accentBorder },
  revealIcon:     { fontSize:20 },
  revealText:     { fontSize:FONTS.md, fontWeight:'600', color:COLORS.textPrimary, flex:1 },
  revealCost:     { backgroundColor:COLORS.accentSoft, borderRadius:20, paddingHorizontal:10, paddingVertical:4 },
  revealCostText: { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'700' },
});
