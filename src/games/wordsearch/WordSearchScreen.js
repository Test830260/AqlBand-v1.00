import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert, PanResponder } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');

// O'zbek so'zlari - o' va g' harflarisiz
const WORDS_UZ = [
  'KITOB','QALAM','MEVA','DARYO','BAHOR','YULDUZ','OSMON','BULUT',
  'SHAMOL','KECHA','BUGUN','ERTAGA','BOLA','QIZIL','SARIQ','MOVIY',
  'OYNA','ESHIK','DEVOR','SHAHAR','MASJID','DARAXT','TOSH','SUV',
];

const WORDS_RU = [
  'СЛОВО','КНИГА','СТОЛ','НЕБО','ЗЕМЛЯ','ВОДА','ОГОНЬ','ВЕТЕР',
  'ЗВЕЗДА','ГОРОД','ШКОЛА','ПАРК','ДОРОГА','МОСТ','РЕКА','ГОРА',
];

const WORDS_EN = [
  'BRAIN','SMART','LOGIC','THINK','LEARN','SOLVE','FOCUS','SHARP',
  'QUICK','SKILL','POWER','BRAVE','LIGHT','DREAM','CHESS','STONE',
];

const GRID_SIZE = 12;

// So'zlar uchun ranglar palitra
const WORD_COLORS = [
  '#ef4444','#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899',
  '#06b6d4','#84cc16','#f97316','#a855f7','#14b8a6','#eab308',
];

function blendColors(colors) {
  if (colors.length === 0) return null;
  if (colors.length === 1) return colors[0];
  // RGB average blend
  let r=0,g=0,b=0;
  colors.forEach(hex => {
    const c = hex.replace('#','');
    r += parseInt(c.substring(0,2),16);
    g += parseInt(c.substring(2,4),16);
    b += parseInt(c.substring(4,6),16);
  });
  r = Math.round(r/colors.length);
  g = Math.round(g/colors.length);
  b = Math.round(b/colors.length);
  return `rgb(${r},${g},${b})`;
}

function buildGrid(words) {
  const grid = Array.from({length:GRID_SIZE}, () => Array(GRID_SIZE).fill(''));
  const placed = [];
  const dirs = [[0,1],[1,0],[1,1],[0,-1],[-1,0],[-1,-1],[1,-1],[-1,1]];

  words.forEach((word, wi) => {
    let tries = 0;
    while (tries < 150) {
      const dir = dirs[Math.floor(Math.random()*dirs.length)];
      const r = Math.floor(Math.random()*GRID_SIZE);
      const c = Math.floor(Math.random()*GRID_SIZE);
      const cells = [];
      let ok = true;
      for (let i=0;i<word.length;i++) {
        const nr=r+dir[0]*i, nc=c+dir[1]*i;
        if (nr<0||nr>=GRID_SIZE||nc<0||nc>=GRID_SIZE) { ok=false; break; }
        if (grid[nr][nc] && grid[nr][nc]!==word[i]) { ok=false; break; }
        cells.push([nr,nc]);
      }
      if (ok) {
        cells.forEach(([nr,nc],i) => grid[nr][nc]=word[i]);
        placed.push({ word, cells, color: WORD_COLORS[wi % WORD_COLORS.length] });
        break;
      }
      tries++;
    }
  });

  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r=0;r<GRID_SIZE;r++)
    for (let c=0;c<GRID_SIZE;c++)
      if (!grid[r][c]) grid[r][c] = alpha[Math.floor(Math.random()*alpha.length)];

  return { grid, placed };
}

const CELL = Math.min((SW-24)/GRID_SIZE, 30);

