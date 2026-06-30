import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Header({ title, left, right }) {
  return (
    <View style={hdr.row}>
      <View style={hdr.side}>{left}</View>
      <Text style={hdr.title}>{title}</Text>
      <View style={hdr.side}>{right}</View>
    </View>
  );
}
const hdr = StyleSheet.create({
  row:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:16, paddingVertical:12 },
  title: { fontSize:FONTS.lg, fontWeight:'700', color:COLORS.textPrimary, flex:1, textAlign:'center' },
  side:  { width:60, alignItems:'flex-start' },
});

export function Card({ children, style }) {
  return <View style={[card.box, style]}>{children}</View>;
}
const card = StyleSheet.create({
  box: { backgroundColor:COLORS.bgCard, borderRadius:RADIUS.lg, borderWidth:1, borderColor:COLORS.border, padding:16 },
});

export function Button({ label, onPress, gradient, style, textStyle, disabled }) {
  if (gradient) {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.85} style={[btn.wrap, style]}>
        <LinearGradient colors={['#5a4fcf','#7c6af7']} style={btn.grad} start={{x:0,y:0}} end={{x:1,y:0}}>
          <Text style={[btn.txt, textStyle]}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8}
      style={[btn.outline, disabled && btn.disabled, style]}>
      <Text style={[btn.outlineTxt, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}
const btn = StyleSheet.create({
  wrap:       { borderRadius:RADIUS.md, overflow:'hidden' },
  grad:       { paddingVertical:14, paddingHorizontal:24, alignItems:'center' },
  txt:        { color:'#fff', fontSize:FONTS.md, fontWeight:'700', letterSpacing:0.5 },
  outline:    { borderRadius:RADIUS.md, borderWidth:1.5, borderColor:COLORS.accentBorder, paddingVertical:13, alignItems:'center' },
  outlineTxt: { color:COLORS.accent, fontSize:FONTS.md, fontWeight:'600' },
  disabled:   { opacity:0.4 },
});

export function CoinBadge({ amount, size = 'md' }) {
  const fs = size === 'sm' ? FONTS.sm : FONTS.md;
  return (
    <View style={cb.row}>
      <Text style={[cb.icon, { fontSize:fs }]}>🪙</Text>
      <Text style={[cb.text, { fontSize:fs }]}>{amount}</Text>
    </View>
  );
}
const cb = StyleSheet.create({
  row:  { flexDirection:'row', alignItems:'center', gap:3 },
  text: { color:COLORS.coin, fontWeight:'700' },
});

export function XPBar({ currentXP, xpToNext, level }) {
  const pct = Math.min(1, currentXP / xpToNext);
  return (
    <View style={xp.wrap}>
      <View style={xp.track}>
        <View style={[xp.fill, { width:`${pct*100}%` }]} />
      </View>
      <Text style={xp.label}>LV {level}  •  {currentXP}/{xpToNext} XP</Text>
    </View>
  );
}
const xp = StyleSheet.create({
  wrap:  { gap:4 },
  track: { height:6, backgroundColor:COLORS.bgElevated, borderRadius:3, overflow:'hidden' },
  fill:  { height:'100%', backgroundColor:COLORS.accent, borderRadius:3 },
  label: { fontSize:FONTS.xs, color:COLORS.textMuted, textAlign:'right' },
});

export function StatBox({ label, value, icon }) {
  return (
    <View style={sb.box}>
      {icon ? <Text style={sb.icon}>{icon}</Text> : null}
      <Text style={sb.val}>{value}</Text>
      <Text style={sb.lbl}>{label}</Text>
    </View>
  );
}
const sb = StyleSheet.create({
  box:  { alignItems:'center', flex:1 },
  icon: { fontSize:18, marginBottom:2 },
  val:  { fontSize:FONTS.xl, fontWeight:'700', color:COLORS.accent },
  lbl:  { fontSize:FONTS.xs, color:COLORS.textMuted, marginTop:2, textAlign:'center' },
});

export function Loading() {
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:COLORS.bg }}>
      <ActivityIndicator color={COLORS.accent} size="large" />
    </View>
  );
}

export function Divider({ style }) {
  return <View style={[{ height:1, backgroundColor:COLORS.border, marginVertical:12 }, style]} />;
}

export function Toggle({ value, onToggle }) {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.8}
      style={[tg.track, value && tg.on]}>
      <View style={[tg.thumb, value && tg.thumbOn]} />
    </TouchableOpacity>
  );
}
const tg = StyleSheet.create({
  track:   { width:48, height:26, borderRadius:13, backgroundColor:COLORS.bgElevated, padding:2, justifyContent:'center' },
  on:      { backgroundColor:COLORS.accent },
  thumb:   { width:22, height:22, borderRadius:11, backgroundColor:COLORS.textMuted },
  thumbOn: { backgroundColor:'#fff', alignSelf:'flex-end' },
});

export function BannerAd() {
  return (
    <View style={ad.box}>
      <Text style={ad.text}>📢 Reklama joyi</Text>
    </View>
  );
}
const ad = StyleSheet.create({
  box:  { height:48, backgroundColor:'#111118', alignItems:'center', justifyContent:'center', borderBottomWidth:1, borderColor:COLORS.border },
  text: { color:COLORS.textMuted, fontSize:FONTS.xs },
});
