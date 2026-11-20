import React, { useEffect, useMemo, useState, useRef } from 'react';
import { TAB_BAR_INSET } from '../ui/layout';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Modal, TextInput, Keyboard,
  KeyboardAvoidingView, Platform, Animated, Alert, useWindowDimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { RIASEC_MAP } from '../data/riasec';
import PersonalityTestModal from './PersonalityTestModal';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Button, Chip, Owi, ThemePicker } from '../ui';

const LEGACY_CACHE_KEY = 'profile_cache';
const cacheKeyFor = (email) => `profile_cache:${email}`;
const SMALL_SCREEN_WIDTH = 360;

// Eski sürümlerden kalan '-' / boş değerleri tekdüze şekilde boş say.
const cleanValue = (v) => (v && v !== '-' ? v : '');

// ─── PROFİL EKRANI ────────────────────────────────────────────────────────────
const ProfileScreen = ({ user, onLogout, onResetTest, onUserUpdate }) => {
  const { palette, fonts } = useTheme();
  const { width, height } = useWindowDimensions();
  const isSmall = width < SMALL_SCREEN_WIDTH;

  const [showResult, setShowResult] = useState(false);
  const [authData, setAuthData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [personalityModalVisible, setPersonalityModalVisible] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    current_location: '',
    high_school: '',
    dept_type: '',
  });
  const [slideAnim] = useState(() => new Animated.Value(600));

  const lastNameRef = useRef(null);
  const locationRef = useRef(null);
  const schoolRef = useRef(null);
  const deptRef = useRef(null);

  const userEmail = user?.email;
  const userToken = user?.token;

  const openEditModal = () => {
    setEditForm({
      first_name: cleanValue(user?.first_name),
      last_name: cleanValue(user?.last_name),
      current_location: cleanValue(user?.current_location),
      high_school: cleanValue(user?.high_school),
      dept_type: cleanValue(user?.dept_type),
    });
    setEditModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeEditModal = () => {
    Keyboard.dismiss();
    Animated.timing(slideAnim, {
      toValue: 600,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setEditModalVisible(false));
  };

  const handleSaveProfile = async () => {
    if (saving) return;
    if (!editForm.first_name.trim() || !editForm.last_name.trim()) {
      Alert.alert('Hata', 'Ad ve soyad alanları boş bırakılamaz.');
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      await api.put('/user/profile', editForm, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      Alert.alert('Başarılı', 'Profilin güncellendi! ✅');
      if (onUserUpdate) onUserUpdate(editForm);
      closeEditModal();
    } catch {
      Alert.alert('Hata', 'Profil güncellenirken bir sorun oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    // Kullanıcıya özel önbelleği (ve eski genel anahtarı) temizle, sonra çıkış yap
    try {
      const keys = [LEGACY_CACHE_KEY];
      if (userEmail) keys.push(cacheKeyFor(userEmail));
      await AsyncStorage.multiRemove(keys);
    } catch (_) {}
    if (onLogout) onLogout();
  };

  useEffect(() => {
    if (!userToken || !userEmail) return undefined;
    let cancelled = false;
    const cacheKey = cacheKeyFor(userEmail);

    const fetchProfile = async () => {
      // 1. Önce cache'den anında yükle (gecikme olmadan göster)
      try {
        // Eski, kullanıcıya özel olmayan anahtarı bir kez sil
        AsyncStorage.removeItem(LEGACY_CACHE_KEY).catch(() => {});
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached && !cancelled) {
          setAuthData(JSON.parse(cached));
        }
      } catch (_) {}

      // 2. Arka planda API'dan güncel veriyi çek
      if (!cancelled) setLoading(true);
      try {
        const response = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        if (cancelled) return;
        const fresh = response?.data?.data || null;
        if (fresh) {
          setAuthData(fresh);
          AsyncStorage.setItem(cacheKey, JSON.stringify(fresh)).catch(() => {});
        }
      } catch (error) {
        // Cache varsa eski veriyle devam et, yoksa boş göster
        if (!cancelled) console.warn('Profil alınamadı:', error?.message || error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [userToken, userEmail, refreshKey]);

  const fullName = useMemo(() => {
    const firstName = cleanValue(user?.first_name);
    const lastName = cleanValue(user?.last_name);
    return `${firstName} ${lastName}`.trim();
  }, [user]);

  const pType = authData?.profile?.personality_type;
  const pInfo = pType ? RIASEC_MAP[pType] : null;

  const renderRankRow = (index, name) => (
    <View key={index} style={[styles.resultRow, { borderBottomColor: palette.glassBorder }]}>
      <Chip label={String(index + 1)} tone={index === 0 ? 'accent' : 'default'} style={{ marginRight: 12 }} />
      <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 15, color: palette.ink }}>{name}</Text>
    </View>
  );

  const renderLinkBtn = (icon, label, onPress) => (
    <TouchableOpacity
      style={[styles.reSolveBtn, { borderColor: palette.glassBorder, backgroundColor: palette.glass }]}
      onPress={onPress}
      activeOpacity={0.8}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={14} color={palette.ink} style={{ marginRight: 6 }} />
      <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );

  const inputStyle = [
    styles.inputField,
    { backgroundColor: palette.glass, borderColor: palette.glassBorder, color: palette.ink, fontFamily: fonts.body },
  ];

  const setField = (key) => (v) => setEditForm((f) => ({ ...f, [key]: v }));

  return (
    <Screen padded={false}>
      <ScrollView
        style={{ backgroundColor: 'transparent' }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* ── HERO HEADER ── */}
        <GlassCard strong style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={[styles.avatar, { backgroundColor: palette.cta }]}>
              <Text style={[styles.avatarLetter, { color: palette.ctaText, fontFamily: fonts.displayBold }]}>
                {(fullName || user?.email || 'U')[0].toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 0, marginLeft: isSmall ? 12 : 16 }}>
              <Heading size={isSmall ? 22 : 28} numberOfLines={1}>{fullName || 'Kullanıcı'}</Heading>
              <AppText variant="mute" numberOfLines={1} style={{ marginTop: 2 }}>
                {authData?.email || user?.email || ''}
              </AppText>
              <View style={styles.chipWrap}>
                <Chip label="✦ OwnWay Üyesi" tone="accent" />
              </View>
            </View>
            {!isSmall && <Owi size={56} mood="smile" />}
          </View>

          {/* Bilgi Satırları */}
          <View style={[styles.infoStrip, { borderTopColor: palette.glassBorder }]}>
            <View style={styles.infoStripItem}>
              <Eyebrow>Konum</Eyebrow>
              <AppText variant="bold" numberOfLines={1} style={styles.infoStripValue}>
                {cleanValue(user?.current_location) || '—'}
              </AppText>
            </View>
            <View style={[styles.infoStripDivider, { backgroundColor: palette.glassBorder }]} />
            <View style={styles.infoStripItem}>
              <Eyebrow>Okul</Eyebrow>
              <AppText variant="bold" numberOfLines={1} style={styles.infoStripValue}>
                {cleanValue(user?.high_school) || '—'}
              </AppText>
            </View>
            <View style={[styles.infoStripDivider, { backgroundColor: palette.glassBorder }]} />
            <View style={styles.infoStripItem}>
              <Eyebrow>Bölüm</Eyebrow>
              <AppText variant="bold" numberOfLines={1} style={styles.infoStripValue}>
                {cleanValue(user?.dept_type) || '—'}
              </AppText>
            </View>
          </View>
        </GlassCard>

        {/* ── KİŞİLİK TİPİ KARTI ── */}
        <GlassCard style={styles.rowCard}>
          <Ionicons name="person-outline" size={18} color={palette.ink} style={{ marginRight: 14 }} />
          <View style={{ flex: 1 }}>
            <Eyebrow>Kişilik tipi</Eyebrow>
            <Heading size={24} style={{ marginTop: 2 }}>{pInfo?.label || '—'}</Heading>
            {pInfo?.desc && <AppText variant="mute" style={{ marginTop: 2 }}>{pInfo.desc}</AppText>}
          </View>
        </GlassCard>

        {/* ── MESLEK ANALİZ TESTİ ── */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setPersonalityModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Meslek Analiz Testi"
          style={{ marginBottom: 24 }}
        >
          <GlassCard style={styles.rowCard}>
            <Ionicons name="compass-outline" size={18} color={palette.ink} style={{ marginRight: 14 }} />
            <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 15, color: palette.ink }}>Meslek Analiz Testi</Text>
            <Ionicons name="chevron-forward" size={18} color={palette.mute} />
          </GlassCard>
        </TouchableOpacity>

        {/* ── GÖRÜNÜM ── */}
        <Eyebrow style={styles.sectionTitle}>Görünüm</Eyebrow>
        <View style={{ marginBottom: 24 }}>
          <ThemePicker />
        </View>

        {/* ── AYARLAR KARTI ── */}
        <Eyebrow style={styles.sectionTitle}>Tercihler</Eyebrow>
        <GlassCard style={styles.menuList}>

          {/* Test Sonucum */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => setShowResult(!showResult)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ expanded: showResult }}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="bar-chart-outline" size={18} color={palette.ink} style={styles.menuIcon} />
              <Text style={[styles.menuLabel, { color: palette.ink, fontFamily: fonts.bodySemi }]}>Test Sonucum</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.mute} style={{ transform: [{ rotate: showResult ? '90deg' : '0deg' }] }} />
          </TouchableOpacity>

          {showResult && (
            <View style={[styles.resultDetails, { backgroundColor: palette.glass, borderColor: palette.glassBorder }]}>
              {loading && !authData ? (
                <ActivityIndicator color={palette.cta} style={{ marginVertical: 10 }} />
              ) : (() => {
                const cities = authData?.matched_cities;
                const careers = authData?.career_suggestions;
                const hasCities = cities && cities.length > 0;
                const hasCareers = careers && careers.length > 0;
                return (
                  <View>
                    {hasCities && (
                      <View>
                        <Heading size={22} style={styles.resultHeader}>Şehir önerileri</Heading>
                        {cities.slice(0, 3).map((item, index) => {
                          const cityName = item?.city?.city_name || item?.city_name || '?';
                          return renderRankRow(index, cityName);
                        })}
                        {renderLinkBtn('refresh-outline', 'Şehir Testini Tekrar Çöz', onResetTest)}
                      </View>
                    )}
                    {hasCareers && (
                      <View style={{ marginTop: hasCities ? 20 : 0 }}>
                        <Heading size={22} style={styles.resultHeader}>Meslek önerileri</Heading>
                        {careers.slice(0, 3).map((item, index) => {
                          const meslekAdi = item?.occupation_name || '?';
                          return renderRankRow(index, meslekAdi);
                        })}
                        {renderLinkBtn('refresh-outline', 'Meslek Testini Tekrar Çöz', () => setPersonalityModalVisible(true))}
                      </View>
                    )}
                    {!hasCities && !hasCareers && (
                      <View style={{ gap: 10 }}>
                        {renderLinkBtn('map-outline', 'Şehir Testini Başlat', onResetTest)}
                        {renderLinkBtn('compass-outline', 'Meslek Testini Başlat', () => setPersonalityModalVisible(true))}
                      </View>
                    )}
                  </View>
                );
              })()}
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: palette.glassBorder }]} />
          <MenuRow label="Bilgilerimi Güncelle" onPress={openEditModal} palette={palette} fonts={fonts} />
        </GlassCard>

        {/* ── FOOTER ── */}
        <View style={styles.footer}>
          <AppText variant="small" style={{ marginBottom: 15 }}>Uygulama Versiyonu 1.0.1</AppText>
          <TouchableOpacity
            style={[styles.logoutBtn, { borderColor: palette.danger }]}
            onPress={handleLogout}
            activeOpacity={0.8}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Çıkış Yap"
          >
            <Text style={{ color: palette.danger, fontFamily: fonts.bodyBold, fontSize: 15 }}>Çıkış Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* KİŞİLİK TESTİ MODALİ */}
      <PersonalityTestModal
        visible={personalityModalVisible}
        onClose={() => setPersonalityModalVisible(false)}
        onComplete={() => setRefreshKey((k) => k + 1)}
        user={user}
      />

      {/* PROFİL DÜZENLEME MODALİ */}
      <Modal visible={editModalVisible} transparent animationType="none" onRequestClose={closeEditModal}>
        <KeyboardAvoidingView
          style={{ flex: 1, justifyContent: 'flex-end' }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Arka plan overlay - tam ekran */}
          <TouchableOpacity
            style={[StyleSheet.absoluteFill, { backgroundColor: palette.modalOverlay }]}
            activeOpacity={1}
            onPress={closeEditModal}
            accessibilityRole="button"
            accessibilityLabel="Düzenlemeyi kapat"
          />
          <Animated.View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.modalBackground, maxHeight: height * 0.9, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ paddingBottom: 8 }}
            >
              <View style={styles.modalHeader}>
                <View style={[styles.modalDrag, { backgroundColor: palette.glassBorder }]} />
                <Heading size={26} style={{ textAlign: 'center' }}>Profil bilgilerini düzenle</Heading>
                <AppText variant="mute" style={{ textAlign: 'center', marginTop: 4 }}>Bilgilerini güncelleyerek profilini kişiselleştir</AppText>
              </View>

              <Eyebrow style={styles.inputLabel}>Ad</Eyebrow>
              <TextInput
                style={inputStyle}
                value={editForm.first_name}
                onChangeText={setField('first_name')}
                placeholder="Adın"
                placeholderTextColor={palette.mute}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => lastNameRef.current?.focus()}
              />
              <Eyebrow style={styles.inputLabel}>Soyad</Eyebrow>
              <TextInput
                ref={lastNameRef}
                style={inputStyle}
                value={editForm.last_name}
                onChangeText={setField('last_name')}
                placeholder="Soyadın"
                placeholderTextColor={palette.mute}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => locationRef.current?.focus()}
              />
              <Eyebrow style={styles.inputLabel}>Konum (Şehir)</Eyebrow>
              <TextInput
                ref={locationRef}
                style={inputStyle}
                value={editForm.current_location}
                onChangeText={setField('current_location')}
                placeholder="Yaşadığın şehir"
                placeholderTextColor={palette.mute}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => schoolRef.current?.focus()}
              />
              <Eyebrow style={styles.inputLabel}>Okul</Eyebrow>
              <TextInput
                ref={schoolRef}
                style={inputStyle}
                value={editForm.high_school}
                onChangeText={setField('high_school')}
                placeholder="Okul adın"
                placeholderTextColor={palette.mute}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => deptRef.current?.focus()}
              />
              <Eyebrow style={styles.inputLabel}>Bölüm</Eyebrow>
              <TextInput
                ref={deptRef}
                style={inputStyle}
                value={editForm.dept_type}
                onChangeText={setField('dept_type')}
                placeholder="Ör: Sayısal, Sözel, Eşit Ağırlık"
                placeholderTextColor={palette.mute}
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />

              <View style={styles.modalBtnRow}>
                <Button title="Vazgeç" variant="glass" onPress={closeEditModal} style={{ flex: 1 }} />
                <Button title="Kaydet" onPress={handleSaveProfile} loading={saving} disabled={saving} style={{ flex: 2 }} />
              </View>
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
};

