import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');
const CELL = (Math.min(SW - 40, 360)) / 3;

function checkWinner(board) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) {
    if (board[a] && board[a]===board[b] && board[a]===board[c]) return { winner:board[a], line:[a,b,c] };
  }
  if (board.every(c => c)) return { winner:'draw', line:[] };
  return null;
}

function getBotMove(board, difficulty) {
  const empty = board.map((v,i) => v===null?i:-1).filter(i=>i>=0);
  if (empty.length===0) return -1;
  if (difficulty==='easy') return empty[Math.floor(Math.random()*empty.length)];

  // Try to win or block
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const symbol of ['O','X']) {
    for (const [a,b,c] of lines) {
      const cells = [board[a],board[b],board[c]];
      const emptyIdx = [a,b,c].find(i => board[i]===null);
      if (cells.filter(v=>v===symbol).length===2 && emptyIdx!==undefined) return emptyIdx;
    }
  }
  if (board[4]===null) return 4;
  return empty[Math.floor(Math.random()*empty.length)];
}

export default function TicTacToeScreen({ route, navigation }) {
  const { difficulty='easy', vsBot=true } = route.params || {};
  const { t, finishGame, user } = useApp();
  const [board, setBoard]   = useState(Array(9).fill(null));
  const [isX, setIsX]       = useState(true);
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ X:0, O:0 });
  const [time, setTime]     = useState(0);
  const [botThinking, setBotThinking] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTime(t=>t+1), 1000);
    return () => clearInterval(id);
  }, []);

  const makeMove = (idx) => {
    if (board[idx] || result || botThinking) return;
    playSound('tap');
    const newBoard = [...board];
    newBoard[idx] = isX ? 'X' : 'O';
    const res = checkWinner(newBoard);
    setBoard(newBoard);
    setIsX(!isX);

    if (res) {
      playSound(res.winner==='draw'?'coin':'win');
      setResult(res);
      if (res.winner !== 'draw') setScores(s=>({...s, [res.winner]: s[res.winner]+1}));
      return;
    }

    // Bot turn
    if (vsBot && isX) {
      setBotThinking(true);
      setTimeout(() => {
        const botIdx = getBotMove(newBoard, difficulty);
        if (botIdx >= 0) {
          const botBoard = [...newBoard];
          botBoard[botIdx] = 'O';
          const botRes = checkWinner(botBoard);
          setBoard(botBoard);
          setIsX(true);
          setBotThinking(false);
          if (botRes) {
            playSound(botRes.winner==='draw'?'coin':'error');
            setResult(botRes);
            if (botRes.winner!=='draw') setScores(s=>({...s,[botRes.winner]:s[botRes.winner]+1}));
          }
        } else {
          setBotThinking(false);
        }
      }, 500);
    }
  };

  const resetGame = async () => {
    if (result) {
      const won = result.winner === 'X';
      await finishGame({ gameId:'tictactoe', gameName:'X va O', won, score:won?100:10, time, mistakes:0, difficulty });
    }
    setBoard(Array(9).fill(null));
    setIsX(true);
    setResult(null);
  };

  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const diffLabel = difficulty==='easy'?'Oson':difficulty==='medium'?"O'rta":'Qiyin';

  const getStatus = () => {
    if (botThinking) return '🤖 Bot o\'ylayapti...';
    if (!result) return isX ? '❌ Sizning navbatingiz' : (vsBot ? '🤖 Bot navbati' : '⭕ 2-o\'yinchi');
    if (result.winner==='draw') return "🤝 Durang!";
    if (result.winner==='X') return vsBot ? '🎉 Siz yutdingiz!' : '🎉 X yutdi!';
    return vsBot ? '🤖 Bot yutdi!' : '⭕ O yutdi!';
  };

  return (
    <View style={s.container}>
      <GameHeader
        title="X va O"
        badge={diffLabel}
        timer={formatTime(time)}
        xp={user?.xp||0}
        onBack={() => navigation.goBack()}
      />

      {/* Score */}
      <View style={s.scoreRow}>
        <View style={[s.scoreBox, {borderColor:'#ef4444'}]}>
          <Text style={s.scoreLabel}>{vsBot?'SIZ':'X'}</Text>
          <Text style={[s.scoreNum, {color:'#ef4444'}]}>{scores.X}</Text>
        </View>
        <Text style={s.vs}>VS</Text>
        <View style={[s.scoreBox, {borderColor:'#0ea5e9'}]}>
          <Text style={s.scoreLabel}>{vsBot?'BOT':'O'}</Text>
          <Text style={[s.scoreNum, {color:'#0ea5e9'}]}>{scores.O}</Text>
        </View>
      </View>

      <Text style={s.status}>{getStatus()}</Text>

      {/* Board */}
      <View style={s.board}>
        {board.map((cell, i) => {
          const inWinLine = result?.line?.includes(i);
          return (
            <TouchableOpacity key={i} style={[s.cell,
              { width:CELL, height:CELL },
              inWinLine && s.cellWin,
            ]} onPress={() => makeMove(i)} activeOpacity={0.8}>
              {cell === 'X' && <Text style={[s.cellText, s.cellX]}>✕</Text>}
              {cell === 'O' && <Text style={[s.cellText, s.cellO]}>○</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {result && (
        <TouchableOpacity style={s.resetBtn} onPress={resetGame}>
          <LinearGradient colors={['#5a4fcf','#7c6af7']} style={s.resetGrad}>
            <Text style={s.resetText}>Yangi o'yin ↺</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  scoreRow:  { flexDirection:'row', alignItems:'center', gap:20, paddingVertical:16 },
  scoreBox:  { alignItems:'center', borderWidth:2, borderRadius:RADIUS.lg, paddingHorizontal:24, paddingVertical:10 },
  scoreLabel:{ fontSize:FONTS.xs, color:COLORS.textSecondary, fontWeight:'700', letterSpacing:1 },
  scoreNum:  { fontSize:FONTS.xxxl, fontWeight:'900' },
  vs:        { fontSize:FONTS.lg, color:COLORS.textMuted, fontWeight:'700' },
  status:    { fontSize:FONTS.md, color:COLORS.textSecondary, marginBottom:16, fontWeight:'600' },
  board:     { flexDirection:'row', flexWrap:'wrap', width:CELL*3+4, gap:0 },
  cell:      { alignItems:'center', justifyContent:'center', borderWidth:2, borderColor:'rgba(124,106,247,0.3)', backgroundColor:COLORS.bgCard },
  cellWin:   { backgroundColor:'rgba(124,106,247,0.2)' },
  cellText:  { fontSize:CELL*0.55, fontWeight:'900' },
  cellX:     { color:'#ef4444' },
  cellO:     { color:'#0ea5e9' },
  resetBtn:  { marginTop:24, borderRadius:RADIUS.md, overflow:'hidden' },
  resetGrad: { paddingVertical:14, paddingHorizontal:32, alignItems:'center' },
  resetText: { color:'#fff', fontSize:FONTS.md, fontWeight:'700' },
});
