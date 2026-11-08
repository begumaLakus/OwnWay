import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import api from './api';

const PLACEHOLDER = '#9CA3AF';

const RegisterScreen = ({ onRegister, onBackToLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password_hash: '',
    role: 'student',
    first_name: '',
    last_name: '',
    current_location: '',
    high_school: '',
    dept_type: '',
    financial_status: '',
  });
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleRegister = async () => {
    if (loading) return;

    const requiredFields = [
      'email',
      'password_hash',
      'first_name',
      'last_name',
      'current_location',
      'high_school',
      'dept_type',
    ];

    const hasEmptyRequired = requiredFields.some((field) => !String(formData[field] || '').trim());
    if (hasEmptyRequired) {
      Alert.alert('Hata', 'Lütfen zorunlu alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      const registerPayload = {
        email: formData.email.trim(),
        password: formData.password_hash,
      };
      await api.post('/auth/register', registerPayload);

      const loginResponse = await api.post('/auth/login', registerPayload);
      const token = loginResponse?.data?.data?.token;

      const profilePayload = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        current_location: formData.current_location.trim(),
        high_school: formData.high_school.trim(),
        dept_type: formData.dept_type.trim(),
        financial_status: formData.financial_status,
      };

      await api.put('/user/profile', profilePayload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      onRegister({
        email: registerPayload.email,
        token,
        first_name: profilePayload.first_name,
        last_name: profilePayload.last_name,
        current_location: profilePayload.current_location,
        high_school: profilePayload.high_school,
        dept_type: profilePayload.dept_type,
        personality_type: null,
        financial_status: profilePayload.financial_status,
      });
    } catch (error) {
      const backendMessage = error?.response?.data?.message || '';
      let userMessage = 'Kayıt işlemi başarısız oldu. Sunucuyu kontrol et.';

      if (backendMessage.includes('DATABASE_URL')) {
        userMessage = 'Sunucu veritabanı bağlantısı hazır değil. Biraz sonra tekrar dene.';
      } else if (backendMessage) {
        userMessage = backendMessage;
      } else if (error?.message === 'Network Error') {
        userMessage = 'Sunucuya ulaşılamıyor. İnternet bağlantını ve sunucu adresini kontrol et.';
      }

      Alert.alert('Kayıt Hatası', userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* BAŞLIK */}
        <View style={styles.header}>
          <Text style={styles.logoText}>OwnWay</Text>
          <Text style={styles.subTitle}>Kayıt Formu</Text>
        </View>

        {/* FORM ALANLARI */}
        <View style={styles.inputGroup}>
          <TextInput
            placeholder="Ad"
            style={styles.input}
            placeholderTextColor={PLACEHOLDER}
            value={formData.first_name}
            onChangeText={(v) => updateField('first_name', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="Soyad"
            style={styles.input}
            placeholderTextColor={PLACEHOLDER}
            value={formData.last_name}
            onChangeText={(v) => updateField('last_name', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="E-posta"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            placeholderTextColor={PLACEHOLDER}
            value={formData.email}
            onChangeText={(v) => updateField('email', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="Şifre"
            style={styles.input}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            placeholderTextColor={PLACEHOLDER}
            value={formData.password_hash}
            onChangeText={(v) => updateField('password_hash', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="Şehir"
            style={styles.input}
            placeholderTextColor={PLACEHOLDER}
            value={formData.current_location}
            onChangeText={(v) => updateField('current_location', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="Lise"
            style={styles.input}
            placeholderTextColor={PLACEHOLDER}
            value={formData.high_school}
            onChangeText={(v) => updateField('high_school', v)}
            returnKeyType="next"
          />
          <TextInput
            placeholder="Bölüm Türü"
            style={styles.input}
            placeholderTextColor={PLACEHOLDER}
            value={formData.dept_type}
            onChangeText={(v) => updateField('dept_type', v)}
            returnKeyType="done"
          />

          <Text style={styles.sectionLabel}>Finansal Durum</Text>
          <View style={styles.segment}>
            {['Düşük', 'Orta', 'Yüksek'].map((status) => {
              const active = formData.financial_status === status;
              return (
                <TouchableOpacity
                  key={status}
                  style={[styles.segmentItem, active && styles.segmentItemActive]}
                  onPress={() => updateField('financial_status', status)}
                >
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.mainButtonText}>Devam Et</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.backButton} onPress={onBackToLogin}>
          <Text style={styles.backButtonText}>Geri Dön</Text>
        </TouchableOpacity>

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FCF7F2' },
  scrollContent: { paddingHorizontal: 35, alignItems: 'center', paddingTop: 60 },
  header: { marginBottom: 30, alignItems: 'center' },
  logoText: { fontSize: 45, fontWeight: 'bold', color: '#4A90E2' },
  subTitle: { fontSize: 18, color: '#8E8E93', marginTop: 5 },
  inputGroup: { width: '100%' },
  input: {
    width: '100%',
    backgroundColor: '#FFF',
    height: 52,
    borderRadius: 15,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    fontSize: 16,
    color: '#1F2937',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
    marginBottom: 10,
    alignSelf: 'flex-start',
    marginLeft: 5,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#F0F0F0',
    borderRadius: 15,
    padding: 5,
    marginBottom: 20,
    width: '100%',
  },
  segmentItem: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  segmentItemActive: { backgroundColor: '#FFF', elevation: 3 },
  segmentText: { color: '#888', fontWeight: '600' },
  segmentTextActive: { color: '#4A90E2', fontWeight: 'bold' },
  mainButton: {
    width: '100%',
    backgroundColor: '#4A90E2',
    height: 45,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  mainButtonText: { color: '#FFF', fontSize: 17, fontWeight: 'bold' },
  backButton: { marginTop: 20, padding: 10 },
  backButtonText: { color: '#8E8E93', fontSize: 14 },
});

export default RegisterScreen;
