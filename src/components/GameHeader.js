import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';

export default function GameHeader({ title, badge, timer, xp, onBack }) {
  return (
    <LinearGradient colors={['#12101e','#0a0a0f']} style={s.header}>
      <TouchableOpacity onPress={onBack} style={s.backBtn}>
        <Text style={s.backTxt}>←</Text>
      </TouchableOpacity>
      <View style={s.center}>
        <Text style={s.title}>{title}</Text>
        {badge ? <View style={s.badge}><Text style={s.badgeTxt}>{badge}</Text></View> : null}
      </View>
      <View style={s.right}>
        {timer !== undefined && <Text style={s.timer}>{timer}</Text>}
        {xp !== undefined && <Text style={s.xp}>⚡ {xp} XP</Text>}
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  header:  { width:'100%', flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:16, paddingTop:48, paddingBottom:10 },
  backBtn: { width:36, height:36, alignItems:'center', justifyContent:'center' },
  backTxt: { fontSize:22, color:COLORS.textSecondary },
  center:  { alignItems:'center', flex:1 },
  title:   { fontSize:FONTS.lg, fontWeight:'800', color:COLORS.textPrimary },
  badge:   { backgroundColor:COLORS.accentSoft, borderRadius:10, paddingHorizontal:10, paddingVertical:2, marginTop:2 },
  badgeTxt:{ fontSize:FONTS.xs, color:COLORS.accent, fontWeight:'700' },
  right:   { alignItems:'flex-end', width:80 },
  timer:   { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },
  xp:      { fontSize:FONTS.xs, color:COLORS.accent, marginTop:2 },
});
