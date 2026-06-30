import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Modal, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { XPBar, Card, Button, Divider } from '../components/UI';
import { AVATARS, levelFromXP, getRankTitle } from '../utils/storage';

export default function ProfileScreen() {
  const { user, stats, t, updateUser } = useApp();
  const [editModal, setEditModal] = useState(false);
  const [nick, setNick]   = useState(user?.nickname || '');
  const [avatar, setAvatar] = useState(user?.avatar || '🧠');

  if (!user) return null;

  const { level, currentXP, xpToNext } = levelFromXP(user.xp || 0);
  const rank = getRankTitle(level);
  const winRate = stats?.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;

  const handleSave = async () => {
    if (!nick.trim()) { Alert.alert('', 'Taxallus bo\'sh bo\'lmasin'); return; }
    await updateUser({ nickname: nick.trim(), avatar });
    setEditModal(false);
  };

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Profile hero */}
        <LinearGradient colors={['#1a1730','#0a0a0f']} style={s.hero}>
          <View style={s.avatarCircle}>
            <Text style={s.avatarEmoji}>{user.avatar}</Text>
          </View>
          <Text style={s.nick}>{user.nickname}</Text>
          <Text style={s.rank}>{rank}</Text>

          <View style={s.levelRow}>
            <Text style={s.levelText}>LV {level}</Text>
          </View>
          <View style={s.xpWrap}>
            <XPBar currentXP={currentXP} xpToNext={xpToNext} level={level} />
          </View>

          <TouchableOpacity style={s.editBtn} onPress={() => { setNick(user.nickname); setAvatar(user.avatar); setEditModal(true); }}>
            <Text style={s.editText}>✏️ {t('editProfile')}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Coins */}
        <Card style={s.coinCard}>
          <View style={s.coinRow}>
            <Text style={s.coinIcon}>🪙</Text>
            <View>
              <Text style={s.coinAmount}>{user.coins || 0}</Text>
              <Text style={s.coinLabel}>{t('coins')}</Text>
            </View>
          </View>
        </Card>

        {/* Stats */}
        <Text style={s.section}>{t('statistics')}</Text>
        <Card style={s.statsCard}>
          {[
            { label: t('gamesPlayed'), value: stats?.gamesPlayed || 0, icon:'🎮' },
            { label: t('totalScore'),  value: stats?.totalScore  || 0, icon:'⭐' },
            { label: t('bestStreak'),  value: stats?.bestStreak  || 0, icon:'🔥' },
            { label: t('winRate'),     value: `${winRate}%`,           icon:'🏆' },
          ].map((item, i) => (
            <View key={i}>
              {i > 0 && <Divider style={{ marginVertical:8 }} />}
              <View style={s.statRow}>
                <Text style={s.statIcon}>{item.icon}</Text>
                <Text style={s.statLabel}>{item.label}</Text>
                <Text style={s.statValue}>{item.value}</Text>
              </View>
            </View>
          ))}
        </Card>

        {/* Achievements */}
        <Text style={s.section}>{t('achievements')}</Text>
        <Card>
          <View style={s.achRow}>
            {[
              { icon:'🎯', label:'Birinchi g\'alaba',    done: (stats?.gamesWon||0) >= 1 },
              { icon:'🔥', label:'10 ta o\'yin',         done: (stats?.gamesPlayed||0) >= 10 },
              { icon:'💎', label:'LV 10',                done: level >= 10 },
              { icon:'👑', label:'100 ta g\'alaba',      done: (stats?.gamesWon||0) >= 100 },
            ].map((a, i) => (
              <View key={i} style={[s.achItem, !a.done && s.achLocked]}>
                <Text style={s.achIcon}>{a.done ? a.icon : '🔒'}</Text>
                <Text style={s.achLabel}>{a.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ height:24 }} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={editModal} transparent animationType="slide" onRequestClose={() => setEditModal(false)}>
        <View style={m.overlay}>
          <View style={m.sheet}>
            <Text style={m.title}>{t('editProfile')}</Text>

            <Text style={m.label}>{t('chooseAvatar')}</Text>
            <View style={m.avatarGrid}>
              {AVATARS.map(a => (
                <TouchableOpacity key={a} style={[m.avatarBtn, avatar===a && m.avatarActive]}
                  onPress={() => setAvatar(a)}>
                  <Text style={m.avatarEmoji}>{a}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={m.label}>{t('username')}</Text>
            <TextInput style={m.input} value={nick} onChangeText={setNick}
              maxLength={20} placeholderTextColor={COLORS.textMuted}
              selectionColor={COLORS.accent} />

            <View style={m.btnRow}>
              <Button label={t('cancel')} onPress={() => setEditModal(false)} style={{ flex:1 }} />
              <Button label={t('save')} gradient onPress={handleSave} style={{ flex:1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:COLORS.bg },
  scroll:    { paddingBottom:16 },

  hero:      { alignItems:'center', padding:24, paddingTop:32 },
  avatarCircle:{ width:80, height:80, borderRadius:40, backgroundColor:COLORS.bgElevated, alignItems:'center', justifyContent:'center', borderWidth:2, borderColor:COLORS.accentBorder, marginBottom:12 },
  avatarEmoji: { fontSize:40 },
  nick:      { fontSize:FONTS.xl, fontWeight:'800', color:COLORS.textPrimary },
  rank:      { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'600', marginTop:4, marginBottom:12 },
  levelRow:  { backgroundColor:COLORS.accentSoft, paddingHorizontal:16, paddingVertical:4, borderRadius:20, marginBottom:12 },
  levelText: { fontSize:FONTS.sm, color:COLORS.accent, fontWeight:'700' },
  xpWrap:    { width:'100%', marginBottom:16 },
  editBtn:   { paddingHorizontal:20, paddingVertical:8, borderRadius:20, borderWidth:1, borderColor:COLORS.border },
  editText:  { fontSize:FONTS.sm, color:COLORS.textSecondary },

  coinCard:  { marginHorizontal:16, marginTop:12 },
  coinRow:   { flexDirection:'row', alignItems:'center', gap:16 },
  coinIcon:  { fontSize:40 },
  coinAmount:{ fontSize:FONTS.xxl, fontWeight:'800', color:COLORS.coin },
  coinLabel: { fontSize:FONTS.sm, color:COLORS.textSecondary },

  section:   { fontSize:FONTS.sm, color:COLORS.textSecondary, fontWeight:'700', letterSpacing:0.8, textTransform:'uppercase', marginTop:20, marginBottom:10, paddingHorizontal:16 },
  statsCard: { marginHorizontal:16 },
  statRow:   { flexDirection:'row', alignItems:'center', gap:12 },
  statIcon:  { fontSize:18 },
  statLabel: { flex:1, fontSize:FONTS.md, color:COLORS.textSecondary },
  statValue: { fontSize:FONTS.md, fontWeight:'700', color:COLORS.textPrimary },

  achRow:    { flexDirection:'row', flexWrap:'wrap', gap:10 },
  achItem:   { width:'47%', alignItems:'center', backgroundColor:COLORS.bgElevated, borderRadius:RADIUS.md, padding:12, gap:4 },
  achLocked: { opacity:0.4 },
  achIcon:   { fontSize:28 },
  achLabel:  { fontSize:FONTS.xs, color:COLORS.textSecondary, textAlign:'center' },
});

const m = StyleSheet.create({
  overlay:    { flex:1, backgroundColor:'rgba(0,0,0,0.7)', justifyContent:'flex-end' },
  sheet:      { backgroundColor:COLORS.bgCard, borderTopLeftRadius:24, borderTopRightRadius:24, padding:24, borderTopWidth:1, borderColor:COLORS.border },
  title:      { fontSize:FONTS.lg, fontWeight:'700', color:COLORS.textPrimary, marginBottom:20, textAlign:'center' },
  label:      { fontSize:FONTS.sm, color:COLORS.textSecondary, fontWeight:'600', marginBottom:10, textTransform:'uppercase', letterSpacing:0.8 },
  avatarGrid: { flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:20 },
  avatarBtn:  { width:44, height:44, borderRadius:12, backgroundColor:COLORS.bgElevated, alignItems:'center', justifyContent:'center', borderWidth:1.5, borderColor:'transparent' },
  avatarActive:{ borderColor:COLORS.accent, backgroundColor:COLORS.accentSoft },
  avatarEmoji:{ fontSize:22 },
  input:      { backgroundColor:COLORS.bgInput, borderRadius:RADIUS.md, borderWidth:1, borderColor:COLORS.border, paddingHorizontal:14, paddingVertical:12, fontSize:FONTS.md, color:COLORS.textPrimary, marginBottom:20 },
  btnRow:     { flexDirection:'row', gap:10 },
});
