import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { api } from './api';
import AdminUsersTab from './AdminUsersTab';
import AdminCitiesTab from './AdminCitiesTab';
import AdminUniversitiesTab from './AdminUniversitiesTab';
import AdminDepartmentsTab from './AdminDepartmentsTab';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Chip } from '../ui';

function StatCard({ label, value }) {
  return (
    <GlassCard style={s.statCard}>
      <Heading size={34}>{value ?? '—'}</Heading>
      <Eyebrow style={{ marginTop: 4 }}>{label}</Eyebrow>
    </GlassCard>
  );
}

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'users',     label: 'Kullanıcılar' },
  { key: 'cities',    label: 'Şehirler' },
  { key: 'unis',      label: 'Üniversiteler' },
  { key: 'depts',     label: 'Bölümler' },
];

export default function AdminScreen({ user, onLogout }) {
  const { palette, fonts } = useTheme();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const token = user?.token;
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  // Saf veri çekme (state'e dokunmaz); sonuç .then içinde uygulanır.
  const fetchAll = useCallback(async () => {
    const [sRes, uRes, cRes] = await Promise.all([
      api.get('/admin/stats', { headers }),
      api.get('/admin/users', { headers }),
      api.get('/admin/cities', { headers }),
    ]);
    return { sRes, uRes, cRes };
  }, [headers]);

  const applyResult = useCallback(({ sRes, uRes, cRes }) => {
    if (sRes.data.success) setStats(sRes.data.data);
    if (uRes.data.success) setUsers(uRes.data.data);
    if (cRes.data.success) setCities(cRes.data.data);
  }, []);

  const onError = useCallback((e) => {
    Alert.alert('Hata', e?.response?.data?.message || 'Veriler yüklenemedi.');
  }, []);

  useEffect(() => {
    let alive = true;
    fetchAll()
      .then((r) => { if (alive) applyResult(r); })
      .catch((e) => { if (alive) onError(e); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [fetchAll, applyResult, onError]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAll().then(applyResult).catch(onError).finally(() => setRefreshing(false));
  };

  if (loading) {
    return (
      <Screen style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={palette.ink} />
        <AppText variant="mute" style={{ marginTop: 14 }}>Admin paneli yükleniyor...</AppText>
      </Screen>
    );
  }

  const tabContent = () => {
    const sharedProps = { cities, setCities, stats, setStats, headers };
    switch (tab) {
      case 'users':
        return <AdminUsersTab users={users} setUsers={setUsers} stats={stats} setStats={setStats} headers={headers} currentUser={user} />;
      case 'cities':
        return <AdminCitiesTab {...sharedProps} />;
      case 'unis':
        return <AdminUniversitiesTab {...sharedProps} />;
      case 'depts':
        return <AdminDepartmentsTab {...sharedProps} />;
      default: // dashboard
        return (
          <View>
            <View style={s.statsGrid}>
              <StatCard label="Kullanıcı"  value={stats?.totalUsers} />
              <StatCard label="Şehir"      value={stats?.totalCities} />
              <StatCard label="Üniversite" value={stats?.totalUniversities} />
              <StatCard label="Bölüm"      value={stats?.totalDepartments} />
            </View>
            <GlassCard style={{ marginBottom: 16 }}>
              <Heading size={22} style={{ marginBottom: 8 }}>Son kayıtlı kullanıcılar</Heading>
              {users.slice(-5).reverse().map((u, i, arr) => {
                const name = `${u.profile?.first_name||''} ${u.profile?.last_name||''}`.trim();
                const isAdmin = u.role === 'ADMIN';
                return (
                  <View key={u.id} style={[s.recentRow, { borderBottomColor: palette.glassBorder }, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
                    <View style={[s.avatar, { backgroundColor: isAdmin ? palette.cta : palette.chip, borderColor: palette.glassBorder }]}>
                      <Text style={{ color: isAdmin ? palette.ctaText : palette.ink, fontFamily: fonts.bodyBold, fontSize: 16 }}>{(name||u.email||'?')[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bold" style={{ fontSize: 14 }}>{name || '—'}</AppText>
                      <AppText variant="small" style={{ marginTop: 1 }}>{u.email}</AppText>
                    </View>
                    <Chip label={u.role||'STUDENT'} tone={isAdmin ? 'dark' : 'default'} />
                  </View>
                );
              })}
            </GlassCard>
          </View>
        );
    }
  };

  return (
    <Screen>
      {/* HEADER */}
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Heading size={30}>Admin paneli</Heading>
          <AppText variant="mute" style={{ marginTop: 2 }}>OwnWay Yönetim Sistemi</AppText>
        </View>
        <TouchableOpacity
          style={[s.logoutBtn, { borderColor: palette.danger }]}
          onPress={onLogout}
          accessibilityRole="button"
          accessibilityLabel="Çıkış yap"
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text style={{ color: palette.danger, fontFamily: fonts.bodySemi, fontSize: 13 }}>Çıkış</Text>
        </TouchableOpacity>
      </View>

      {/* TAB BAR */}
      <View style={{ height: 48, marginBottom: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
          {TABS.map(t => {
            const active = tab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                accessibilityRole="button"
                style={[
                  s.tab,
                  { backgroundColor: active ? palette.cta : palette.glass, borderColor: active ? palette.cta : palette.glassBorder },
                ]}
              >
                <Text style={{ color: active ? palette.ctaText : palette.ink, fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 13 }}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* CONTENT */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.ink} />}
      >
        {tabContent()}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  logoutBtn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  tab: { height: 44, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statCard: { width: '47.5%', padding: 16 },
  recentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
});
