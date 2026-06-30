import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { BannerAd } from '../components/UI';

const CATEGORIES = [
  { id:'all',    icon:'🎮', key:'allGames' },
  { id:'puzzle', icon:'🧩', key:'puzzle' },
  { id:'word',   icon:'🔤', key:'word' },
  { id:'memory', icon:'🃏', key:'memory' },
  { id:'multi',  icon:'👥', label:'2 kishi' },
];

const GAMES = [
  { id:'sudoku',    nameKey:'sudoku',     icon:'🔢', color:'#5a4fcf', cat:'puzzle', screen:'Sudoku',     desc:"Raqamlarni to'g'ri joylashtir" },
  { id:'game2048',  nameKey:'game2048',   icon:'🟪', color:'#f59e0b', cat:'puzzle', screen:'Game2048',   desc:"2048 ga yetkazish uchun katak qo'sh" },
  { id:'puzzle15',  nameKey:'15-Puzzle',  icon:'🔀', color:'#8b5cf6', cat:'puzzle', screen:'Puzzle15',   desc:'15 ta katak tartibini to\'g\'irla', noKey:true },
  { id:'wordsearch',nameKey:"So'z izlash",icon:'🔍', color:'#06b6d4', cat:'word',   screen:'WordSearch', desc:"Harflar ichidan so'zlarni topib chiqing", noKey:true },
  { id:'wordconnect',nameKey:"Harf doirasi",icon:'🔤', color:'#ec4899', cat:'word', screen:'WordConnect', desc:"Harflarni ulab so'z hosil qiling", noKey:true },
  { id:'mergeblocks',nameKey:"Merge Blocks",icon:'🟧', color:'#f43f5e', cat:'puzzle', screen:'MergeBlocks', desc:"Bir xil sonlarni birlashtiring", noKey:true },
  { id:'word',      nameKey:'wordGame',   icon:'🔤', color:'#0ea5e9', cat:'word',   screen:'Word',       desc:'Yashirin sozni top (Wordle)' },
  { id:'memory',    nameKey:'memoryGame', icon:'🃏', color:'#10b981', cat:'memory', screen:'Memory',     desc:'Juftliklarni eslab qol' },
  { id:'tictactoe', nameKey:'X va O',     icon:'⭕', color:'#ef4444', cat:'multi',  screen:'TicTacToe',  desc:"X va O o'yini — bot yoki do'sting bilan", noKey:true },
];

export default function GamesScreen({ navigation }) {
  const { t } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const filtered = activeCategory==='all' ? GAMES : GAMES.filter(g=>g.cat===activeCategory);

  const openGame = (g) => {
    navigation.navigate('Difficulty', {
      gameIcon: g.icon,
      gameName: g.noKey ? g.nameKey : t(g.nameKey),
      screenName: g.screen,
    });
  };

  return (
    <View style={s.container}>
      <BannerAd />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabBar} contentContainerStyle={s.tabContent}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity key={cat.id} style={[s.tab, activeCategory===cat.id && s.tabActive]}
            onPress={() => setActiveCategory(cat.id)} activeOpacity={0.8}>
            <Text style={s.tabIcon}>{cat.icon}</Text>
            <Text style={[s.tabLabel, activeCategory===cat.id && s.tabLabelActive]}>
              {cat.label || t(cat.key)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.list}>
        {filtered.map(g => (
          <TouchableOpacity key={g.id} style={s.gameCard} onPress={() => openGame(g)} activeOpacity={0.85}>
            <View style={[s.iconWrap, { backgroundColor:g.color+'22' }]}>
              <Text style={s.gameIcon}>{g.icon}</Text>
            </View>
            <View style={s.gameInfo}>
              <Text style={s.gameName}>{g.noKey ? g.nameKey : t(g.nameKey)}</Text>
              <Text style={s.gameDesc}>{g.desc}</Text>
            </View>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        <View style={{ height:24 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex:1, backgroundColor:COLORS.bg },
  tabBar:         { maxHeight:58, borderBottomWidth:1, borderColor:COLORS.border },
  tabContent:     { paddingHorizontal:12, paddingVertical:10, gap:8, alignItems:'center' },
  tab:            { flexDirection:'row', alignItems:'center', gap:6, paddingHorizontal:14, paddingVertical:6, borderRadius:20, backgroundColor:COLORS.bgElevated, borderWidth:1.5, borderColor:'transparent' },
  tabActive:      { borderColor:COLORS.accent, backgroundColor:COLORS.accentSoft },
  tabIcon:        { fontSize:15 },
  tabLabel:       { fontSize:FONTS.sm, color:COLORS.textSecondary, fontWeight:'600' },
  tabLabelActive: { color:COLORS.accent },
  list:           { padding:16, gap:10 },
  gameCard:       { flexDirection:'row', alignItems:'center', gap:14, backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, padding:14, borderWidth:1, borderColor:COLORS.border },
  iconWrap:       { width:50, height:50, borderRadius:RADIUS.md, alignItems:'center', justifyContent:'center' },
  gameIcon:       { fontSize:26 },
  gameInfo:       { flex:1 },
  gameName:       { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  gameDesc:       { fontSize:FONTS.sm, color:COLORS.textSecondary, marginTop:2 },
  arrow:          { fontSize:22, color:COLORS.textMuted },
});
