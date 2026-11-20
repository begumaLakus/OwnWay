import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Modal, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { GlassCard, Heading, AppText, Eyebrow, Button, Field } from '../ui';

const EMPTY = { city_id:'', uni_name:'', uni_type:'Devlet', has_campus:'true', campus_count:'1' };

export default function AdminUniversitiesTab({ cities, setCities, stats, setStats, headers }) {
  const { palette, fonts } = useTheme();
  const { height: winH } = useWindowDimensions();
  const nameRef = useRef(null);
  const campusRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedCity, setExpandedCity] = useState(null);

  const openCreate = () => { setEditTarget(null); setForm(EMPTY); setModalVisible(true); };
  const openEdit = (uni) => {
    setEditTarget(uni);
    setForm({ city_id: String(uni.city_id||''), uni_name: uni.uni_name ?? '', uni_type: uni.uni_type ?? 'Devlet', has_campus: String(uni.has_campus ?? true), campus_count: String(uni.campus_count ?? 1) });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.uni_name.trim()) { Alert.alert('Hata','Üniversite adı zorunludur.'); return; }
    if (!form.city_id) { Alert.alert('Hata','Şehir seçimi zorunludur.'); return; }
    const campusRaw = String(form.campus_count ?? '').trim().replace(',', '.');
    const campus = Number(campusRaw);
    if (campusRaw === '' || Number.isNaN(campus) || !Number.isInteger(campus) || campus < 1) {
      Alert.alert('Hata', 'Kampüs sayısı 1 veya daha büyük bir tam sayı olmalıdır.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, uni_name: form.uni_name.trim(), city_id: parseInt(form.city_id, 10), has_campus: form.has_campus === 'true', campus_count: campus };
      if (editTarget) {
        const res = await api.put(`/admin/universities/${editTarget.id}`, payload, { headers });
        setCities(prev => prev.map(c => ({
          ...c,
          universities: c.universities?.map(u => u.id === editTarget.id ? { ...u, ...res.data.data } : u) || []
        })));
        Alert.alert('Başarılı','Üniversite güncellendi.');
      } else {
        const res = await api.post('/admin/universities', payload, { headers });
        const newUni = { ...res.data.data, departments: [] };
        setCities(prev => prev.map(c => c.id === newUni.city_id ? { ...c, universities: [...(c.universities||[]), newUni] } : c));
        if (stats) setStats(p => ({ ...p, totalUniversities: p.totalUniversities + 1 }));
        Alert.alert('Başarılı','Üniversite eklendi.');
      }
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Hata', e?.response?.data?.message || 'İşlem başarısız.');
    } finally { setSaving(false); }
  };

  const handleDelete = (uni) => {
    const deptCount = uni.departments?.length || 0;
    Alert.alert('Üniversite Sil', `"${uni.uni_name}" silinsin mi?\n${deptCount>0?`Dikkat: ${deptCount} bölüm de silinecek!`:''}`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: async () => {
        try {
          setDeletingId(uni.id);
          await api.delete(`/admin/universities/${uni.id}`, { headers });
          setCities(prev => prev.map(c => ({ ...c, universities: c.universities?.filter(u => u.id !== uni.id)||[] })));
          if (stats) setStats(p => ({ ...p, totalUniversities: p.totalUniversities - 1, totalDepartments: p.totalDepartments - (uni.departments?.length||0) }));
          Alert.alert('Başarılı','Üniversite silindi.');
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
  const pillTxt = (active, size = 13) => ({ color: active ? palette.ctaText : palette.ink, fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: size });

  return (
    <View>
      <Button title="Yeni Üniversite Ekle" onPress={openCreate} style={{ marginBottom: 16 }} />

      {cities.map(c => {
        const unis = c.universities || [];
        if (unis.length === 0) return null;
        const isExpanded = expandedCity === c.id;
        return (
          <GlassCard key={c.id} style={{ padding: 0, marginBottom: 12, overflow: 'hidden' }}>
            <TouchableOpacity style={s.groupHeader} onPress={() => setExpandedCity(isExpanded ? null : c.id)} accessibilityRole="button">
              <Heading size={20} style={{ flex: 1 }}>{c.city_name}</Heading>
              <AppText variant="small">{unis.length} üni  {isExpanded ? '▲' : '▼'}</AppText>
            </TouchableOpacity>
            {isExpanded && unis.map(uni => (
              <View key={uni.id} style={[s.uniRow, { borderTopColor: palette.glassBorder }]}>
                <View style={{ flex: 1 }}>
                  <AppText variant="bold" numberOfLines={2} style={{ fontSize: 13 }}>{uni.uni_name}</AppText>
                  <AppText variant="small" style={{ marginTop: 2 }}>{uni.uni_type||'—'} • {uni.departments?.length||0} bölüm</AppText>
                </View>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.glassBorder, backgroundColor: palette.chip }]} onPress={() => openEdit(uni)} accessibilityRole="button" accessibilityLabel={`${uni.uni_name} düzenle`}>
                  <Text style={{ color: palette.ink, fontFamily: fonts.bodySemi, fontSize: 12 }}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.miniBtn, { borderColor: palette.danger }]} onPress={() => handleDelete(uni)} disabled={deletingId===uni.id} accessibilityRole="button" accessibilityLabel={`${uni.uni_name} sil`}>
                  {deletingId===uni.id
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
            <Heading size={26} style={{ marginBottom: 4 }}>{editTarget ? 'Üniversite düzenle' : 'Yeni üniversite'}</Heading>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" style={{ flexShrink: 1 }}>
              <Eyebrow style={s.label}>Şehir Seç</Eyebrow>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginBottom: 4 }}>
                {cities.map(c => {
                  const active = form.city_id === String(c.id);
                  return (
                    <TouchableOpacity key={c.id} style={pill(active)} onPress={() => setForm(p=>({...p,city_id:String(c.id)}))} accessibilityRole="button">
                      <Text style={pillTxt(active)}>{c.city_name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <Eyebrow style={s.label}>Üniversite Adı</Eyebrow>
              <Field ref={nameRef} value={form.uni_name} onChangeText={v=>setForm(p=>({...p,uni_name:v}))} placeholder="Üniversite adı" accessibilityLabel="Üniversite adı" returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => campusRef.current?.focus()} />
              <Eyebrow style={s.label}>Tür</Eyebrow>
              <View style={{ flexDirection:'row', gap:8, marginTop:4 }}>
                {['Devlet','Vakıf'].map(t => {
                  const active = form.uni_type === t;
                  return (
                    <TouchableOpacity key={t} style={pill(active)} onPress={() => setForm(p=>({...p,uni_type:t}))} accessibilityRole="button">
                      <Text style={pillTxt(active)}>{t}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Eyebrow style={s.label}>Kampüs Sayısı</Eyebrow>
              <Field ref={campusRef} value={form.campus_count} onChangeText={v=>setForm(p=>({...p,campus_count:v}))} placeholder="1" accessibilityLabel="Kampüs sayısı" keyboardType="number-pad" returnKeyType="done" />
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
  uniRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, gap: 8 },
  miniBtn: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, padding: 24, paddingBottom: 40 },
  drag: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, opacity: 0.4, marginBottom: 16 },
  label: { marginBottom: 6, marginTop: 12, marginLeft: 6 },
  chipBtn: { paddingHorizontal: 16, height: 44, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, marginRight: 8 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
});
