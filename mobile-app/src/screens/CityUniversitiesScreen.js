import React, { useState } from 'react';
import { TAB_BAR_INSET } from '../ui/layout';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Chip, IconBubble } from '../ui';

const CityUniversitiesScreen = ({ cityName, universities, onClose }) => {
  const { palette } = useTheme();
  const [expandedUni, setExpandedUni] = useState(null);

  const toggleUni = (uniIndex) => {
    setExpandedUni((prev) => (prev === uniIndex ? null : uniIndex));
  };

  const toInt = (v) => {
    const n = Number.parseInt(String(v ?? 0), 10);
    return Number.isNaN(n) ? 0 : n;
  };

  const toFloat = (v) => {
    const n = Number.parseFloat(v ?? 0);
    return Number.isNaN(n) ? 0 : n;
  };

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <IconBubble onPress={onClose} size={40} accessibilityLabel="Geri">
          <Ionicons name="arrow-back" size={20} color={palette.ink} />
        </IconBubble>
        <View style={styles.headerTitleBlock}>
          <Eyebrow>Üniversiteler & Bölümler</Eyebrow>
          <Heading size={32} numberOfLines={1} style={{ marginTop: 2 }}>{cityName}</Heading>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {(!universities || universities.length === 0) ? (
          <View style={styles.emptyBox}>
            <Ionicons name="school-outline" size={48} color={palette.mute} />
            <AppText variant="mute" style={styles.emptyText}>Bu şehirde üniversite bulunamadı.</AppText>
          </View>
        ) : (
          universities.map((uni, uniIdx) => {
            const isOpen = expandedUni === uniIdx;
            const programs = uni.programs || [];
            return (
              <GlassCard key={`uni-${uniIdx}`} style={styles.uniCard}>
                {/* Üniversite Satırı */}
                <TouchableOpacity
                  style={styles.uniRow}
                  onPress={() => toggleUni(uniIdx)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.uniIconWrap, { backgroundColor: palette.chip, borderColor: palette.glassBorder }]}>
                    <Ionicons
                      name={uni.features?.includes('Devlet') ? 'school' : 'business'}
                      size={20}
                      color={palette.ink}
                    />
                  </View>
                  <View style={styles.uniTextBlock}>
                    <AppText variant="bold" numberOfLines={2} style={{ marginBottom: 2 }}>{uni.name}</AppText>
                    <AppText variant="small" numberOfLines={2}>{uni.features ?? '-'}</AppText>
                  </View>
                  <View style={styles.uniRight}>
                    <Chip label={`${programs.length} bölüm`} tone={isOpen ? 'dark' : 'default'} style={{ marginBottom: 4 }} />
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={palette.mute}
                    />
                  </View>
                </TouchableOpacity>

                {/* Bölümler Accordion */}
                {isOpen && (
                  <View style={[styles.deptsContainer, { borderTopColor: palette.glassBorder }]}>
                    {programs.length === 0 ? (
                      <AppText variant="mute" style={styles.noDeptText}>Bölüm bilgisi bulunamadı.</AppText>
                    ) : (
                      programs.map((prog, progIdx) => (
                        <View
                          key={`prog-${progIdx}`}
                          style={[
                            styles.deptRow,
                            { borderBottomColor: palette.glassBorder },
                            progIdx === programs.length - 1 && { borderBottomWidth: 0 },
                          ]}
                        >
                          {/* Bölüm Adı */}
                          <AppText variant="bold" numberOfLines={3} style={styles.deptName}>{prog.name}</AppText>
                          {/* Bölüm Detayları */}
                          <View style={styles.deptDetails}>
                            <DeptBadge icon="ribbon-outline" label={`Puan: ${toFloat(prog.details?.score).toFixed(2)}`} />
                            <DeptBadge icon="bar-chart-outline" label={`Sıra: ${prog.details?.rank ?? '-'}`} />
                            <DeptBadge icon="language-outline" label={prog.details?.lang ?? 'Türkçe'} />
                            <DeptBadge icon="people-outline" label={`Kontenjan: ${toInt(prog.details?.quota)}`} />
                            <DeptBadge icon="male-female-outline" label={prog.details?.gender_info ?? '-'} />
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                )}
              </GlassCard>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
};

const DeptBadge = ({ icon, label }) => {
  const { palette } = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: palette.chip }]}>
      <Ionicons name={icon} size={12} color={palette.ink} style={{ marginRight: 4 }} />
      <AppText variant="small" numberOfLines={1} style={{ color: palette.ink, flexShrink: 1 }}>{label}</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 14,
  },
  headerTitleBlock: { flex: 1, minWidth: 0, alignItems: 'center', paddingHorizontal: 8 },

  scroll: { flex: 1, backgroundColor: 'transparent' },
  scrollContent: { paddingBottom: TAB_BAR_INSET },

  // Boş durum
  emptyBox: { alignItems: 'center', paddingTop: 80 },
  emptyText: { marginTop: 16 },

  // Üniversite Kartı
  uniCard: { marginBottom: 12, padding: 0, overflow: 'hidden' },
  uniRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  uniIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  uniTextBlock: { flex: 1, minWidth: 0 },
  uniRight: { alignItems: 'center', marginLeft: 8 },

  // Bölümler
  deptsContainer: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 4,
  },
  noDeptText: { paddingVertical: 12, textAlign: 'center' },
  deptRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  deptName: { fontSize: 13, marginBottom: 8 },
  deptDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },

  // Badge
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});

export default CityUniversitiesScreen;
