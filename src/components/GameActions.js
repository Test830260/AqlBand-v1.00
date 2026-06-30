import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../utils/theme';

export default function GameActions({ actions }) {
  return (
    <View style={s.row}>
      {actions.map((action, i) => (
        <TouchableOpacity key={i}
          style={[s.btn, action.active && s.btnActive, action.disabled && s.btnDisabled]}
          onPress={action.disabled ? null : action.onPress}
          activeOpacity={action.disabled ? 1 : 0.8}>
          <Text style={s.icon}>{action.icon}</Text>
          <Text style={[s.label, action.active && { color: COLORS.accent }]}>
            {action.label}
          </Text>
          {action.cost !== undefined && (
            <View style={s.costBadge}>
              <Text style={s.costTxt}>{action.cost}🪙</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row:        { flexDirection:'row', gap:6, paddingHorizontal:10, marginTop:10 },
  btn:        { flex:1, alignItems:'center', paddingVertical:10, borderRadius:RADIUS.md, backgroundColor:COLORS.bgCard, borderWidth:1, borderColor:COLORS.border },
  btnActive:  { borderColor:COLORS.accent, backgroundColor:COLORS.accentSoft },
  btnDisabled:{ opacity:0.4 },
  icon:       { fontSize:18, marginBottom:2 },
  label:      { fontSize:9, color:COLORS.textSecondary, fontWeight:'600', textAlign:'center' },
  costBadge:  { backgroundColor:COLORS.bgElevated, borderRadius:8, paddingHorizontal:5, paddingVertical:1, marginTop:2 },
  costTxt:    { fontSize:8, color:COLORS.coin },
});
