import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { GlassCard, Eyebrow } from './components';

/** Ayarlar > Görünüm: tema seçici (Adaçayı varsayılan). */
export default function ThemePicker() {
  const { themes, themeId, setThemeId, palette, fonts } = useTheme();
  return (
    <GlassCard>
      <Eyebrow>Görünüm</Eyebrow>
      <Text style={{ color: palette.ink, fontFamily: fonts.displayBold, fontSize: 22, marginTop: 4 }}>Tema seç</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        {themes.map((t) => {
          const active = t.id === themeId;
          return (
            <TouchableOpacity
              key={t.id}
              activeOpacity={0.85}
              onPress={() => setThemeId(t.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${t.name} teması`}
              style={{
                flex: 1,
                alignItems: 'center',
                padding: 10,
                borderRadius: 18,
                backgroundColor: active ? palette.surface : palette.glass,
                borderWidth: active ? 2 : 1,
                borderColor: active ? palette.ink : palette.glassBorder,
              }}
            >
              <View style={{ flexDirection: 'row' }}>
                {t.swatch.map((c, i) => (
                  <View
                    key={i}
                    style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c, marginLeft: i ? -6 : 0, borderWidth: 1.5, borderColor: palette.surface }}
                  />
                ))}
              </View>
              <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 11, marginTop: 8, textAlign: 'center' }}>{t.name}</Text>
              {active && <Ionicons name="checkmark-circle" size={16} color={palette.ink} style={{ marginTop: 4 }} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </GlassCard>
  );
}
