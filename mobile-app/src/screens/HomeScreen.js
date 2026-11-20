import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TAB_BAR_INSET } from '../ui/layout';
import {
  View, Text, StyleSheet, ScrollView, useWindowDimensions,
  TouchableOpacity, Image, Modal
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Button, Owi } from '../ui';
import { motivationQuotes, bannerData, rehberData, articles } from '../data/home';

const BANNER_INTERVAL_MS = 4000;

/** Makale gövdesi: düz string ya da (string | {bold} | {italic}) parça dizisi. */
const RichBody = ({ body, fonts }) => {
  if (!Array.isArray(body)) return body;
  return body.map((part, i) => {
    if (typeof part === 'string') return part;
    if (part.bold) return <Text key={i} style={{ fontFamily: fonts.bodyBold }}>{part.bold}</Text>;
    if (part.italic) return <Text key={i} style={{ fontStyle: 'italic' }}>{part.italic}</Text>;
    return null;
  });
};

// ─── ANA EKRAN ────────────────────────────────────────────────────────────────
const HomeScreen = () => {
  const { palette, fonts } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const styles = useMemo(() => makeStyles(palette, fonts, width), [palette, fonts, width]);
  const scrollRef = useRef(null);
  const indexRef = useRef(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Sekme odakta değilken, makale modalı açıkken veya kullanıcı sürüklerken otomatik kaydırma durur.
  const paused = !isFocused || selectedContent !== null || dragging;

  useEffect(() => {
    if (paused) return undefined;
    const interval = setInterval(() => {
      const nextIndex = (indexRef.current + 1) % bannerData.length;
      indexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    }, BANNER_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [paused, width]);

  const handleCardPress = useCallback((item) => {
    setSelectedContent(item);
  }, []);

  const article = selectedContent ? articles[selectedContent.id] : null;

  return (
    <Screen padded={false}>
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: TAB_BAR_INSET }} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.headerArea}>
        <Eyebrow>Hoş geldin</Eyebrow>
        <Text style={{ marginTop: 4 }}>
          <Heading size={38}>Own</Heading>
          <Heading size={38} italic>Way</Heading>
          <Heading size={38}>.</Heading>
        </Text>
        <View style={styles.owiRow}>
          <Owi size={44} mood="smile" />
          <GlassCard style={styles.bubble}>
            <AppText variant="mute">Bugün neyi keşfetmek istersin?</AppText>
          </GlassCard>
        </View>
      </View>

      {/* BANNER */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bannerContainer}
        onScrollBeginDrag={() => setDragging(true)}
        onScrollEndDrag={() => setDragging(false)}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          indexRef.current = index;
          setCurrentIndex(index);
        }}
      >
        {bannerData.map((item) => (
          <View key={item.id} style={styles.bannerCardWrapper}>
            <View style={styles.bannerCard}>
              <Image source={{ uri: item.img }} style={styles.bannerImageBg} />
              <View style={styles.bannerOverlay} />
              <View style={styles.bannerTextContent}>
                <View style={styles.tagBadge}>
                  <Text style={styles.tagText}>{item.tag}</Text>
                </View>
                <Heading size={28} style={{ color: palette.ctaText, marginBottom: 6 }}>{item.title}</Heading>
                <Text style={styles.bannerDesc}>{item.desc}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* NOKTALAR */}
      <View style={styles.pagination}>
        {bannerData.map((_, i) => (
          <View key={i} style={[styles.dot, { opacity: currentIndex === i ? 1 : 0.25 }]} />
        ))}
      </View>

      {/* REHBER KARTLARI */}
      <View style={styles.sectionHeader}>
        <Eyebrow>Rehber</Eyebrow>
        <Heading size={28} style={{ marginTop: 2 }}>Önerilenler</Heading>
      </View>
      <View style={styles.grid}>
        {rehberData.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => handleCardPress(item)}
          >
            <GlassCard style={{ padding: 8 }}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.image }} style={styles.cardImage} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.cardSummary} numberOfLines={2}>{item.summary}</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        ))}
      </View>

      {/* NORMAL BİLGİLENDİRME MODALI */}
      <Modal visible={selectedContent !== null} animationType="slide" onRequestClose={() => setSelectedContent(null)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={[styles.modalBackButton, { top: insets.top + 8 }]}
            onPress={() => setSelectedContent(null)}
            accessibilityRole="button"
            accessibilityLabel="Geri"
          >
            <Text style={styles.modalBackIcon}>←</Text>
          </TouchableOpacity>
          <ScrollView style={styles.modalScroll} bounces={false} showsVerticalScrollIndicator={false}>
            <Image source={{ uri: selectedContent?.image }} style={styles.modalHeaderImage} />
            <View style={styles.modalBody}>
              <Text style={styles.modalTitle}>{selectedContent?.title}</Text>
              <View style={styles.divider} />

              {selectedContent?.id === 1 ? (
                <View style={styles.motivationWrapper}>
                  <GlassCard strong style={styles.quoteBox}>
                    <Eyebrow style={styles.boxTitle}>✨ Kendime Sözüm</Eyebrow>
                    <Text style={styles.quoteText}>{`"${motivationQuotes[quoteIndex].soz}"`}</Text>
                  </GlassCard>

                  <GlassCard style={styles.reminderBox}>
                    <Eyebrow style={styles.boxTitle}>📌 Bugünün Hatırlatması</Eyebrow>
                    <Text style={styles.reminderText}>{motivationQuotes[quoteIndex].hatirlatma}</Text>
                  </GlassCard>

                  <GlassCard style={styles.noteBox}>
                    <Eyebrow style={styles.boxTitle}>📝 Kendime Not</Eyebrow>
                    <Text style={styles.noteText}>{motivationQuotes[quoteIndex].not}</Text>
                  </GlassCard>

                  <Button
                    variant="glass"
                    title="🔄 Yeni Söz Getir"
                    onPress={() => setQuoteIndex((prev) => (prev + 1) % motivationQuotes.length)}
                    style={styles.refreshBtn}
                  />
                </View>
              ) : article ? (
                <View style={styles.articleWrapper}>
                  <Text style={styles.articleTitle}>{article.title}</Text>
                  <Text style={styles.articleIntro}>{article.intro}</Text>

                  {article.sections.map((section, idx) => (
                    <View key={idx}>
                      <Text style={styles.articleSubHeading}>{section.heading}</Text>
                      <Text style={styles.articleParagraph}>
                        <RichBody body={section.body} fonts={fonts} />
                      </Text>
                    </View>
                  ))}

                  <View style={styles.articleHighlight}>
                    <Text style={styles.articleHighlightText}>{`💡 ${article.summary}`}</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.modalLongText}>{selectedContent?.content}</Text>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

    </ScrollView>
    </Screen>
  );
};

