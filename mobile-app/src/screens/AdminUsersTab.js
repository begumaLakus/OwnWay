import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { GlassCard, AppText, Chip, Field } from '../ui';

export default function AdminUsersTab({ users, setUsers, stats, setStats, headers, currentUser }) {
  const { palette, fonts } = useTheme();
  const [search, setSearch] = useState('');
  const [loadingId, setLoadingId] = useState(null);

  const isSelf = (u) =>
    (currentUser?.id != null && u.id === currentUser.id) ||
    (!!currentUser?.email && (u.email || '').toLowerCase() === String(currentUser.email).toLowerCase());

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return (u.email||'').toLowerCase().includes(q) ||
      (u.profile?.first_name||'').toLowerCase().includes(q) ||
      (u.profile?.last_name||'').toLowerCase().includes(q);
  });

  const handleDelete = (u) => {
    const name = `${u.profile?.first_name||''} ${u.profile?.last_name||''}`.trim() || u.email;
    Alert.alert('Kullanıcı Sil', `"${name}" silinsin mi? Bu işlem geri alınamaz!`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Evet, Sil', style: 'destructive', onPress: async () => {
        try {
          setLoadingId(u.id);
          await api.delete(`/admin/users/${u.id}`, { headers });
          setUsers(prev => prev.filter(x => x.id !== u.id));
          if (stats) setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
          Alert.alert('Başarılı', 'Kullanıcı silindi.');
        } catch (e) {
          Alert.alert('Hata', e?.response?.data?.message || 'Silinemedi.');
        } finally { setLoadingId(null); }
      }},
    ]);
  };

  const handleRoleToggle = (u) => {
    const newRole = u.role === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    const name = `${u.profile?.first_name||''} ${u.profile?.last_name||''}`.trim() || u.email;
    Alert.alert('Rol Değiştir', `"${name}" kullanıcısının rolü ${newRole} yapılsın mı?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Evet', onPress: async () => {
        try {
          setLoadingId(u.id + 'role');
          await api.patch(`/admin/users/${u.id}/role`, { role: newRole }, { headers });
          setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role: newRole } : x));
        } catch (e) {
          Alert.alert('Hata', e?.response?.data?.message || 'Güncellenemedi.');
        } finally { setLoadingId(null); }
      }},
    ]);
  };

  return (
    <View>
      <Field placeholder="İsim veya e-posta ara..." value={search} onChangeText={setSearch} style={{ marginBottom: 10 }} />
      <AppText variant="small" style={{ marginBottom: 8, marginLeft: 4 }}>{filtered.length} kullanıcı</AppText>
      {filtered.map(u => {
        const name = `${u.profile?.first_name||''} ${u.profile?.last_name||''}`.trim() || '—';
        const isAdmin = u.role === 'ADMIN';
        const roleLoading = loadingId === u.id + 'role';
        const delLoading = loadingId === u.id;
        const self = isSelf(u);
        return (
          <GlassCard key={u.id} style={s.row}>
            <View style={[s.avatar, { backgroundColor: isAdmin ? palette.cta : palette.chip, borderColor: palette.glassBorder }]}>
              <Text style={{ color: isAdmin ? palette.ctaText : palette.ink, fontFamily: fonts.bodyBold, fontSize: 16 }}>{name[0]?.toUpperCase()||'?'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="bold" style={{ fontSize: 14 }}>{name}</AppText>
              <AppText variant="small" style={{ marginTop: 1 }}>{u.email}</AppText>
              {u.profile?.current_location ? <AppText variant="small" style={{ marginTop: 2 }}>{u.profile.current_location}</AppText> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              {self ? (
                <Chip label={u.role||'STUDENT'} tone={isAdmin ? 'dark' : 'default'} />
              ) : (
                <TouchableOpacity
                  style={s.roleBtn}
                  onPress={() => handleRoleToggle(u)}
                  disabled={!!loadingId}
                  accessibilityRole="button"
                  accessibilityLabel={`${name} rolünü değiştir, şu an ${u.role||'STUDENT'}`}
                >
                  {roleLoading
                    ? <ActivityIndicator size="small" color={palette.ink} />
                    : <Chip label={u.role||'STUDENT'} tone={isAdmin ? 'dark' : 'default'} />}
                </TouchableOpacity>
              )}
              {!isAdmin && !self && (
                <TouchableOpacity
                  style={[s.delBtn, { borderColor: palette.danger }]}
                  onPress={() => handleDelete(u)}
                  disabled={!!loadingId}
                  accessibilityRole="button"
                  accessibilityLabel={`${name} kullanıcısını sil`}
                >
                  {delLoading
                    ? <ActivityIndicator size="small" color={palette.danger} />
                    : <Text style={{ color: palette.danger, fontFamily: fonts.bodySemi, fontSize: 11 }}>Sil</Text>}
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, padding: 14, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  roleBtn: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
  delBtn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
});
