import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../../utils/theme';
import { useApp } from '../../utils/AppContext';
import { newWordGame, checkGuess, LETTER_STATE_COLORS, KEYBOARD_ROWS, calcWordScore } from './wordLogic';

export default function WordScreen({ route, navigation }) {
  const { difficulty = 'easy' } = route.params || {};
  const { t, settings } = useApp();
  const lang = settings?.language || 'uz';
  const [game, setGame] = useState(() => newWordGame(lang));
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (game.finished) return;
    const id = setInterval(() => setGame(g => ({ ...g, time: g.time + 1 })), 1000);
    return () => clearInterval(id);
  }, [game.finished]);

  // Harf holatlari klaviatura uchun
  const letterStates = {};
  game.guesses.forEach(({ guess, result }) => {
    guess.split('').forEach((ch, i) => {
      const prev = letterStates[ch];
      const cur  = result[i];
      if (!prev || cur === 'correct' || (cur === 'present' && prev === 'absent')) {
        letterStates[ch] = cur;
      }
    });
  });

  const pressKey = (key) => {
    if (game.finished) return;

    if (key === '⌫') {
      setGame(g => ({ ...g, currentGuess: g.currentGuess.slice(0, -1) }));
      return;
    }

    if (key === 'ENTER' || key === '✓') {
      if (game.currentGuess.length < game.word.length) {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        return;
      }
      const result = checkGuess(game.currentGuess, game.word);
      const guesses = [...game.guesses, { guess: game.currentGuess, result }];
      const won = game.currentGuess === game.word;
      const lost = !won && guesses.length >= game.maxGuesses;
      const finished = won || lost;

      setGame(g => ({ ...g, guesses, currentGuess: '', finished, won }));

      if (finished) {
        const score = calcWordScore(guesses.length, game.time, won);
        setTimeout(() => navigation.replace('Result', {
          won, score, time: game.time,
          mistakes: guesses.length - (won ? 1 : 0),
          difficulty, gameId: 'word', gameName: t('wordGame'), screenName: 'Word'
        }), 900);
      }
      return;
    }

    if (game.currentGuess.length >= game.word.length) return;
    setGame(g => ({ ...g, currentGuess: g.currentGuess + key }));
  };

  const wordLen = game.word.length;
  const formatTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  // So'z topish qoidalari
  const rules = lang === 'uz'
    ? ['5 harfli so\'zni 6 urinishda toping', '🟩 To\'g\'ri joy', '🟨 Boshqa joyda bor', '⬛ So\'zda yo\'q']
    : lang === 'ru'
    ? ['Угадайте слово за 6 попыток', '🟩 Верная позиция', '🟨 Есть в слове', '⬛ Нет в слове']
    : ['Guess the 5-letter word in 6 tries', '🟩 Correct spot', '🟨 Wrong spot', '⬛ Not in word'];

  return (
    <View style={s.container}>
      {/* Header */}
      <LinearGradient colors={['#12101e','#0a0a0f']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={s.headerBtn}>✕</Text>
        </TouchableOpacity>
        <Text style={s.title}>{t('wordGame')}</Text>
        <Text style={s.timer}>{formatTime(game.time)}</Text>
      </LinearGradient>

      {/* Qoidalar (faqat birinchi ochilganda) */}
      {game.guesses.length === 0 && game.currentGuess === '' && (
        <View style={s.rulesBox}>
          {rules.map((r, i) => (
            <Text key={i} style={[s.ruleText, i === 0 && { fontWeight: '700', color: COLORS.textPrimary }]}>{r}</Text>
          ))}
        </View>
      )}

      {/* Grid */}
      <View style={[s.grid, shake && s.shake]}>
        {Array.from({ length: game.maxGuesses }).map((_, row) => {
          const guessData = game.guesses[row];
          const isCurrent = row === game.guesses.length && !game.finished;
          return (
            <View key={row} style={s.guessRow}>
              {Array.from({ length: wordLen }).map((_, col) => {
                let letter = '';
                let bg = COLORS.bgElevated;
                let border = COLORS.border;
                let textColor = COLORS.textPrimary;

                if (guessData) {
                  letter = guessData.guess[col] || '';
                  const state = guessData.result[col];
                  bg = LETTER_STATE_COLORS[state] || bg;
                  border = bg;
                  textColor = state === 'absent' ? COLORS.textSecondary : '#fff';
                } else if (isCurrent) {
                  letter = game.currentGuess[col] || '';
                  if (letter) { border = COLORS.accent; bg = COLORS.accentSoft; }
                }

                return (
                  <View key={col} style={[s.letterBox, { backgroundColor: bg, borderColor: border }]}>
                    <Text style={[s.letterText, { color: textColor }]}>{letter}</Text>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>

      {/* Keyboard */}
      <View style={s.keyboard}>
        {(KEYBOARD_ROWS[lang] || KEYBOARD_ROWS.en).map((row, ri) => (
          <View key={ri} style={s.kbRow}>
            {row.map(key => {
              const state = letterStates[key];
              let bg = COLORS.bgCard;
              let textColor = COLORS.textSecondary;
              if (state === 'correct') { bg = LETTER_STATE_COLORS.correct; textColor = '#fff'; }
              else if (state === 'present') { bg = LETTER_STATE_COLORS.present; textColor = '#fff'; }
              else if (state === 'absent') { bg = '#1a1a2a'; textColor = COLORS.textMuted; }
              const isWide = key === 'ENTER' || key === '✓' || key === '⌫';
              return (
                <TouchableOpacity key={key} onPress={() => pressKey(key)}
                  activeOpacity={0.7}
                  style={[s.key, { backgroundColor: bg }, isWide && s.keyWide]}>
                  <Text style={[s.keyText, { color: textColor }]}>
                    {key === 'ENTER' ? '✓' : key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center' },
  header:    { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12 },
  headerBtn: { fontSize: 20, color: COLORS.textSecondary },
  title:     { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.textPrimary },
  timer:     { fontSize: FONTS.md, color: COLORS.textMuted },

  rulesBox:  { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: 14, marginHorizontal: 16, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border, width: '90%' },
  ruleText:  { fontSize: FONTS.sm, color: COLORS.textSecondary, marginBottom: 3 },

  grid:      { marginTop: 8, gap: 6 },
  shake:     { },
  guessRow:  { flexDirection: 'row', gap: 6 },
  letterBox: { width: 52, height: 52, borderRadius: RADIUS.sm, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  letterText:{ fontSize: FONTS.xl, fontWeight: '800' },

  keyboard:  { position: 'absolute', bottom: 16, width: '100%', paddingHorizontal: 4, gap: 6 },
  kbRow:     { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  key:       { minWidth: 32, height: 46, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderWidth: 1, borderColor: COLORS.border },
  keyWide:   { minWidth: 50 },
  keyText:   { fontSize: FONTS.sm, fontWeight: '700' },
});