const makeStyles = (palette, fonts, width) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  headerArea: { paddingHorizontal: 25, paddingTop: 10, paddingBottom: 15 },
  owiRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  bubble: { flex: 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18 },
  bannerContainer: {},
  bannerCardWrapper: { width, paddingHorizontal: 20 },
  bannerCard: { width: '100%', height: 220, borderRadius: 28, overflow: 'hidden', position: 'relative', justifyContent: 'flex-end', borderWidth: 1, borderColor: palette.glassBorder },
  bannerImageBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', resizeMode: 'cover' },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: palette.ink, opacity: 0.5 },
  bannerTextContent: { paddingHorizontal: 24, paddingBottom: 24, width: '100%' },
  tagBadge: { backgroundColor: palette.glass, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginBottom: 12, borderWidth: 1, borderColor: palette.glassBorder },
  tagText: { color: palette.ink, fontSize: 10, fontFamily: fonts.bodySemi, letterSpacing: 1.2 },
  bannerDesc: { fontSize: 13, color: palette.ctaText, lineHeight: 19, fontFamily: fonts.body },
  pagination: { flexDirection: 'row', justifyContent: 'center', marginTop: 15 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: palette.ink, marginHorizontal: 3 },
  sectionHeader: { paddingHorizontal: 25, marginTop: 30, marginBottom: 14 },
  grid: { paddingHorizontal: 25, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: (width / 2) - 35, marginBottom: 18 },
  imageContainer: { height: 140, borderRadius: 16, overflow: 'hidden' },
  cardImage: { width: '100%', height: '100%' },
  cardInfo: { marginTop: 10, paddingHorizontal: 6, paddingBottom: 4 },
  cardTitle: { fontSize: 15, fontFamily: fonts.bodyBold, color: palette.ink },
  cardSummary: { fontSize: 12, fontFamily: fonts.body, color: palette.mute, marginTop: 4, lineHeight: 17 },
  modalContainer: { flex: 1, backgroundColor: palette.base },
  modalBackButton: { position: 'absolute', left: 20, zIndex: 10, width: 44, height: 44, borderRadius: 22, backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.glassBorder, justifyContent: 'center', alignItems: 'center' },
  modalBackIcon: { color: palette.ink, fontSize: 24, lineHeight: 26, marginLeft: -2 },
  modalScroll: { flex: 1 },
  modalHeaderImage: { width: '100%', height: 320 },
  modalBody: { padding: 25, backgroundColor: palette.base, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30 },
  modalTitle: { fontSize: 32, lineHeight: 34, fontFamily: fonts.display, color: palette.ink, letterSpacing: -0.3 },
  divider: { height: 1, backgroundColor: palette.glassBorder, marginVertical: 20 },
  modalLongText: { fontSize: 16, fontFamily: fonts.body, color: palette.mute, lineHeight: 28 },
  motivationWrapper: { marginTop: 5 },
  boxTitle: { marginBottom: 8 },
  quoteBox: { marginBottom: 14 },
  quoteText: { fontSize: 22, lineHeight: 28, fontFamily: fonts.displayItalic, color: palette.ink },
  reminderBox: { marginBottom: 14 },
  reminderText: { fontSize: 15, fontFamily: fonts.body, color: palette.ink, lineHeight: 24 },
  noteBox: { marginBottom: 20 },
  noteText: { fontSize: 15, fontFamily: fonts.bodyMedium, color: palette.ink, lineHeight: 24 },
  refreshBtn: { alignSelf: 'center', paddingHorizontal: 24, height: 44, marginBottom: 15 },
  articleWrapper: { paddingVertical: 10, paddingHorizontal: 5, paddingBottom: 25 },
  articleTitle: { fontSize: 28, fontFamily: fonts.display, color: palette.ink, letterSpacing: -0.3, marginBottom: 14, lineHeight: 32 },
  articleIntro: { fontSize: 16, fontFamily: fonts.body, color: palette.mute, lineHeight: 26, marginBottom: 22 },
  articleSubHeading: { fontSize: 22, lineHeight: 26, fontFamily: fonts.display, color: palette.ink, marginTop: 16, marginBottom: 8 },
  articleParagraph: { fontSize: 15, fontFamily: fonts.body, color: palette.ink, lineHeight: 25, marginBottom: 14 },
  articleHighlight: { backgroundColor: palette.glass, padding: 18, borderRadius: 18, borderWidth: 1, borderColor: palette.glassBorder, marginTop: 15, marginBottom: 20 },
  articleHighlightText: { fontSize: 15, fontFamily: fonts.bodySemi, color: palette.ink, lineHeight: 24 },
});

export default HomeScreen;