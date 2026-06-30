import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, PanResponder, Alert } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');

// O'zbek so'zlari (o', g' harflarisiz) - tegishli mavzu guruhlari
const WORD_SETS_UZ = [
  ['UY','UYAT','TUYA','AT','TA'],
  ['IT','TIK','KIT','TI'],
  ['QOR','ROQ','QO'],
  ['SUV','VUS','US'],
  ['SOAT','TOS','OSAT','SO'],
  ['BOLA','LOB','ALO','BO'],
];
const WORD_SETS_RU = [
  ['ДОМ','МОД','ОДА'],
  ['КОТ','ТОК','ОКТ'],
  ['РУКА','КАРЕ','АРКА'],
];
const WORD_SETS_EN = [
  ['CAT','ACT','TAC'],
  ['EAR','ARE','ERA'],
  ['TEA','EAT','ATE'],
];

function pickLetterSet(difficulty, lang) {
  const sets = lang==='ru' ? WORD_SETS_RU : lang==='en' ? WORD_SETS_EN : WORD_SETS_UZ;
  const chosen = sets[Math.floor(Math.random()*sets.length)];
  const longest = chosen.reduce((a,b) => a.length>b.length?a:b);
  return { words: chosen, letters: longest.split('') };
}

// Skanvord katak joylashuvini generatsiya qilish (sodda cross pattern)
function buildCrossword(words) {
  const sorted = [...words].sort((a,b)=>b.length-a.length);
  const grid = {}; // key: "r,c" -> letter
  const placements = [];

  // Birinchi so'z - markazda gorizontal
  const first = sorted[0];
  const startC = 0;
  first.split('').forEach((ch,i) => { grid[`0,${i}`] = ch; });
  placements.push({ word:first, dir:'h', r:0, c:0 });

  // Qolgan so'zlarni birinchisi bilan kesishtirib joylashtirish
  for (let wi=1; wi<sorted.length; wi++) {
    const word = sorted[wi];
    let placed = false;
    for (let i=0; i<word.length && !placed; i++) {
      const ch = word[i];
      for (let j=0; j<first.length && !placed; j++) {
        if (first[j] === ch) {
          // Vertikal joylashtirish, kesishish nuqtasi (0,j)
          const r0 = -i;
          let ok = true;
          for (let k=0;k<word.length;k++) {
            const key = `${r0+k},${j}`;
            if (grid[key] && grid[key]!==word[k]) { ok=false; break; }
          }
          if (ok) {
            word.split('').forEach((c2,k)=>{ grid[`${r0+k},${j}`]=c2; });
            placements.push({ word, dir:'v', r:r0, c:j });
            placed = true;
          }
        }
      }
    }
  }
  return { grid, placements };
}

