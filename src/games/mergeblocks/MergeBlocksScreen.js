import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');
const COLS = 5;
const ROWS = 7;
const CELL = Math.min((SW - 24) / COLS, 64);

const TILE_COLORS = {
  2:    '#7c6af7', 4:    '#5a4fcf', 8:    '#fbbf24', 16:   '#4ade80',
  32:   '#38bdf8', 64:   '#fb923c', 128:  '#5b8def', 256:  '#a87a4f',
  512:  '#10d9a3', 1024: '#a855f7', 2048: '#f43f5e', 4096: '#facc15',
};

function randTile() {
  const options = [2,2,2,4,4,8];
  return options[Math.floor(Math.random()*options.length)];
}

function createBoard(difficulty) {
  const fillChance = difficulty==='easy'?0.5:difficulty==='medium'?0.65:0.8;
  const board = Array.from({length:ROWS}, () =>
    Array.from({length:COLS}, () => Math.random()<fillChance ? randTile() : null)
  );
  return board;
}

function getNeighbors(r, c) {
  const n = [];
  for (let dr=-1; dr<=1; dr++)
    for (let dc=-1; dc<=1; dc++) {
      if (dr===0 && dc===0) continue;
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS) n.push([nr,nc]);
    }
  return n;
}

function applyGravity(board) {
  const newBoard = Array.from({length:ROWS}, () => Array(COLS).fill(null));
  for (let c=0; c<COLS; c++) {
    const colVals = [];
    for (let r=0; r<ROWS; r++) if (board[r][c]!==null) colVals.push(board[r][c]);
    const startR = ROWS - colVals.length;
    colVals.forEach((v, i) => { newBoard[startR+i][c] = v; });
  }
  return newBoard;
}

function addRandomTiles(board, count=3) {
  const newBoard = board.map(row=>[...row]);
  const emptyTop = [];
  for (let c=0;c<COLS;c++) {
    let r=0;
    while (r<ROWS && newBoard[r][c]!==null) r++;
    if (r<ROWS) emptyTop.push(c);
  }
  for (let i=0;i<count && emptyTop.length>0;i++) {
    const c = emptyTop[Math.floor(Math.random()*emptyTop.length)];
    let r=0;
    while (r<ROWS && newBoard[r][c]!==null) r++;
    if (r<ROWS) newBoard[r][c] = randTile();
  }
  return newBoard;
}

