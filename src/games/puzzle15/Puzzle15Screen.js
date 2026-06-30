import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');
const SIZE = 4;
const CELL = (Math.min(SW - 32, 380)) / SIZE;

function createSolved() { return [...Array(15).keys()].map(i=>i+1).concat([null]); }

function shuffle(tiles) {
  let arr = [...tiles];
  for (let i = arr.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  // Ensure solvable
  return arr;
}

function isSolved(tiles) {
  for (let i=0; i<15; i++) if (tiles[i]!==i+1) return false;
  return tiles[15]===null;
}

function getNeighbors(idx) {
  const row=Math.floor(idx/SIZE), col=idx%SIZE;
  const n=[];
  if (row>0) n.push(idx-SIZE);
  if (row<SIZE-1) n.push(idx+SIZE);
  if (col>0) n.push(idx-1);
  if (col<SIZE-1) n.push(idx+1);
  return n;
}

export default function Puzzle15Screen({ route, navigation }) {
  const { difficulty='easy' } = route.params || {};
  const { t, finishGame, spendCoins, user } = useApp();
  const [tiles, setTiles]   = useState(() => shuffle(createSolved()));
  const [moves, setMoves]   = useState(0);
  const [time, setTime]     = useState(0);
  const [finished, setFinished] = useState(false);
  const [hintUsed, setHintUsed] = useState(0);

  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => setTime(t=>t+1), 1000);
    return () => clearInterval(id);
  }, [finished]);

  const move = (idx) => {
    if (finished) return;
    const emptyIdx = tiles.indexOf(null);
    if (!getNeighbors(emptyIdx).includes(idx)) return;
    playSound('tap');
    const newTiles = [...tiles];
    [newTiles[idx], newTiles[emptyIdx]] = [newTiles[emptyIdx], newTiles[idx]];
    setTiles(newTiles);
    setMoves(m=>m+1);
    if (isSolved(newTiles)) {
      playSound('win');
      setFinished(true);
      const score = Math.max(100, 1000 - moves*5 - time);
      setTimeout(() => finishGame({ gameId:'puzzle15', gameName:'15-Puzzle', won:true, score, time, mistakes:0, difficulty }), 500);
    }
  };

  const hint = async () => {
    const cost = 20 * Math.pow(2, hintUsed);
    Alert.alert('💡 Yordam', `${cost} coin sarflanadi`, [
      { text:'Bekor', style:'cancel' },
      { text:`${cost} 🪙`, onPress: async () => {
        const ok = await spendCoins(cost);
        if (!ok) { Alert.alert('','Coin yetarli emas'); return; }
        playSound('hint');
        setHintUsed(h=>h+1);
        // Move blank tile towards solution
        const emptyIdx = tiles.indexOf(null);
        const solved = createSolved();
        // Find a tile that's in wrong position
        const wrongTile = tiles.findIndex((v,i) => v!==null && v!==solved[i]);
        if (wrongTile>=0 && getNeighbors(emptyIdx).includes(wrongTile)) {
          move(wrongTile);
        }
      }}
    ]);
  };

  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';
  const emptyIdx = tiles.indexOf(null);

  return (
    <View style={s.container}>
      <GameHeader title="15-Puzzle" badge={diffLabel} timer={formatTime(time)} xp={user?.xp||0} onBack={() => navigation.goBack()} />

      <View style={s.statsRow}>
        <View style={s.statChip}><Text style={s.statNum}>{moves}</Text><Text style={s.statLbl}>Harakat</Text></View>
        <View style={s.statChip}><Text style={s.statNum}>{user?.coins||0}</Text><Text style={s.statLbl}>🪙</Text></View>
      </View>

      <View style={s.board}>
        {tiles.map((tile, i) => (
          <TouchableOpacity key={i} style={[s.tile, { width:CELL-6, height:CELL-6 }, tile===null && s.tileEmpty]}
            onPress={() => move(i)} activeOpacity={tile?0.8:1} disabled={!tile}>
            {tile && <Text style={s.tileText}>{tile}</Text>}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={s.hintBtn} onPress={hint}>
        <Text style={s.hintText}>💡 Yordam  •  {20*Math.pow(2,hintUsed)}🪙</Text>
      </TouchableOpacity>

      <TouchableOpacity style={s.resetBtn} onPress={() => { setTiles(shuffle(createSolved())); setMoves(0); setTime(0); setFinished(false); }}>
        <Text style={s.resetText}>↺ Yangi o'yin</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  statsRow:  { flexDirection:'row', gap:24, paddingVertical:10 },
  statChip:  { alignItems:'center' },
  statNum:   { fontSize:FONTS.xl, fontWeight:'700', color:COLORS.accent },
  statLbl:   { fontSize:FONTS.xs, color:COLORS.textMuted },
  board:     { flexDirection:'row', flexWrap:'wrap', width:CELL*SIZE, gap:0, padding:4, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, marginTop:8 },
  tile:      { margin:3, borderRadius:RADIUS.md, backgroundColor:'#2a2660', alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'rgba(124,106,247,0.4)' },
  tileEmpty: { backgroundColor:'transparent', borderColor:'transparent' },
  tileText:  { fontSize:CELL*0.35, fontWeight:'800', color:COLORS.textPrimary },
  hintBtn:   { marginTop:16, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, paddingVertical:12, paddingHorizontal:24, borderWidth:1, borderColor:COLORS.accentBorder },
  hintText:  { fontSize:FONTS.md, color:COLORS.accent, fontWeight:'700' },
  resetBtn:  { marginTop:10, paddingVertical:10, paddingHorizontal:24 },
  resetText: { fontSize:FONTS.sm, color:COLORS.textMuted },
});
