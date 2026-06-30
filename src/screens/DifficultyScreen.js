import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { Button } from '../components/UI';

const LEVELS = [
  { key:'easy',   icon:'🟢', color:'#4ade80', label:'Oson' },
  { key:'medium', icon:'🟡', color:'#fbbf24', label:"O'rta" },
  { key:'hard',   icon:'🔴', color:'#f87171', label:'Qiyin' },
];

const MULTIPLAYER_GAMES = ['TicTacToe'];

export default function DifficultyScreen({ route, navigation }) {
  const { gameIcon, gameName, screenName } = route.params;
  const { t } = useApp();
  const [selected, setSelected] = useState('easy');
  const isMultiplayer = MULTIPLAYER_GAMES.includes(screenName);

  const startGame = (vsBot) => {
    navigation.navigate(screenName, { difficulty: selected, vsBot });
  };

  return (
    <LinearGradient colors={['#0a0a0f','#12101e','#0a0a0f']} style={s.bg}>
      <View style={s.card}>
        <Text style={s.icon}>{gameIcon}</Text>
        <Text style={s.title}>{gameName}</Text>
        <Text style={s.subtitle}>{t('selectDifficulty')}</Text>

        {LEVELS.map(lv => (
          <TouchableOpacity key={lv.key}
            style={[s.levelBtn, selected===lv.key && {borderColor:lv.color, backgroundColor:lv.color+'18'}]}
            onPress={() => setSelected(lv.key)} activeOpacity={0.8}>
            <Text style={s.levelIcon}>{lv.icon}</Text>
            <Text style={[s.levelLabel, selected===lv.key && {color:lv.color}]}>{lv.label}</Text>
          </TouchableOpacity>
        ))}

        {isMultiplayer ? (
          <View style={s.multiRow}>
            <TouchableOpacity style={s.multiBtn} onPress={() => startGame(true)}>
              <LinearGradient colors={['#5a4fcf','#7c6af7']} style={s.multiBtnGrad}>
                <Text style={s.multiBtnIcon}>🤖</Text>
                <Text style={s.multiBtnText}>Bot bilan</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={s.multiBtn} onPress={() => startGame(false)}>
              <LinearGradient colors={['#059669','#10b981']} style={s.multiBtnGrad}>
                <Text style={s.multiBtnIcon}>👥</Text>
                <Text style={s.multiBtnText}>Do'stim bilan</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <Button label={`${t('start')} →`} gradient onPress={() => startGame(true)} style={s.startBtn} />
        )}

        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>← {t('backToMenu')}</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  bg:          { flex:1, alignItems:'center', justifyContent:'center', padding:24 },
  card:        { backgroundColor:COLORS.bgCard, borderRadius:RADIUS.xxl, borderWidth:1, borderColor:COLORS.border, padding:28, width:'100%', maxWidth:400, alignItems:'center' },
  icon:        { fontSize:56, marginBottom:10 },
  title:       { fontSize:FONTS.xxl, fontWeight:'800', color:COLORS.textPrimary, marginBottom:4 },
  subtitle:    { fontSize:FONTS.md, color:COLORS.textSecondary, marginBottom:24 },
  levelBtn:    { flexDirection:'row', alignItems:'center', gap:12, width:'100%', padding:16, borderRadius:RADIUS.lg, borderWidth:1.5, borderColor:COLORS.border, backgroundColor:COLORS.bgElevated, marginBottom:10 },
  levelIcon:   { fontSize:22 },
  levelLabel:  { fontSize:FONTS.lg, fontWeight:'700', color:COLORS.textSecondary },
  startBtn:    { width:'100%', marginTop:10 },
  multiRow:    { flexDirection:'row', gap:10, width:'100%', marginTop:10 },
  multiBtn:    { flex:1, borderRadius:RADIUS.md, overflow:'hidden' },
  multiBtnGrad:{ paddingVertical:14, alignItems:'center', gap:4 },
  multiBtnIcon:{ fontSize:22 },
  multiBtnText:{ color:'#fff', fontSize:FONTS.sm, fontWeight:'700' },
  backBtn:     { marginTop:12, padding:8 },
  backText:    { fontSize:FONTS.sm, color:COLORS.textMuted },
});
