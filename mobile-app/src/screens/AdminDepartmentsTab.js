import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Modal, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { GlassCard, Heading, AppText, Eyebrow, Button, Field } from '../ui';

// TR klavyede virgül de kabul edilir. Boş değer 0 sayılır; geçersiz değer NaN döner.
const parseNum = (v) => {
  const t = String(v ?? '').trim().replace(',', '.');
  return t === '' ? 0 : Number(t);
};

const EMPTY = { uni_id:'', dept_name:'', language:'Türkçe', quota:'', base_score:'', base_rank:'' };

export default function AdminDepartmentsTab({ cities, setCities, stats, setStats, headers }) {
  const { palette, fonts } = useTheme();
  const { height: winH } = useWindowDimensions();
  const refs = useRef({});
  const [modalVisible, setModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedUni, setExpandedUni] = useState(null);

  // Flatten all universities for quick lookup
  const allUnis = cities.flatMap(c => (c.universities||[]).map(u => ({ ...u, city_name: c.city_name })));

  const openCreate = () => { setEditTarget(null); setForm(EMPTY); setModalVisible(true); };
  const openEdit = (dept, uniId) => {
    setEditTarget({ ...dept, uni_id: uniId });
    setForm({ uni_id: String(uniId), dept_name: dept.dept_name ?? '', language: dept.language ?? 'Türkçe', quota: String(dept.quota ?? ''), base_score: String(dept.base_score ?? ''), base_rank: String(dept.base_rank ?? '') });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.dept_name.trim()) { Alert.alert('Hata','Bölüm adı zorunludur.'); return; }
    if (!form.uni_id) { Alert.alert('Hata','Üniversite seçimi zorunludur.'); return; }
    const quota = parseNum(form.quota);
    const baseScore = parseNum(form.base_score);
    const baseRank = parseNum(form.base_rank);
    if (Number.isNaN(quota) || !Number.isInteger(quota) || quota < 0) { Alert.alert('Hata', 'Kontenjan negatif olmayan bir tam sayı olmalıdır.'); return; }
    if (Number.isNaN(baseScore) || baseScore < 0) { Alert.alert('Hata', 'Baz puan negatif olmayan geçerli bir sayı olmalıdır.'); return; }
    if (Number.isNaN(baseRank) || !Number.isInteger(baseRank) || baseRank < 0) { Alert.alert('Hata', 'Baz sıra negatif olmayan bir tam sayı olmalıdır.'); return; }
    setSaving(true);
    try {
      const payload = { ...form, dept_name: form.dept_name.trim(), uni_id: parseInt(form.uni_id, 10), quota, base_score: baseScore, base_rank: baseRank };
      if (editTarget) {
        const res = await api.put(`/admin/departments/${editTarget.id}`, payload, { headers });
        setCities(prev => prev.map(c => ({
          ...c,
          universities: c.universities?.map(u => ({
            ...u,
            departments: u.departments?.map(d => d.id===editTarget.id ? { ...d, ...res.data.data } : d) || []
          })) || []
        })));
        Alert.alert('Başarılı','Bölüm güncellendi.');
      } else {
        const res = await api.post('/admin/departments', payload, { headers });
        const newDept = res.data.data;
        setCities(prev => prev.map(c => ({
          ...c,
          universities: c.universities?.map(u => u.id===newDept.uni_id ? { ...u, departments: [...(u.departments||[]), newDept] } : u) || []
        })));
        if (stats) setStats(p => ({ ...p, totalDepartments: p.totalDepartments + 1 }));
        Alert.alert('Başarılı','Bölüm eklendi.');
      }
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Hata', e?.response?.data?.message||'İşlem başarısız.');
    } finally { setSaving(false); }
  };

  const handleDelete = (dept, uniId) => {
    Alert.alert('Bölüm Sil', `"${dept.dept_name}" silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: async () => {
        try {
          setDeletingId(dept.id);
          await api.delete(`/admin/departments/${dept.id}`, { headers });
          setCities(prev => prev.map(c => ({
            ...c,
            universities: c.universities?.map(u => u.id===uniId ? { ...u, departments: u.departments?.filter(d => d.id!==dept.id)||[] } : u) || []
          })));
          if (stats) setStats(p => ({ ...p, totalDepartments: p.totalDepartments - 1 }));
          Alert.alert('Başarılı','Bölüm silindi.');
        } catch (e) {
          Alert.alert('Hata', e?.response?.data?.message||'Silinemedi.');
        } finally { setDeletingId(null); }
      }},
    ]);
  };

  const pill = (active) => [
    s.chipBtn,
    { backgroundColor: active ? palette.cta : palette.glass, borderColor: active ? palette.cta : palette.glassBorder },
  ];
  const pillTxt = (active) => ({ color: active ? palette.ctaText : palette.ink, fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 12 });

  return (
    <View>
      <Button title="Yeni Bölüm Ekle" onPress={openCreate} style={{ marginBottom: 16 }} />

      {allUnis.map(uni => {
        const depts = uni.departments || [];
        if (depts.length === 0) return null;
        const isExpanded = expandedUni === uni.id;
        return (
          <GlassCard key={uni.id} style={{ padding: 0, marginBottom: 12, overflow: 'hidden' }}>
            <TouchableOpacity style={s.groupHeader} onPress={() => setExpandedUni(isExpanded ? null : uni.id)} accessibilityRole="button">
              <View style={{ flex: 1 }}>
                <AppText variant="bold" style={{ fontSize: 14 }}>{uni.uni_name}</AppText>
                <AppText variant="small" style={{ marginTop: 2 }}>{uni.city_name} • {depts.length} bölüm</AppText>
              </View>
              <AppText variant="small">{isExpanded ? '▲' : '▼'}</AppText>
            </TouchableOpacity>
            {isExpanded && depts.map(dept => (
              <View key={dept.id} style={[s.deptRow, { borderTopColor: palette.glassBorder }]}>
                <View style={{ flex: 1 }}>
                  <AppText variant="bold" numberOfLines={2} style={{ fontSize: 13 }}>{dept.dept_name}</AppText>
                  <AppText variant="small" style={{ marginTop: 2 }}>{dept.language||'—'} • Kota: {dept.quota ?? '—'} • Baz: {dept.base_score ?? '—'}</AppText>
                </View>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.glassBorder, backgroundColor: palette.chip }]} onPress={() => openEdit(dept, uni.id)} accessibilityRole="button" accessibilityLabel={`${dept.dept_name} düzenle`}>
                  <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 12 }}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.danger }]} onPress={() => handleDelete(dept, uni.id)} disabled={deletingId===dept.id} accessibilityRole="button" accessibilityLabel={`${dept.dept_name} sil`}>
                  {deletingId===dept.id
                    ? <ActivityIndicator size="small" color={palette.danger}/>
                    : <Text style={{ color: palette.danger, fontFamily: fonts.bodySemi, fontSize: 12 }}>Sil</Text>}
                </TouchableOpacity>
              </View>
            ))}
          </GlassCard>
        );
      })}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={[s.overlay, { backgroundColor: palette.modalOverlay }]}>
          <View style={[s.sheet, { backgroundColor: palette.base, borderColor: palette.glassBorder, maxHeight: winH * 0.85 }]}>
            <View style={[s.drag, { backgroundColor: palette.mute }]} />
            <Heading size={26} style={{ marginBottom: 4 }}>{editTarget ? 'Bölüm düzenle' : 'Yeni bölüm'}</Heading>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" style={{ flexShrink: 1 }}>
              <Eyebrow style={s.label}>Üniversite Seç</Eyebrow>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginBottom: 4 }}>
                {allUnis.map(u => {
                  const active = form.uni_id === String(u.id);
                  return (
                    <TouchableOpacity key={u.id} style={pill(active)} onPress={() => setForm(p=>({...p,uni_id:String(u.id)}))} accessibilityRole="button">
                      <Text style={pillTxt(active)} numberOfLines={1}>{u.uni_name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              {[
                { key:'dept_name', label:'Bölüm Adı', placeholder:'Bilgisayar Mühendisliği' },
                { key:'quota', label:'Kontenjan', placeholder:'50', kb:'number-pad' },
                { key:'base_score', label:'Baz Puan', placeholder:'450.5', kb:'decimal-pad' },
                { key:'base_rank', label:'Baz Sıra', placeholder:'15000', kb:'number-pad' },
              ].map((f, i, arr) => (
                <View key={f.key}>
                  <Eyebrow style={s.label}>{f.label}</Eyebrow>
                  <Field
                    ref={(r) => { refs.current[f.key] = r; }}
                    value={form[f.key]}
                    onChangeText={v=>setForm(p=>({...p,[f.key]:v}))}
                    placeholder={f.placeholder}
                    accessibilityLabel={f.label}
                    keyboardType={f.kb||'default'}
                    returnKeyType={i < arr.length - 1 ? 'next' : 'done'}
                    blurOnSubmit={i === arr.length - 1}
                    onSubmitEditing={() => i < arr.length - 1 && refs.current[arr[i + 1].key]?.focus()}
                  />
                </View>
              ))}
              <Eyebrow style={s.label}>Dil</Eyebrow>
              <View style={{ flexDirection:'row', gap:8, marginTop:4, flexWrap:'wrap' }}>
                {['Türkçe','İngilizce','%30 İngilizce','%70 İngilizce'].map(l => {
                  const active = form.language === l;
                  return (
                    <TouchableOpacity key={l} style={pill(active)} onPress={() => setForm(p=>({...p,language:l}))} accessibilityRole="button">
                      <Text style={pillTxt(active)}>{l}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
            <View style={s.btnRow}>
              <Button title="Vazgeç" variant="glass" onPress={() => setModalVisible(false)} style={{ flex: 1 }} />
              <Button title="Kaydet" onPress={handleSave} loading={saving} style={{ flex: 2 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  groupHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, minHeight: 48 },
  deptRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, gap: 8 },
  miniBtn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, padding: 24, paddingBottom: 40 },
  drag: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, opacity: 0.4, marginBottom: 16 },
  label: { marginBottom: 6, marginTop: 12, marginLeft: 6 },
  chipBtn: { paddingHorizontal: 14, height: 44, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, marginRight: 8, marginBottom: 6 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
});
