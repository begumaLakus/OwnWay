import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Modal, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { GlassCard, Heading, AppText, Eyebrow, Button, Field } from '../ui';

const EMPTY_FORM = { city_name:'', culture_score:'', nature_score:'', social_score:'', modern_score:'', total_cost_index:'' };

const SCORE_FIELDS = [
  { key:'culture_score', label:'Kültür Skoru (0-5)' },
  { key:'nature_score', label:'Doğa Skoru (0-5)' },
  { key:'social_score', label:'Sosyal Skoru (0-5)' },
  { key:'modern_score', label:'Modern Skoru (0-5)' },
  { key:'total_cost_index', label:'Yaşam Maliyeti (0-5)' },
];

// TR klavyede virgül de kabul edilir. Boş / geçersiz değer için NaN döner.
const parseNum = (v) => {
  const t = String(v ?? '').trim().replace(',', '.');
  return t === '' ? NaN : Number(t);
};

function CityForm({ form, setForm }) {
  const fields = [
    { key:'city_name', label:'Şehir Adı', placeholder:'İstanbul' },
    { key:'culture_score', label:'Kültür Skoru (0-5)', placeholder:'3.5', keyboard:'decimal-pad' },
    { key:'nature_score', label:'Doğa Skoru (0-5)', placeholder:'2.0', keyboard:'decimal-pad' },
    { key:'social_score', label:'Sosyal Skoru (0-5)', placeholder:'4.0', keyboard:'decimal-pad' },
    { key:'modern_score', label:'Modern Skoru (0-5)', placeholder:'4.5', keyboard:'decimal-pad' },
    { key:'total_cost_index', label:'Yaşam Maliyeti (0-5)', placeholder:'3.5', keyboard:'decimal-pad' },
  ];
  const refs = useRef({});
  return (
    <>
      {fields.map((f, i) => {
        const next = fields[i + 1];
        return (
          <View key={f.key} style={{ marginTop: 12 }}>
            <Eyebrow style={{ marginBottom: 6, marginLeft: 6 }}>{f.label}</Eyebrow>
            <Field
              ref={(r) => { refs.current[f.key] = r; }}
              value={form[f.key]}
              onChangeText={v => setForm(p => ({...p,[f.key]:v}))}
              placeholder={f.placeholder}
              accessibilityLabel={f.label}
              keyboardType={f.keyboard||'default'}
              returnKeyType={next ? 'next' : 'done'}
              blurOnSubmit={!next}
              onSubmitEditing={() => next && refs.current[next.key]?.focus()}
            />
          </View>
        );
      })}
    </>
  );
}

