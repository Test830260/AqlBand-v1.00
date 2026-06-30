import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Modal, Alert, Linking } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useApp } from '../utils/AppContext';
import { Card, Toggle, Divider, Button } from '../components/UI';
import { LANGUAGES } from '../utils/i18n';

export default function SettingsScreen() {
  const { settings, t, updateSettings } = useApp();
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  const sendFeedback = async () => {
    if (!feedback.trim()) return;
    setSending(true);
    try {
      const subject = encodeURIComponent('AqlBand Feedback');
      const body = encodeURIComponent(feedback.trim());
      await Linking.openURL(`mailto:AqlBand@gmail.com?subject=${subject}&body=${body}`);
      setFeedback('');
      setFeedbackModal(false);
      Alert.alert('', t('feedbackSent'));
    } catch {
      Alert.alert('', t('feedbackError'));
    } finally {
      setSending(false);
    }
  };

  if (!settings) return null;

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Language */}
        <Text style={s.section}>{t('language')}</Text>
        <Card>
          {LANGUAGES.map((lang, i) => (
            <View key={lang.code}>
              {i > 0 && <Divider style={{ marginVertical: 8 }} />}
              <TouchableOpacity style={s.row} onPress={() => updateSettings({ language: lang.code })}>
                <Text style={s.rowIcon}>{lang.flag}</Text>
                <Text style={s.rowLabel}>{lang.label}</Text>
                <View style={[s.radio, settings.language === lang.code && s.radioActive]}>
                  {settings.language === lang.code && <View style={s.radioDot} />}
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </Card>

        {/* Sound & Vibration */}
        <Text style={s.section}>Qurilma</Text>
        <Card>
          <View style={s.row}>
            <Text style={s.rowIcon}>🔊</Text>
            <Text style={s.rowLabel}>{t('sound')}</Text>
            <Toggle value={settings.sound} onToggle={() => updateSettings({ sound: !settings.sound })} />
          </View>
          <Divider style={{ marginVertical: 8 }} />
          <View style={s.row}>
            <Text style={s.rowIcon}>📳</Text>
            <Text style={s.rowLabel}>{t('vibration')}</Text>
            <Toggle value={settings.vibration} onToggle={() => updateSettings({ vibration: !settings.vibration })} />
          </View>
          <Divider style={{ marginVertical: 8 }} />
          <View style={s.row}>
            <Text style={s.rowIcon}>🔔</Text>
            <Text style={s.rowLabel}>{t('notifications')}</Text>
            <Toggle value={settings.notifications} onToggle={() => updateSettings({ notifications: !settings.notifications })} />
          </View>
        </Card>

        {/* Contact */}
        <Text style={s.section}>{t('contactUs')}</Text>
        <Card>
          <TouchableOpacity style={s.row} onPress={() => setFeedbackModal(true)}>
            <Text style={s.rowIcon}>✉️</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>{t('sendFeedback')}</Text>
              <Text style={s.rowSub}>{t('contactDesc')}</Text>
            </View>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
          <Divider style={{ marginVertical: 8 }} />
          <TouchableOpacity style={s.row} onPress={() => Linking.openURL('mailto:AqlBand@gmail.com')}>
            <Text style={s.rowIcon}>📧</Text>
            <Text style={s.rowLabel}>AqlBand@gmail.com</Text>
          </TouchableOpacity>
        </Card>

        {/* About */}
        <Text style={s.section}>{t('about')}</Text>
        <Card>
          <Text style={s.aboutText}>{t('aboutText')}</Text>
          <Divider style={{ marginVertical: 12 }} />
          <View style={s.row}>
            <Text style={s.rowLabel}>{t('appVersion')}</Text>
            <Text style={s.versionText}>1.0.0</Text>
          </View>
        </Card>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Feedback Modal */}
      <Modal visible={feedbackModal} transparent animationType="slide" onRequestClose={() => setFeedbackModal(false)}>
        <View style={m.overlay}>
          <View style={m.sheet}>
            <Text style={m.title}>{t('sendFeedback')}</Text>
            <TextInput
              style={m.input}
              value={feedback}
              onChangeText={setFeedback}
              placeholder={t('feedbackPlaceholder')}
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              selectionColor={COLORS.accent}
            />
            <View style={m.btnRow}>
              <Button label={t('cancel')} onPress={() => setFeedbackModal(false)} style={{ flex: 1 }} />
              <Button label={sending ? '...' : t('send')} gradient onPress={sendFeedback} style={{ flex: 1 }} disabled={sending} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll:    { padding: 16 },
  section:   { fontSize: FONTS.sm, color: COLORS.textSecondary, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 20, marginBottom: 10 },
  row:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon:   { fontSize: 20, width: 28, textAlign: 'center' },
  rowLabel:  { flex: 1, fontSize: FONTS.md, color: COLORS.textPrimary, fontWeight: '500' },
  rowSub:    { fontSize: FONTS.xs, color: COLORS.textMuted, marginTop: 2 },
  arrow:     { fontSize: 22, color: COLORS.textMuted },
  radio:     { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.textMuted, alignItems: 'center', justifyContent: 'center' },
  radioActive:{ borderColor: COLORS.accent },
  radioDot:  { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.accent },
  aboutText: { fontSize: FONTS.sm, color: COLORS.textSecondary, lineHeight: 20 },
  versionText:{ fontSize: FONTS.md, color: COLORS.textMuted, fontWeight: '600' },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet:   { backgroundColor: COLORS.bgCard, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, borderTopWidth: 1, borderColor: COLORS.border },
  title:   { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16, textAlign: 'center' },
  input:   { backgroundColor: COLORS.bgInput, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, padding: 14, fontSize: FONTS.md, color: COLORS.textPrimary, minHeight: 120, marginBottom: 16 },
  btnRow:  { flexDirection: 'row', gap: 10 },
});