export default function WordSearchScreen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { finishGame, spendCoins, user, settings, t } = useApp();
  const lang = settings?.language || 'uz';
  const wordList = lang==='ru' ? WORDS_RU : lang==='en' ? WORDS_EN : WORDS_UZ;
  const count = difficulty==='easy' ? 6 : difficulty==='medium' ? 9 : 12;
  const words = wordList.slice(0, count);

  const [{ grid, placed }] = useState(() => buildGrid(words));
  const [selecting, setSelecting]   = useState(false);
  const [selStart, setSelStart]     = useState(null);
  const [selCells, setSelCells]     = useState([]);
  const [found, setFound]           = useState([]);
  const [time, setTime]             = useState(0);
  const [hintUsed, setHintUsed]     = useState(0);
  const gridRef = useRef(null);
  const [gridLayout, setGridLayout] = useState(null);

  useEffect(() => {
    if (found.length >= placed.length) return;
    const id = setInterval(() => setTime(t=>t+1), 1000);
    return () => clearInterval(id);
  }, [found]);

  useEffect(() => {
    if (found.length > 0 && found.length >= placed.length) {
      playSound('win');
      const score = Math.max(100, 3000 - time*8);
      setTimeout(() => {
        finishGame({ gameId:'wordsearch', gameName:"So'z izlash", won:true, score, time, mistakes:0, difficulty });
        navigation.replace('Result', { won:true, score, time, mistakes:0, difficulty, gameId:'wordsearch', gameName:"So'z izlash", screenName:'WordSearch' });
      }, 600);
    }
  }, [found]);

  const getCellFromXY = (x, y) => {
    if (!gridLayout) return null;
    const c = Math.floor((x - gridLayout.x) / CELL);
    const r = Math.floor((y - gridLayout.y) / CELL);
    if (r<0||r>=GRID_SIZE||c<0||c>=GRID_SIZE) return null;
    return [r,c];
  };

  const getLineCells = (start, end) => {
    const [r0,c0] = start, [r1,c1] = end;
    const dr = r1-r0, dc = c1-c0;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    if (steps === 0) return [start];
    const stepR = dr === 0 ? 0 : dr/Math.abs(dr);
    const stepC = dc === 0 ? 0 : dc/Math.abs(dc);
    // Only allow straight/diagonal lines
    if (Math.abs(dr)!==0 && Math.abs(dc)!==0 && Math.abs(dr)!==Math.abs(dc)) return [start];
    const cells = [];
    for (let i=0;i<=steps;i++) cells.push([r0+stepR*i, c0+stepC*i]);
    return cells;
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      const { pageX, pageY } = e.nativeEvent;
      const cell = getCellFromXY(pageX, pageY);
      if (cell) {
        setSelecting(true);
        setSelStart(cell);
        setSelCells([cell]);
      }
    },
    onPanResponderMove: (e) => {
      if (!selStart) return;
      const { pageX, pageY } = e.nativeEvent;
      const cell = getCellFromXY(pageX, pageY);
      if (cell) setSelCells(getLineCells(selStart, cell));
    },
    onPanResponderRelease: () => {
      checkSelection();
      setSelecting(false);
      setSelStart(null);
      setSelCells([]);
    },
  })).current;

  const checkSelection = () => {
    if (selCells.length < 2) return;
    const selKeys = selCells.map(([r,c])=>`${r}-${c}`);
    const revKeys = [...selKeys].reverse();
    for (const p of placed) {
      if (found.find(f => f.word === p.word)) continue;
      const pKeys = p.cells.map(([r,c])=>`${r}-${c}`);
      if (JSON.stringify(pKeys)===JSON.stringify(selKeys) || JSON.stringify(pKeys)===JSON.stringify(revKeys)) {
        playSound('correct');
        setFound(f => [...f, p]);
        return;
      }
    }
    playSound('error');
  };

  const hint = async () => {
    const cost = 15 * Math.pow(2, hintUsed);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('hint');
    setHintUsed(h => h+1);
    const unfound = placed.filter(p => !found.find(f => f.word===p.word));
    if (unfound.length) setFound(f => [...f, unfound[0]]);
  };

  // Har bir katakcha uchun: qaysi so'zlar bosib o'tgan (rang aralashtirish uchun)
  const getCellColors = (r, c) => {
    const colors = [];
    // Found words rangi
    found.forEach(p => {
      if (p.cells.some(([pr,pc]) => pr===r && pc===c)) colors.push(p.color);
    });
    return colors;
  };

  const isSelecting = (r,c) => selCells.some(([sr,sc]) => sr===r && sc===c);

  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';

  return (
    <View style={s.container}>
      <GameHeader title="So'z izlash" badge={diffLabel} timer={formatTime(time)} xp={user?.xp||0}
        onBack={() => navigation.goBack()} />

      <View style={s.statsRow}>
        <View style={s.statChip}>
          <Text style={s.statNum}>{found.length}/{placed.length}</Text>
          <Text style={s.statLbl}>Topildi</Text>
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{user?.coins||0}</Text>
          <Text style={s.statLbl}>🪙</Text>
        </View>
      </View>

      {/* Word list with colors */}
      <View style={s.wordList}>
        {placed.map(p => {
          const isF = found.find(f => f.word===p.word);
          return (
            <View key={p.word} style={[s.wordChip, { borderColor: p.color }, isF && { backgroundColor: p.color+'30' }]}>
              <View style={[s.colorDot, { backgroundColor: p.color }]} />
              <Text style={[s.wordText, isF && { color: p.color, fontWeight:'800' }]}>
                {isF ? '✓ ' : ''}{p.word}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Grid */}
      <View
        ref={gridRef}
        style={[s.grid, { width: CELL*GRID_SIZE, height: CELL*GRID_SIZE }]}
        onLayout={() => {
          gridRef.current?.measure((x, y, width, height, pageX, pageY) => {
            setGridLayout({ x: pageX, y: pageY });
          });
        }}
        {...panResponder.panHandlers}
      >
        {grid.map((row, r) => (
          <View key={r} style={s.row}>
            {row.map((letter, c) => {
              const cellColors = getCellColors(r, c);
              const blended = blendColors(cellColors);
              const selecting_ = isSelecting(r, c);
              return (
                <View key={c} style={[s.cell, { width: CELL, height: CELL },
                  blended && { backgroundColor: blended + (cellColors.length>1?'':'40') },
                  selecting_ && s.cellSelecting]}>
                  <Text style={[s.letter,
                    { fontSize: CELL*0.42 },
                    blended && { color:'#fff', fontWeight:'800' }]}>
                    {letter}
                  </Text>
                </View>
              );
            })}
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
  wordList:     { flexDirection:'row', flexWrap:'wrap', gap:6, paddingHorizontal:12, paddingBottom:8, justifyContent:'center' },
  wordChip:     { flexDirection:'row', alignItems:'center', gap:5, paddingHorizontal:9, paddingVertical:4, borderRadius:20, backgroundColor:COLORS.bgCard, borderWidth:1.5 },
  colorDot:     { width:8, height:8, borderRadius:4 },
  wordText:     { fontSize:FONTS.xs, color:COLORS.textSecondary, fontWeight:'600' },
  grid:         { position:'relative' },
  row:          { flexDirection:'row' },
  cell:         { alignItems:'center', justifyContent:'center', borderWidth:0.5, borderColor:'rgba(255,255,255,0.05)' },
  cellSelecting:{ backgroundColor:'rgba(124,106,247,0.35)' },
  letter:       { fontWeight:'600', color:COLORS.textSecondary },
  hintBtn:      { marginTop:14, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, paddingVertical:10, paddingHorizontal:20, borderWidth:1, borderColor:COLORS.accentBorder },
  hintText:     { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'700' },
});