export default function AdminCitiesTab({ cities, setCities, stats, setStats, headers }) {
  const { palette, fonts } = useTheme();
  const { height: winH } = useWindowDimensions();
  const [modalVisible, setModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create, object = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openCreate = () => { setEditTarget(null); setForm(EMPTY_FORM); setModalVisible(true); };
  const openEdit = (c) => {
    setEditTarget(c);
    setForm({ city_name: c.city_name ?? '', culture_score: String(c.culture_score ?? ''), nature_score: String(c.nature_score ?? ''), social_score: String(c.social_score ?? ''), modern_score: String(c.modern_score ?? ''), total_cost_index: String(c.total_cost_index ?? '') });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.city_name.trim()) { Alert.alert('Hata', 'Şehir adı zorunludur.'); return; }
    const payload = { city_name: form.city_name.trim() };
    for (const f of SCORE_FIELDS) {
      const n = parseNum(form[f.key]);
      if (Number.isNaN(n)) { Alert.alert('Hata', `${f.label} geçerli bir sayı olmalıdır.`); return; }
      if (n < 0 || n > 5) { Alert.alert('Hata', `${f.label} 0 ile 5 arasında olmalıdır.`); return; }
      payload[f.key] = n;
    }
    setSaving(true);
    try {
      if (editTarget) {
        const res = await api.put(`/admin/cities/${editTarget.id}`, payload, { headers });
        setCities(prev => prev.map(c => c.id === editTarget.id ? { ...c, ...res.data.data } : c));
        Alert.alert('Başarılı', 'Şehir güncellendi.');
      } else {
        const res = await api.post('/admin/cities', payload, { headers });
        setCities(prev => [...prev, { ...res.data.data, universities: [] }]);
        if (stats) setStats(p => ({ ...p, totalCities: p.totalCities + 1 }));
        Alert.alert('Başarılı', 'Şehir eklendi.');
      }
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Hata', e?.response?.data?.message || 'İşlem başarısız.');
    } finally { setSaving(false); }
  };

  const handleDelete = (c) => {
    const uniCount = c.universities?.length || 0;
    Alert.alert('Şehir Sil', `"${c.city_name}" silinsin mi?\n${uniCount > 0 ? `Dikkat: ${uniCount} üniversite ve bölümleri de silinecek!` : ''}`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: async () => {
        try {
          setDeletingId(c.id);
          await api.delete(`/admin/cities/${c.id}`, { headers });
          setCities(prev => prev.filter(x => x.id !== c.id));
          if (stats) setStats(p => ({ ...p, totalCities: p.totalCities - 1 }));
          Alert.alert('Başarılı', 'Şehir silindi.');
        } catch (e) {
          Alert.alert('Hata', e?.response?.data?.message || 'Silinemedi.');
        } finally { setDeletingId(null); }
      }},
    ]);
  };

  return (
    <View>
      <Button title="Yeni Şehir Ekle" onPress={openCreate} style={{ marginBottom: 16 }} />

      {cities.map(c => {
        const uniCount = c.universities?.length || 0;
        const deptCount = c.universities?.reduce((a, u) => a + (u.departments?.length||0), 0) || 0;
        const scores = [
          { label:'Kültür', val:parseFloat(c.culture_score||0) },
          { label:'Doğa', val:parseFloat(c.nature_score||0) },
          { label:'Sosyal', val:parseFloat(c.social_score||0) },
          { label:'Modern', val:parseFloat(c.modern_score||0) },
        ];
        return (
          <GlassCard key={c.id} style={{ marginBottom: 12 }}>
            <View style={s.cityHeader}>
              <View style={{ flex: 1 }}>
                <Heading size={22}>{c.city_name}</Heading>
                <AppText variant="small" style={{ marginTop: 2 }}>{uniCount} üni • {deptCount} bölüm</AppText>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.glassBorder, backgroundColor: palette.chip }]} onPress={() => openEdit(c)} accessibilityRole="button" accessibilityLabel={`${c.city_name} şehrini düzenle`}>
                  <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 12 }}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.danger }]} onPress={() => handleDelete(c)} disabled={deletingId === c.id} accessibilityRole="button" accessibilityLabel={`${c.city_name} şehrini sil`}>
                  {deletingId === c.id
                    ? <ActivityIndicator size="small" color={palette.danger} />
                    : <Text style={{ color: palette.danger, fontFamily: fonts.bodySemi, fontSize: 12 }}>Sil</Text>}
                </TouchableOpacity>
              </View>
            </View>
            {scores.map(sc => (
              <View key={sc.label} style={s.scoreRow}>
                <AppText variant="small" style={{ width: 55 }}>{sc.label}</AppText>
                <View style={[s.scoreBarBg, { backgroundColor: palette.glassBorder }]}>
                  <View style={[s.scoreBarFill, { width:`${Math.min((sc.val/5)*100,100)}%`, backgroundColor: palette.ink }]} />
                </View>
                <Text style={{ color: palette.ink, fontFamily: fonts.bodyBold, fontSize: 11, minWidth: 28, textAlign: 'right' }}>{sc.val.toFixed(1)}</Text>
              </View>
            ))}
          </GlassCard>
        );
      })}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={[s.overlay, { backgroundColor: palette.modalOverlay }]}>
          <View style={[s.sheet, { backgroundColor: palette.base, borderColor: palette.glassBorder, maxHeight: winH * 0.85 }]}>
            <View style={[s.drag, { backgroundColor: palette.mute }]} />
            <Heading size={26} style={{ marginBottom: 4 }}>{editTarget ? 'Şehir düzenle' : 'Yeni şehir'}</Heading>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" style={{ flexShrink: 1 }}>
              <CityForm form={form} setForm={setForm} />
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
  cityHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  miniBtn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  scoreBarBg: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden', marginHorizontal: 8 },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, padding: 24, paddingBottom: 40 },
  drag: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, opacity: 0.4, marginBottom: 16 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
});