export default function WordConnectScreen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { finishGame, spendCoins, user, settings, t } = useApp();
  const lang = settings?.language || 'uz';

  const [{ words, letters }] = useState(() => pickLetterSet(difficulty, lang));
  const [{ grid, placements }] = useState(() => buildCrossword(words));
  const [found, setFound]       = useState([]);
  const [path, setPath]         = useState([]);
  const [time, setTime]         = useState(0);
  const [hintUsed, setHintUsed] = useState(0);

  const circleRef = useRef(null);
  const [circleLayout, setCircleLayout] = useState(null);

  useEffect(() => {
    if (found.length >= words.length) return;
    const id = setInterval(()=>setTime(t=>t+1),1000);
    return ()=>clearInterval(id);
  }, [found]);

  useEffect(() => {
    if (found.length > 0 && found.length >= words.length) {
      playSound('win');
      const score = Math.max(100, 1500 - time*5);
      setTimeout(() => {
        finishGame({ gameId:'wordconnect', gameName:'Harf doirasi', won:true, score, time, mistakes:0, difficulty });
        navigation.replace('Result', { won:true, score, time, mistakes:0, difficulty, gameId:'wordconnect', gameName:'Harf doirasi', screenName:'WordConnect' });
      }, 600);
    }
  }, [found]);

  // Doiradagi harf pozitsiyalari
  const RADIUS_CIRCLE = 100;
  const letterPositions = letters.map((l, i) => {
    const angle = (i / letters.length) * 2 * Math.PI - Math.PI/2;
    return { letter: l, x: RADIUS_CIRCLE * Math.cos(angle), y: RADIUS_CIRCLE * Math.sin(angle), idx: i };
  });

  const getLetterFromXY = (x, y) => {
    if (!circleLayout) return null;
    const cx = circleLayout.x + circleLayout.w/2;
    const cy = circleLayout.y + circleLayout.h/2;
    for (const lp of letterPositions) {
      const lx = cx + lp.x, ly = cy + lp.y;
      const dist = Math.sqrt((x-lx)**2 + (y-ly)**2);
      if (dist < 32) return lp.idx;
    }
    return null;
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      const idx = getLetterFromXY(e.nativeEvent.pageX, e.nativeEvent.pageY);
      if (idx !== null) { setPath([idx]); playSound('tap'); }
    },
    onPanResponderMove: (e) => {
      const idx = getLetterFromXY(e.nativeEvent.pageX, e.nativeEvent.pageY);
      if (idx !== null) {
        setPath(p => {
          if (p.includes(idx)) return p;
          return [...p, idx];
        });
      }
    },
    onPanResponderRelease: () => {
      checkWord();
      setPath([]);
    },
  })).current;

  const checkWord = () => {
    if (path.length < 2) return;
    const word = path.map(i => letters[i]).join('');
    if (words.includes(word) && !found.includes(word)) {
      playSound('correct');
      setFound(f => [...f, word]);
    } else {
      playSound('error');
    }
  };

  const hint = async () => {
    const cost = 15 * Math.pow(2, hintUsed);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('hint');
    setHintUsed(h => h+1);
    const unfound = words.filter(w => !found.includes(w));
    if (unfound.length) setFound(f => [...f, unfound[0]]);
  };

  // Render grid
  const rows = Object.keys(grid).map(k => parseInt(k.split(',')[0]));
  const cols = Object.keys(grid).map(k => parseInt(k.split(',')[1]));
  const minR = Math.min(...rows), maxR = Math.max(...rows);
  const minC = Math.min(...cols), maxC = Math.max(...cols);
  const gridRows = maxR - minR + 1, gridCols = maxC - minC + 1;
  const CELL = Math.min((SW - 40) / gridCols, 44);

  const isFoundCell = (r, c) => placements.some(p => {
    if (!found.includes(p.word)) return false;
    for (let i=0;i<p.word.length;i++) {
      const rr = p.dir==='h'?p.r:p.r+i;
      const cc = p.dir==='h'?p.c+i:p.c;
      if (rr===r && cc===c) return true;
    }
    return false;
  });

  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';

  return (
    <View style={s.container}>
      <GameHeader title="Harf doirasi" badge={diffLabel} timer={formatTime(time)} xp={user?.xp||0}
        onBack={() => navigation.goBack()} />

      <View style={s.statsRow}>
        <View style={s.statChip}><Text style={s.statNum}>{found.length}/{words.length}</Text><Text style={s.statLbl}>Topildi</Text></View>
        <View style={s.statChip}><Text style={s.statNum}>{user?.coins||0}</Text><Text style={s.statLbl}>🪙</Text></View>
      </View>

      {/* Crossword grid */}
      <View style={[s.grid, { width: CELL*gridCols, height: CELL*gridRows }]}>
        {Object.entries(grid).map(([key, letter]) => {
          const [r,c] = key.split(',').map(Number);
          const isF = isFoundCell(r,c);
          return (
            <View key={key} style={[s.cell,
              { width:CELL-2, height:CELL-2, left:(c-minC)*CELL, top:(r-minR)*CELL },
              isF ? s.cellFound : s.cellEmpty]}>
              {isF && <Text style={[s.cellLetter,{fontSize:CELL*0.45}]}>{letter}</Text>}
            </View>
          );
        })}
      </View>

      {/* Found path preview */}
      {path.length > 0 && (
        <Text style={s.preview}>{path.map(i=>letters[i]).join('')}</Text>
      )}

      {/* Letter circle */}
      <View
        ref={circleRef}
        style={s.circleWrap}
        onLayout={() => {
          circleRef.current?.measure((x,y,w,h,pageX,pageY) => {
            setCircleLayout({ x:pageX, y:pageY, w, h });
          });
        }}
        {...panResponder.panHandlers}
      >
        <View style={s.circleBg} />
        {letterPositions.map(lp => (
          <View key={lp.idx} style={[s.letterDot,
            { left:130+lp.x-26, top:130+lp.y-26 },
            path.includes(lp.idx) && s.letterDotActive]}>
            <Text style={[s.letterDotText, path.includes(lp.idx) && {color:'#fff'}]}>{lp.letter}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={s.hintBtn} onPress={hint}>
        <Text style={s.hintText}>💡 Yordam • {15*Math.pow(2,hintUsed)}🪙</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  statsRow:     { flexDirection:'row', gap:30, paddingVertical:8 },
  statChip:     { alignItems:'center' },
  statNum:      { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  statLbl:      { fontSize:9, color:COLORS.textMuted },
  grid:         { position:'relative', marginTop:10, marginBottom:6 },
  cell:         { position:'absolute', alignItems:'center', justifyContent:'center', borderRadius:6 },
  cellFound:    { backgroundColor:COLORS.accentSoft, borderWidth:2, borderColor:COLORS.accent },
  cellEmpty:    { backgroundColor:COLORS.bgCard, borderWidth:1, borderColor:COLORS.border },
  cellLetter:   { fontWeight:'800', color:COLORS.accent },
  preview:      { fontSize:FONTS.xl, fontWeight:'800', color:COLORS.textPrimary, letterSpacing:4, marginTop:8, marginBottom:4 },
  circleWrap:   { width:260, height:260, marginTop:20, position:'relative' },
  circleBg:     { position:'absolute', width:260, height:260, borderRadius:130, backgroundColor:COLORS.accentSoft, borderWidth:2, borderColor:COLORS.accentBorder },
  letterDot:    { position:'absolute', width:52, height:52, borderRadius:26, backgroundColor:COLORS.bgCard, alignItems:'center', justifyContent:'center', borderWidth:2, borderColor:COLORS.accentBorder },
  letterDotActive: { backgroundColor:COLORS.accent, borderColor:COLORS.accent },
  letterDotText:{ fontSize:FONTS.xl, fontWeight:'800', color:COLORS.textPrimary },
  hintBtn:      { marginTop:16, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, paddingVertical:10, paddingHorizontal:20, borderWidth:1, borderColor:COLORS.accentBorder },
  hintText:     { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'700' },
});
