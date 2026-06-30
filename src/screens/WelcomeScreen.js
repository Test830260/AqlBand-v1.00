import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { AVATARS, randomNickname } from '../utils/storage';
import { useApp } from '../utils/AppContext';

export default function WelcomeScreen({ onDone }) {
  const { t, updateUser, user } = useApp();
  const [nick, setNick]       = useState(user?.nickname || randomNickname());
  const [avatar, setAvatar]   = useState(user?.avatar || '🧠');

  const handleStart = async () => {
    await updateUser({ nickname: nick.trim() || randomNickname(), avatar, firstTime: false });
    onDone();
  };

  return (
    <LinearGradient colors={['#0a0a0f','#12101e','#0a0a0f']} style={s.bg}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.inner}>
        <Text style={s.logo}>AqlBand</Text>
        <Text style={s.sub}>{t('tagline')}</Text>

        <View style={s.card}>
          <Text style={s.sectionTitle}>{t('chooseAvatar')}</Text>
          <View style={s.avatarGrid}>
            {AVATARS.map(a => (
              <TouchableOpacity key={a} style={[s.avatarBtn, avatar === a && s.avatarSelected]}
                onPress={() => setAvatar(a)}>
                <Text style={s.avatarEmoji}>{a}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.sectionTitle}>{t('username')}</Text>
          <View style={s.inputRow}>
            <TextInput
              style={s.input}
              value={nick}
              onChangeText={setNick}
              maxLength={20}
              placeholderTextColor={COLORS.textMuted}
              selectionColor={COLORS.accent}
            />
            <TouchableOpacity onPress={() => setNick(randomNickname())} style={s.diceBtn}>
              <Text style={s.diceText}>🎲</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={s.startBtn} onPress={handleStart} activeOpacity={0.85}>
            <LinearGradient colors={['#5a4fcf','#7c6af7']} style={s.startGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={s.startText}>{t('getStarted')} →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  bg:    { flex:1 },
  inner: { flex:1, alignItems:'center', justifyContent:'center', padding:24 },
  logo:  { fontSize:42, fontWeight:'900', color:COLORS.accent, letterSpacing:2, marginBottom:6 },
  sub:   { fontSize:FONTS.sm, color:COLORS.textSecondary, marginBottom:36, letterSpacing:1 },
  card:  { backgroundColor:COLORS.bgCard, borderRadius:RADIUS.xl, borderWidth:1, borderColor:COLORS.border, padding:24, width:'100%', maxWidth:400 },

  sectionTitle: { fontSize:FONTS.sm, color:COLORS.textSecondary, fontWeight:'600', letterSpacing:1, textTransform:'uppercase', marginBottom:12, marginTop:8 },

  avatarGrid:   { flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:20 },
  avatarBtn:    { width:44, height:44, borderRadius:12, backgroundColor:COLORS.bgElevated, alignItems:'center', justifyContent:'center', borderWidth:1.5, borderColor:'transparent' },
  avatarSelected:{ borderColor:COLORS.accent, backgroundColor:COLORS.accentSoft },
  avatarEmoji:  { fontSize:22 },

  inputRow: { flexDirection:'row', gap:8, marginBottom:20 },
  input:    { flex:1, backgroundColor:COLORS.bgInput, borderRadius:RADIUS.md, borderWidth:1, borderColor:COLORS.border, paddingHorizontal:14, paddingVertical:12, fontSize:FONTS.md, color:COLORS.textPrimary },
  diceBtn:  { backgroundColor:COLORS.bgElevated, borderRadius:RADIUS.md, width:46, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:COLORS.border },
  diceText: { fontSize:20 },

  startBtn:  { borderRadius:RADIUS.md, overflow:'hidden' },
  startGrad: { paddingVertical:15, alignItems:'center' },
  startText: { color:'#fff', fontSize:FONTS.md, fontWeight:'700', letterSpacing:0.5 },
});
