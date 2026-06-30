import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { playSound } from '../../utils/sound';
import { newSudokuGame, checkWin, calcSudokuScore, formatTime, getPossibleValues } from './sudokuLogic';
import GameHeader from '../../components/GameHeader';

const { width: SW } = Dimensions.get('window');
const GRID = Math.min(SW - 8, 390);
const CELL = GRID / 9;

function getCost(count) { return 10 * Math.pow(2, count); }

export default function SudokuScreen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { t, spendCoins, user } = useApp();

  const [game, setGame]     = useState(() => ({ ...newSudokuGame(difficulty), hintsUsed: 0, undoUsed: 0, eraseUsed: 0 }));
  const [noteMode, setNoteMode]   = useState(false);
  const [lives, setLives]         = useState(3);
  const [continueModal, setContinueModal] = useState(false);
  const [gameOver, setGameOver]   = useState(false);

  useEffect(() => {
    if (game.finished || gameOver) return;
    const id = setInterval(() => setGame(g => ({ ...g, time: g.time + 1 })), 1000);
    return () => clearInterval(id);
  }, [game.finished, gameOver]);

  useEffect(() => {
    if (game.finished) {
      playSound('win');
      const score = calcSudokuScore(game.time, 3 - lives, difficulty);
      navigation.replace('Result', {
        won: true, score, time: game.time, mistakes: 3 - lives,
        difficulty, gameId: 'sudoku', gameName: 'Sudoku', screenName: 'Sudoku',
      });
    }
  }, [game.finished]);

  // Avtomatik notes: katak uchun mumkin bo'lgan raqamlar
  const getAutoNotes = useCallback((board, r, c) => {
    if (board[r][c] !== 0) return [];
    return getPossibleValues(board, r, c);
  }, []);

  const select = useCallback((r, c) => {
    playSound('tap');
    setGame(g => ({ ...g, selected: [r, c] }));
  }, []);

  const input = useCallback((num) => {
    if (gameOver) return;
    setGame(g => {
      if (!g.selected || g.finished) return g;
      const [r, c] = g.selected;
      if (g.fixed[r][c]) return g;

      const snapshot = {
        board:  g.board.map(row => [...row]),
        errors: g.errors.map(row => [...row]),
      };

      const board  = g.board.map(row => [...row]);
      const errors = g.errors.map(row => [...row]);
      board[r][c] = num;

      let mistake = false;
      if (num !== 0 && num !== g.solution[r][c]) {
        errors[r][c] = true;
        mistake = true;
        playSound('error');
      } else {
        errors[r][c] = false;
        if (num !== 0) playSound('correct');
      }

      const finished = num !== 0 && checkWin(board, g.solution);

      const newState = { ...g, board, errors, finished, history: [...g.history, snapshot] };

      if (mistake) {
        setTimeout(() => {
          setLives(prev => {
            const nl = prev - 1;
            if (nl <= 0) setContinueModal(true);
            return nl;
          });
        }, 0);
      }
      return newState;
    });
  }, [gameOver]);

  const undo = async () => {
    const cost = getCost(game.undoUsed);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('undo');
    setGame(g => {
      if (g.history.length === 0) return g;
      const prev = g.history[g.history.length - 1];
      return { ...g, board: prev.board, errors: prev.errors, history: g.history.slice(0, -1), undoUsed: g.undoUsed + 1 };
    });
  };

  const erase = async () => {
    if (!game.selected) return;
    const [r, c] = game.selected;
    if (game.fixed[r][c] || game.board[r][c] === 0) return;
    const cost = getCost(game.eraseUsed);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('erase');
    setGame(g => {
      const snapshot = { board: g.board.map(row=>[...row]), errors: g.errors.map(row=>[...row]) };
      const board  = g.board.map(row=>[...row]);
      const errors = g.errors.map(row=>[...row]);
      board[r][c] = 0; errors[r][c] = false;
      return { ...g, board, errors, eraseUsed: g.eraseUsed+1, history:[...g.history, snapshot] };
    });
  };

  const hint = async () => {
    const cost = getCost(game.hintsUsed);
    Alert.alert('💡 Yordam', `${cost} coin sarflanadi`, [
      { text: 'Bekor', style: 'cancel' },
      { text: `${cost} 🪙`, onPress: async () => {
        const ok = await spendCoins(cost);
        if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
        playSound('hint');
        setGame(g => {
          if (!g.selected) return g;
          const [r, c] = g.selected;
          if (g.fixed[r][c]) return g;
          const board  = g.board.map(row=>[...row]);
          const errors = g.errors.map(row=>[...row]);
          board[r][c] = g.solution[r][c]; errors[r][c] = false;
          const finished = checkWin(board, g.solution);
          return { ...g, board, errors, finished, hintsUsed: g.hintsUsed+1 };
        });
      }},
    ]);
  };

  const handleContinue = async () => {
    const cost = getCost(3 - lives);
    const ok = await spendCoins(cost);
    if (!ok) { Alert.alert('', t('notEnoughCoins')); return; }
    playSound('coin');
    setLives(1); setContinueModal(false);
  };

  const handleQuit = () => {
    setContinueModal(false); setGameOver(true);
    const score = calcSudokuScore(game.time, 3, difficulty);
    navigation.replace('Result', { won:false, score:Math.floor(score*0.2), time:game.time, mistakes:3, difficulty, gameId:'sudoku', gameName:'Sudoku', screenName:'Sudoku' });
  };

  const selR = game.selected?.[0];
  const selC = game.selected?.[1];
  const selVal = game.selected ? game.board[selR][selC] : 0;

  const isHighlight = (r, c) => {
    if (selR === undefined) return false;
    if (r === selR || c === selC) return true;
    return Math.floor(r/3) === Math.floor(selR/3) && Math.floor(c/3) === Math.floor(selC/3);
  };

  const counts = Array(10).fill(0);
  game.board.forEach(row => row.forEach(v => { if (v) counts[v]++; }));

  const filledCells = game.board.flat().filter(v => v !== 0).length;
  const emptyCells  = 81 - filledCells;

  // Auto notes for selected cell
  const autoNotes = (game.selected && game.board[selR][selC] === 0 && noteMode)
    ? getAutoNotes(game.board, selR, selC) : [];

  return (
    <View style={s.container}>
      <GameHeader
        title="Sudoku"
        badge={difficulty === 'easy' ? 'Oson' : difficulty === 'medium' ? "O'rta" : 'Qiyin'}
        timer={formatTime(game.time)}
        xp={user?.xp || 0}
        onBack={() => Alert.alert('Chiqish','', [
          {text:"Yo'q", style:'cancel'},
          {text:'Ha', onPress: handleQuit}
        ])}
      />

      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.statChip}>
          <Text style={s.statNum}>{emptyCells}</Text>
          <Text style={s.statLbl}>Bo'sh</Text>
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{filledCells}</Text>
          <Text style={s.statLbl}>To'lgan</Text>
        </View>
        <View style={s.livesRow}>
          {[0,1,2].map(i => (
            <Text key={i} style={[s.heart, i >= lives && s.heartLost]}>♥</Text>
          ))}
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{game.hintsUsed}</Text>
          <Text style={s.statLbl}>Yordam</Text>
        </View>
        <View style={s.statChip}>
          <Text style={s.statNum}>{user?.coins || 0}</Text>
          <Text style={s.statLbl}>🪙</Text>
        </View>
      </View>

      {/* Grid */}
      <View style={[s.grid, { width: GRID, height: GRID }]}>
        {game.board.map((row, r) => (
          <View key={r} style={s.row}>
            {row.map((val, c) => {
              const sel   = selR === r && selC === c;
              const hi    = isHighlight(r, c);
              const same  = selVal !== 0 && val === selVal && val !== 0;
              const err   = game.errors[r][c];
              const fixed = game.fixed[r][c];
              const rightThick  = c === 2 || c === 5;
              const bottomThick = r === 2 || r === 5;

              // Auto notes for this cell
              const cellNotes = (val === 0 && noteMode)
                ? getPossibleValues(game.board, r, c) : [];

              let bg = 'transparent';
              if (sel)       bg = 'rgba(124,106,247,0.35)';
              else if (same) bg = 'rgba(124,106,247,0.22)';
              else if (hi)   bg = 'rgba(255,255,255,0.05)';
              if (err)       bg = 'rgba(248,113,113,0.15)';

              return (
                <TouchableOpacity key={c} onPress={() => select(r, c)}
                  style={[s.cell,
                    { width:CELL, height:CELL, backgroundColor:bg },
                    rightThick  && s.rightThick,
                    bottomThick && s.bottomThick,
                    sel && s.cellSelected,
                  ]}>
                  {val !== 0 ? (
                    <Text style={[s.cellNum, {
                      color: err ? COLORS.error : fixed ? '#e8e0ff' : COLORS.accent,
                      fontWeight: fixed ? '800' : '600',
                      fontSize: CELL * 0.46,
                    }]}>{val}</Text>
                  ) : cellNotes.length > 0 ? (
                    <View style={s.noteGrid}>
                      {[1,2,3,4,5,6,7,8,9].map(n => (
                        <Text key={n} style={[s.noteNum, { fontSize: CELL * 0.21 },
                          cellNotes.includes(n) ? s.noteVisible : s.noteHidden]}>
                          {n}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <TouchableOpacity style={s.actionBtn} onPress={undo}>
          <Text style={s.actionIcon}>↩️</Text>
          <Text style={s.actionLbl}>Orqaga</Text>
          <Text style={s.actionCost}>{getCost(game.undoUsed)}🪙</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[s.actionBtn, noteMode && s.actionActive]}
          onPress={() => { setNoteMode(v => !v); playSound('tap'); }}>
          <Text style={s.actionIcon}>✏️</Text>
          <Text style={[s.actionLbl, noteMode && {color:COLORS.accent}]}>
            {noteMode ? 'Yozuv: ON' : 'Yozuv'}
          </Text>
          <Text style={[s.actionCost, noteMode && {color:COLORS.accent}]}>Bepul</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionBtn} onPress={erase}>
          <Text style={s.actionIcon}>🗑</Text>
          <Text style={s.actionLbl}>O'chir</Text>
          <Text style={s.actionCost}>{getCost(game.eraseUsed)}🪙</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionBtn} onPress={hint}>
          <Text style={s.actionIcon}>💡</Text>
          <Text style={s.actionLbl}>Yordam</Text>
          <Text style={s.actionCost}>{getCost(game.hintsUsed)}🪙</Text>
        </TouchableOpacity>
      </View>

      {/* Numpad */}
      <View style={s.numpad}>
        {[1,2,3,4,5,6,7,8,9].map(n => {
          const done = counts[n] >= 9;
          const isNote = noteMode && game.selected && game.board[selR][selC] === 0
            && getPossibleValues(game.board, selR, selC).includes(n);
          return (
            <TouchableOpacity key={n}
              style={[s.numBtn,
                done && s.numDone,
                !done && selVal === n && s.numActive,
                !done && isNote && s.numNote,
              ]}
              onPress={() => !done && input(n)}
              disabled={done}>
              <Text style={[s.numText, done && s.numTextDone]}>{n}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Continue Modal */}
      <Modal visible={continueModal} transparent animationType="fade">
        <View style={m.overlay}>
          <View style={m.card}>
            <Text style={m.emoji}>💔</Text>
            <Text style={m.title}>Hayotlar tugadi!</Text>
            <Text style={m.sub}>O'yinni davom ettirish uchun {getCost(3-lives)} coin?</Text>
            <Text style={m.coins}>🪙 {user?.coins || 0}</Text>
            <TouchableOpacity style={m.continueBtn} onPress={handleContinue}>
              <LinearGradient colors={['#5a4fcf','#7c6af7']} style={m.btnGrad}>
                <Text style={m.btnText}>{getCost(3-lives)} 🪙 bilan davom etish</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={m.quitBtn} onPress={handleQuit}>
              <Text style={m.quitText}>O'yinni tugatish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex:1, backgroundColor:COLORS.bg, alignItems:'center' },
  statsRow:     { flexDirection:'row', alignItems:'center', justifyContent:'space-between', width:'100%', paddingHorizontal:12, paddingVertical:8, backgroundColor:COLORS.bgCard, borderBottomWidth:1, borderColor:COLORS.border },
  statChip:     { alignItems:'center' },
  statNum:      { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  statLbl:      { fontSize:9, color:COLORS.textMuted },
  livesRow:     { flexDirection:'row', gap:3 },
  heart:        { fontSize:20, color:'#f87171' },
  heartLost:    { color:'#2a2a3a' },

  grid:         { borderWidth:2.5, borderColor:'rgba(124,106,247,0.6)', borderRadius:6, overflow:'hidden', marginTop:6 },
  row:          { flexDirection:'row' },
  cell:         { alignItems:'center', justifyContent:'center', borderRightWidth:0.5, borderBottomWidth:0.5, borderColor:'rgba(255,255,255,0.12)' },
  cellSelected: { borderWidth:2, borderColor:COLORS.accent },
  rightThick:   { borderRightWidth:2.5, borderRightColor:'rgba(124,106,247,0.7)' },
  bottomThick:  { borderBottomWidth:2.5, borderBottomColor:'rgba(124,106,247,0.7)' },
  cellNum:      {},
  noteGrid:     { width:'100%', height:'100%', flexDirection:'row', flexWrap:'wrap', padding:1 },
  noteNum:      { width:'33.33%', height:'33.33%', textAlign:'center' },
  noteVisible:  { color:'#a78bfa', fontWeight:'600' },
  noteHidden:   { color:'transparent' },

  actions:      { flexDirection:'row', gap:6, marginTop:8, paddingHorizontal:10 },
  actionBtn:    { flex:1, alignItems:'center', paddingVertical:8, borderRadius:RADIUS.md, backgroundColor:COLORS.bgCard, borderWidth:1, borderColor:COLORS.border },
  actionActive: { borderColor:COLORS.accent, backgroundColor:COLORS.accentSoft },
  actionIcon:   { fontSize:16, marginBottom:1 },
  actionLbl:    { fontSize:9, color:COLORS.textSecondary, fontWeight:'600' },
  actionCost:   { fontSize:8, color:COLORS.coin, marginTop:1 },

  numpad:       { flexDirection:'row', gap:5, marginTop:8, paddingHorizontal:10 },
  numBtn:       { flex:1, aspectRatio:1, alignItems:'center', justifyContent:'center', borderRadius:RADIUS.sm, backgroundColor:COLORS.bgCard, borderWidth:1.5, borderColor:'rgba(124,106,247,0.35)' },
  numActive:    { backgroundColor:COLORS.accentSoft, borderColor:COLORS.accent },
  numNote:      { borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.1)' },
  numDone:      { borderColor:'transparent', backgroundColor:'rgba(255,255,255,0.02)' },
  numText:      { fontSize:SW<380?18:22, fontWeight:'800', color:COLORS.textPrimary },
  numTextDone:  { color:COLORS.textMuted, textDecorationLine:'line-through' },
});

const m = StyleSheet.create({
  overlay:     { flex:1, backgroundColor:'rgba(0,0,0,0.8)', alignItems:'center', justifyContent:'center', padding:24 },
  card:        { backgroundColor:COLORS.bgCard, borderRadius:RADIUS.xxl, borderWidth:1.5, borderColor:COLORS.accentBorder, padding:28, width:'100%', maxWidth:360, alignItems:'center' },
  emoji:       { fontSize:56, marginBottom:8 },
  title:       { fontSize:FONTS.xl, fontWeight:'800', color:COLORS.textPrimary, marginBottom:8 },
  sub:         { fontSize:FONTS.sm, color:COLORS.textSecondary, textAlign:'center', marginBottom:8 },
  coins:       { fontSize:FONTS.lg, color:COLORS.coin, fontWeight:'700', marginBottom:16 },
  continueBtn: { width:'100%', borderRadius:RADIUS.md, overflow:'hidden', marginBottom:10 },
  btnGrad:     { paddingVertical:14, alignItems:'center' },
  btnText:     { color:'#fff', fontSize:FONTS.md, fontWeight:'700' },
  quitBtn:     { padding:10 },
  quitText:    { fontSize:FONTS.sm, color:COLORS.textMuted },
});
