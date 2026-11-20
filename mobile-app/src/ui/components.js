import React, { useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, Pressable, TextInput, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import MeshBackground from './MeshBackground';

/** Mesh zeminli, güvenli alanlı ekran kabı. */
export function Screen({ children, style, padded = true }) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: palette.base }]}>
      <StatusBar barStyle="dark-content" />
      <MeshBackground />
      <View style={[{ flex: 1, paddingTop: insets.top + 8, paddingHorizontal: padded ? 20 : 0 }, style]}>{children}</View>
    </View>
  );
}

/** Cam yüzey: yarı saydam beyaz + ince çerçeve. */
export function GlassCard({ children, style, strong = false }) {
  const { palette } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: strong ? palette.cardBackground : palette.glass,
          borderColor: palette.glassBorder,
          borderWidth: 1,
          borderRadius: radius.card,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Serif ekran başlığı. */
export function Heading({ children, size = 34, italic = false, style, ...rest }) {
  const { palette, fonts } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          color: palette.ink,
          fontFamily: italic ? fonts.displayItalic : fonts.display,
          fontSize: size,
          lineHeight: size * 1.05,
          letterSpacing: -0.3,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** Gövde metni. variant: body | mute | bold | small */
export function AppText({ children, variant = 'body', style, ...rest }) {
  const { palette, fonts } = useTheme();
  const base = {
    body: { fontFamily: fonts.body, fontSize: 15, color: palette.ink, lineHeight: 22 },
    bold: { fontFamily: fonts.bodyBold, fontSize: 15, color: palette.ink },
    mute: { fontFamily: fonts.body, fontSize: 14, color: palette.mute, lineHeight: 20 },
    small: { fontFamily: fonts.bodyMedium, fontSize: 12, color: palette.mute },
  }[variant];
  return (
    <Text {...rest} style={[base, style]}>
      {children}
    </Text>
  );
}

/** Küçük, büyük harfli üst başlık. */
export function Eyebrow({ children, style }) {
  const { palette, fonts } = useTheme();
  return (
    <Text
      style={[
        { fontFamily: fonts.bodySemi, fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: palette.mute },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** Hap şeklinde ana buton. variant: primary | accent | glass */
export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style, icon }) {
  const { palette, fonts } = useTheme();
  const v = {
    primary: { bg: palette.cta, fg: palette.ctaText, border: 'transparent' },
    accent: { bg: palette.acc, fg: palette.accText, border: 'transparent' },
    glass: { bg: palette.glass, fg: palette.ink, border: palette.glassBorder },
  }[variant];
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        {
          height: 52,
          borderRadius: radius.pill,
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon}
          <Text style={{ color: v.fg, fontFamily: fonts.bodyBold, fontSize: 15 }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

/** Küçük etiket. tone: default | accent | dark */
export function Chip({ label, tone = 'default', style }) {
  const { palette, fonts } = useTheme();
  const t = {
    default: { bg: palette.chip, fg: palette.ink },
    accent: { bg: palette.acc, fg: palette.accText },
    dark: { bg: palette.cta, fg: palette.ctaText },
  }[tone];
  return (
    <View
      style={[
        { backgroundColor: t.bg, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, borderColor: palette.glassBorder, borderWidth: 1 },
        style,
      ]}
    >
      <Text style={{ color: t.fg, fontFamily: fonts.bodySemi, fontSize: 11 }}>{label}</Text>
    </View>
  );
}

/**
 * Cam görünümlü giriş alanı.
 * - Hapın tamamına dokunmak input'u odaklar (Pressable + TextInput flex:1).
 * - React 19'da `ref` sıradan bir prop'tur (forwardRef gerekmez); verilen ref
 *   doğrudan TextInput'a bağlanır. onSubmitEditing, returnKeyType, blurOnSubmit vb.
 *   tüm prop'lar açıkça TextInput'a iletilir.
 * - accessibilityLabel verilmezse placeholder kullanılır.
 */
export function Field({ style, inputStyle, accessibilityLabel, ref, ...props }) {
  const { palette, fonts } = useTheme();
  const innerRef = useRef(null);
  const setRef = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  return (
    <Pressable
      accessible={false}
      onPress={() => innerRef.current?.focus()}
      style={[
        {
          height: 52,
          borderRadius: radius.pill,
          backgroundColor: palette.glass,
          borderColor: palette.glassBorder,
          borderWidth: 1,
          paddingHorizontal: 20,
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <TextInput
        placeholderTextColor={palette.mute}
        {...props}
        ref={setRef}
        accessibilityLabel={accessibilityLabel ?? props.placeholder}
        style={[{ flex: 1, color: palette.ink, fontFamily: fonts.body, fontSize: 15, padding: 0 }, inputStyle]}
      />
    </Pressable>
  );
}

/** Etiketli ilerleme çubuğu (skor dökümü için). value: 0-100 */
export function ScoreBar({ label, value }) {
  const { palette, fonts } = useTheme();
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 12 }}>{label}</Text>
        <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 12 }}>{v}</Text>
      </View>
      <View style={{ height: 7, borderRadius: 9, backgroundColor: palette.glassBorder, marginTop: 5, overflow: 'hidden' }}>
        <View style={{ width: `${v}%`, height: '100%', borderRadius: 9, backgroundColor: palette.ink }} />
      </View>
    </View>
  );
}

/**
 * Cam yuvarlak ikon düğmesi (geri, kapat vb.).
 * accessibilityLabel NEREDEYSE ZORUNLU: ikon-only düğme, etiketsiz ekran okuyucuda anlamsızdır.
 * Görünüm `size` kadar kalır; dokunma hedefi hitSlop ile en az 44px'e tamamlanır.
 */
export function IconBubble({ children, onPress, size = 38, style, accessibilityLabel, hitSlop }) {
  const { palette } = useTheme();
  if (__DEV__ && !accessibilityLabel) {
    console.warn('IconBubble: accessibilityLabel eksik (ikon düğmeler etiketlenmeli).');
  }
  const slop = Math.max(8, Math.ceil((44 - size) / 2));
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop ?? { top: slop, bottom: slop, left: slop, right: slop }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.glass,
          borderColor: palette.glassBorder,
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {children}
    </TouchableOpacity>
  );
}

export const uiStyles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