const MenuRow = ({ label, onPress, palette, fonts }) => (
  <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.7} accessibilityRole="button">
    <View style={styles.menuLeft}>
      <Ionicons name="pencil-outline" size={18} color={palette.ink} style={styles.menuIcon} />
      <Text style={[styles.menuLabel, { color: palette.ink, fontFamily: fonts.bodySemi }]}>{label}</Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color={palette.mute} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: TAB_BAR_INSET },

  // ── Hero Kart ──
  heroCard: { padding: 0, marginBottom: 14, overflow: 'hidden' },
  heroTop: { flexDirection: 'row', alignItems: 'center', padding: 18 },
  avatar: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center' },
  avatarLetter: { fontSize: 30 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },

  // Bilgi Şeridi
  infoStrip: { flexDirection: 'row', borderTopWidth: 1, width: '100%' },
  infoStripItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 6 },
  infoStripValue: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  infoStripDivider: { width: 1, marginVertical: 12 },

  // Satır kartı
  rowCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, paddingVertical: 14 },

  // ── Ayarlar Listesi ──
  sectionTitle: { marginBottom: 10, marginLeft: 4 },
  menuList: { paddingHorizontal: 18, paddingVertical: 4, marginBottom: 24 },
  menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, minHeight: 44 },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIcon: { marginRight: 0 },
  menuLabel: { marginLeft: 14, fontSize: 15 },
  divider: { height: 1 },
  resultDetails: { padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1 },
  resultHeader: { textAlign: 'center', marginBottom: 12 },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  reSolveBtn: { flexDirection: 'row', paddingVertical: 11, minHeight: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginTop: 10 },
  footer: { marginTop: 16, alignItems: 'center' },
  logoutBtn: { paddingHorizontal: 40, paddingVertical: 14, minHeight: 44, borderRadius: 999, borderWidth: 1 },

  // Düzenleme modalı
  modalSheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 25, paddingBottom: 34, paddingTop: 12, elevation: 20 },
  modalDrag: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 18 },
  modalHeader: { marginBottom: 20 },
  inputLabel: { marginBottom: 6, marginTop: 12 },
  inputField: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12, fontSize: 15 },
  modalBtnRow: { flexDirection: 'row', marginTop: 24, gap: 12 },
});

export default ProfileScreen;