export default function MergeBlocksScreen({ route, navigation }) {
  const { difficulty='easy' } = route.params || {};
  const { finishGame, spendCoins, user, t } = useApp();
  const [board, setBoard]   = useState(() => createBoard(difficulty));
  const [score, setScore]   = useState(0);
  const [best, setBest]     = useState(0);
  const [time, setTime]     = useState(0);
  const [selected, setSelected] = useState(null);
  const [over, setOver]     = useState(false);
  const [undoUsed, setUndoUsed] = useState(0);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (over) return;
    const id = setInterval(()=>setTime(t=>t+1),1000);
    return ()=>clearInterval(id);
  }, [over]);

  const checkGameOver = (b) => {
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
      if (b[r][c]===null) return false;
      const neighbors = getNeighbors(r,c);
      for (const [nr,nc] of neighbors) {
        if (b[nr][nc]===b[r][c]) return false;
      }
    }
    return true;
  };

  const handlePress = (r, c) => {
    if (over || board[r][c]===null) return;
    playSound('tap');

    if (!selected) {
      setSelected([r,c]);
      return;
    }

    const [sr, sc] = selected;
    if (sr===r && sc===c) { setSelected(null); return; }

    const neighbors = getNeighbors(sr, sc);
    const isNeighbor = neighbors.some(([nr,nc]) => nr===r && nc===c);
    const sameValue = board[sr][sc] === board[r][c];

    if (isNeighbor && sameValue) {
      // Merge!
      setHistory(h => [...h.slice(-5), board.map(row=>[...row])]);
      const newVal = board[sr][sc] * 2;
      let newBoard = board.map(row=>[...row]);
      newBoard[sr][sc] = null;
      newBoard[r][c] = newVal;

      playSound('correct');
      setScore(s => {
        const ns = s + newVal;
        setBest(b => Math.max(b, ns));
        return ns;
      });

      // Apply gravity then add new tiles
      newBoard = applyGravity(newBoard);
      newBoard = addRandomTiles(newBoard, 2);
      setBoard(newBoard);
      setSelected(null);

      if (newVal >= 2048) {
        playSound('win');
        finishGame({ gameId:'mergeblocks', gameName:'Merge Blocks', won:true, score:score+newVal, time, mistakes:0, difficulty });
        navigation.replace('Result', { won:true, score:score+newVal, time, mistakes:0, difficulty, gameId:'mergeblocks', gameName:'Merge Blocks', screenName:'MergeBlocks' });
        return;
      }

      if (checkGameOver(newBoard)) {
        setOver(true);
        setTimeout(() => {
          finishGame({ gameId:'mergeblocks', gameName:'Merge Blocks', won:false, score:score+newVal, time, mistakes:0, difficulty });
          navigation.replace('Result', { won:false, score:score+newVal, time, mistakes:0, difficulty, gameId:'mergeblocks', gameName:'Merge Blocks', screenName:'MergeBlocks' });
        }, 800);
      }
    } else {
      playSound('error');
      setSelected([r,c]);
    }
  };

  const undo = async () => {
    if (history.length===0) return;
    const cost = 10 * Math.pow(2, undoUsed);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('undo');
    setBoard(history[history.length-1]);
    setHistory(h => h.slice(0,-1));
    setUndoUsed(u => u+1);
    setSelected(null);
  };

  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';

  return (
    <View style={s.container}>
      <GameHeader title="Merge Blocks" badge={diffLabel} timer={formatTime(time)} xp={user?.xp||0}
        onBack={() => navigation.goBack()} />

      <View style={s.scoreRow}>
        <View style={s.scoreBox}><Text style={s.scoreLabel}>BALL</Text><Text style={s.scoreVal}>{score}</Text></View>
        <View style={s.scoreBox}><Text style={s.scoreLabel}>REKORD</Text><Text style={s.scoreVal}>{best}</Text></View>
        <View style={s.scoreBox}><Text style={s.scoreLabel}>🪙</Text><Text style={s.scoreVal}>{user?.coins||0}</Text></View>
      </View>

      <Text style={s.hint}>Bir xil sonlarni qoshni katak bilan ulashtiring</Text>

      <View style={[s.grid, { width:CELL*COLS, height:CELL*ROWS }]}>
        {board.map((row, r) => row.map((val, c) => {
          const isSel = selected && selected[0]===r && selected[1]===c;
          const bg = val ? (TILE_COLORS[val] || '#666') : 'transparent';
          return (
            <TouchableOpacity key={`${r}-${c}`}
              style={[s.cell, { width:CELL-4, height:CELL-4, left:c*CELL+2, top:r*CELL+2,
                backgroundColor: val ? bg : 'rgba(255,255,255,0.03)' },
                isSel && s.cellSelected]}
              onPress={() => handlePress(r,c)} activeOpacity={val?0.7:1} disabled={!val}>
              {val && <Text style={[s.tileText,{fontSize:CELL*(val>=1000?0.26:val>=100?0.3:0.36)}]}>{val}</Text>}
            </TouchableOpacity>
          );
        }))}
      </View>

      <TouchableOpacity style={s.undoBtn} onPress={undo}>
        <Text style={s.undoText}>↩ Orqaga • {10*Math.pow(2,undoUsed)}🪙</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  scoreRow:     { flexDirection:'row', gap:10, paddingHorizontal:16, paddingVertical:8, width:'100%' },
  scoreBox:     { flex:1, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.md, padding:10, alignItems:'center', borderWidth:1, borderColor:COLORS.border },
  scoreLabel:   { fontSize:FONTS.xs, color:COLORS.textMuted, fontWeight:'700' },
  scoreVal:     { fontSize:FONTS.lg, fontWeight:'800', color:COLORS.accent, marginTop:2 },
  hint:         { fontSize:FONTS.xs, color:COLORS.textMuted, marginVertical:6, textAlign:'center', paddingHorizontal:20 },
  grid:         { position:'relative', backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, marginTop:4 },
  cell:         { position:'absolute', borderRadius:RADIUS.sm, alignItems:'center', justifyContent:'center' },
  cellSelected: { borderWidth:3, borderColor:'#fff' },
  tileText:     { fontWeight:'900', color:'#fff' },
  undoBtn:      { marginTop:14, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, paddingVertical:10, paddingHorizontal:20, borderWidth:1, borderColor:COLORS.accentBorder },
  undoText:     { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'700' },
});
