import React, { useMemo, useState } from 'react';
import { TAB_BAR_INSET } from '../ui/layout';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, useWindowDimensions
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Button, Chip, IconBubble } from '../ui';

import { jobs } from '../data/jobs';


const DifficultyDots = ({ level, color, off }) => (
  <View style={{ flexDirection: 'row', gap: 4 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <View
        key={i}
        style={{
          width: 8, height: 8, borderRadius: 4,
          backgroundColor: i <= level ? color : off,
        }}
      />
    ))}
  </View>
);

const JobScreen = () => {
  const { palette, fonts } = useTheme();
  const { height } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(palette, fonts, height), [palette, fonts, height]);
  const [selectedJob, setSelectedJob] = useState(null);
  const dotOff = palette.glassBorder;

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Eyebrow>Keşfet</Eyebrow>
        <Heading size={36} style={{ marginTop: 4 }}>Meslek Kütüphanesi</Heading>
        <AppText variant="mute" style={{ marginTop: 6 }}>Karakterine en yakın olanı keşfet.</AppText>
      </View>

      <ScrollView style={{ backgroundColor: 'transparent' }} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {jobs.map((job) => (
          <TouchableOpacity
            key={job.id}
            onPress={() => setSelectedJob(job)}
            activeOpacity={0.85}
            style={{ marginBottom: 14 }}
          >
            <GlassCard style={styles.jobCard}>
              <View style={styles.emojiBox}>
                <Text style={styles.emoji}>{job.emoji}</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.jobTitle} numberOfLines={2}>{job.title}</Text>
                <Text style={styles.jobSubtitle} numberOfLines={1}>{job.subtitle}</Text>
                <Text style={styles.jobChar} numberOfLines={2}>{job.character}</Text>
                <View style={styles.cardFooter}>
                  <DifficultyDots level={job.difficulty} color={palette.ink} off={dotOff} />
                  <Text style={styles.salaryBadge}>{job.salary}</Text>
                </View>
              </View>
              <View style={styles.arrowCircle}>
                <Text style={styles.arrow}>›</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Detay Modalı */}
      <Modal visible={selectedJob !== null} animationType="slide" transparent onRequestClose={() => setSelectedJob(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalBanner}>
              <Text style={styles.modalEmoji}>{selectedJob?.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={2}>{selectedJob?.title}</Text>
                <Text style={styles.modalSubtitle}>{selectedJob?.subtitle}</Text>
              </View>
              <IconBubble onPress={() => setSelectedJob(null)} size={34} accessibilityLabel="Kapat" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.closeXText}>✕</Text>
              </IconBubble>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              <Chip label={'✨ ' + (selectedJob?.character || '')} tone="accent" style={styles.charTag} />

              <View style={styles.infoRow}>
                <View style={styles.infoChip}>
                  <Text style={styles.infoIcon}>⏱️</Text>
                  <Text style={styles.infoText}>{selectedJob?.duration}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Text style={styles.infoIcon}>💰</Text>
                  <Text style={styles.infoText}>{selectedJob?.salary}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Text style={styles.infoIcon}>📈</Text>
                  <View style={{ marginTop: 2 }}>
                    <DifficultyDots level={selectedJob?.difficulty || 3} color={palette.ink} off={dotOff} />
                  </View>
                </View>
              </View>

              <Text style={styles.modalDesc}>{selectedJob?.desc}</Text>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📖 Ne Öğrenirsin?</Text>
                {selectedJob?.whatYouLearn.map((item, i) => (
                  <View key={i} style={styles.listRow}>
                    <View style={styles.bullet} />
                    <Text style={styles.listText}>{item}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🚀 Kariyer Yolları</Text>
                <View style={styles.careerPills}>
                  {selectedJob?.careers.map((c, i) => (
                    <Chip key={i} label={c} />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🎯 Sana Uyar mı?</Text>
                {selectedJob?.traits.map((t, i) => (
                  <View key={i} style={styles.listRow}>
                    <Text style={styles.checkMark}>✓</Text>
                    <Text style={styles.listText}>{t}</Text>
                  </View>
                ))}
              </View>

              <Button title="Harika, Anladım! 👍" onPress={() => setSelectedJob(null)} style={{ marginTop: 24 }} />
              <View style={{ height: 30 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
};

const makeStyles = (palette, fonts, height) => StyleSheet.create({
  header: { paddingHorizontal: 25, paddingTop: 10, paddingBottom: 10 },
  list: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: TAB_BAR_INSET },

  jobCard: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  emojiBox: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 14, backgroundColor: palette.chip, borderWidth: 1, borderColor: palette.glassBorder },
  emoji: { fontSize: 26 },
  cardBody: { flex: 1, minWidth: 0 },
  jobTitle: { fontSize: 20, lineHeight: 23, fontFamily: fonts.display, color: palette.ink },
  jobSubtitle: { fontSize: 11, fontFamily: fonts.bodyMedium, color: palette.mute, marginTop: 2 },
  jobChar: { fontSize: 12, fontFamily: fonts.body, color: palette.mute, marginTop: 5 },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8, rowGap: 6, marginTop: 8 },
  salaryBadge: { flexShrink: 1, fontSize: 11, fontFamily: fonts.bodySemi, color: palette.ink },
  arrowCircle: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginLeft: 10, backgroundColor: palette.cta },
  arrow: { fontSize: 24, color: palette.ctaText, marginTop: -2 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: palette.modalOverlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: palette.base, borderTopLeftRadius: 36, borderTopRightRadius: 36, maxHeight: height * 0.88, borderWidth: 1, borderColor: palette.glassBorder },
  modalBanner: { flexDirection: 'row', alignItems: 'center', padding: 22, paddingBottom: 16, gap: 14 },
  modalEmoji: { fontSize: 40 },
  modalTitle: { fontSize: 28, lineHeight: 30, fontFamily: fonts.display, color: palette.ink },
  modalSubtitle: { fontSize: 13, fontFamily: fonts.body, color: palette.mute, marginTop: 2 },
  closeXText: { fontSize: 13, color: palette.ink, fontFamily: fonts.bodyBold },

  modalScroll: { paddingHorizontal: 22 },
  charTag: { alignSelf: 'flex-start', marginBottom: 14 },

  infoRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  infoChip: { flex: 1, backgroundColor: palette.glass, borderColor: palette.glassBorder, borderWidth: 1, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4 },
  infoIcon: { fontSize: 18 },
  infoText: { fontSize: 10, fontFamily: fonts.bodySemi, color: palette.ink, textAlign: 'center' },

  modalDesc: { fontSize: 15, fontFamily: fonts.body, color: palette.ink, lineHeight: 24, marginBottom: 8 },

  section: { marginTop: 20 },
  sectionTitle: { fontSize: 22, lineHeight: 26, fontFamily: fonts.display, color: palette.ink, marginBottom: 12 },
  listRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginRight: 10, marginTop: 1, backgroundColor: palette.ink },
  checkMark: { fontSize: 16, fontFamily: fonts.bodyBold, marginRight: 10, color: palette.ink },
  listText: { fontSize: 14, fontFamily: fonts.body, color: palette.ink, flex: 1, lineHeight: 20 },

  careerPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

export default JobScreen;
