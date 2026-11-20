import React, { useRef, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, Keyboard, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/typography';
import { Screen, Heading, AppText, Eyebrow, Field, Button, Owi } from '../ui';

// Backend ile aynı kural: en az 8 karakter, en az bir harf ve bir rakam.
const validatePassword = (pw) => {
  if (!pw || pw.length < 8) return 'Şifre en az 8 karakter olmalı.';
  if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(pw)) return 'Şifre en az bir harf içermeli.';
  if (!/[0-9]/.test(pw)) return 'Şifre en az bir rakam içermeli.';
  return null;
};

const MIN_NAME_LENGTH = 2; // backend: first_name / last_name en az 2 karakter

const RegisterScreen = ({ onRegister, onBackToLogin }) => {
  const { palette, fonts } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    current_location: '',
    high_school: '',
    dept_type: '',
    financial_status: '',
  });
  const [loading, setLoading] = useState(false);

  const lastNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const locationRef = useRef(null);
  const schoolRef = useRef(null);
  const deptRef = useRef(null);

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleRegister = async () => {
    if (loading) return;

    const requiredFields = [
      'email',
      'password',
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

    if (
      formData.first_name.trim().length < MIN_NAME_LENGTH ||
      formData.last_name.trim().length < MIN_NAME_LENGTH
    ) {
      Alert.alert('Hata', 'Ad ve soyad en az 2 karakter olmalı.');
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      Alert.alert('Geçersiz şifre', passwordError);
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    const credentials = {
      email: formData.email.trim(),
      password: formData.password,
    };
    const profile = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      current_location: formData.current_location.trim(),
      high_school: formData.high_school.trim(),
      dept_type: formData.dept_type.trim(),
      ...(formData.financial_status ? { financial_status: formData.financial_status } : {}),
    };

    // 1) Hesabı profil alanlarıyla birlikte oluştur (backend registerSchema bunları kabul ediyor)
    try {
      await api.post('/auth/register', { ...credentials, ...profile });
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
      setLoading(false);
      return;
    }

    // 2) Hesap oluştu. Otomatik giriş başarısız olursa kullanıcıyı girişe yönlendir.
    try {
      const loginResponse = await api.post('/auth/login', credentials);
      const token = loginResponse?.data?.data?.token;
      if (!token) throw new Error('Token alınamadı');

      setLoading(false);
      onRegister({
        email: credentials.email,
        token,
        ...profile,
        financial_status: profile.financial_status || '',
        personality_type: null,
      });
    } catch {
      setLoading(false);
      Alert.alert('Hesabın oluşturuldu', 'Hesabın oluşturuldu, lütfen giriş yap.');
      if (onBackToLogin) onBackToLogin();
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* BAŞLIK */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <AppText variant="bold" style={{ letterSpacing: 0.5, marginBottom: 14 }}>
                OwnWay
              </AppText>
              <Heading size={40}>Seni biraz</Heading>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Heading size={40}>tanıyalım</Heading>
                <Heading size={40} italic>.</Heading>
              </View>
              <AppText variant="mute" style={{ marginTop: 10 }}>
                Önerilerin sana göre şekillenmesi için birkaç bilgi yeter.
              </AppText>
            </View>
            <Owi size={72} mood="happy" />
          </View>

          {/* FORM ALANLARI */}
          <View style={{ marginTop: 24, gap: 12 }}>
            <Field
              placeholder="Ad"
              value={formData.first_name}
              onChangeText={(v) => updateField('first_name', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => lastNameRef.current?.focus()}
            />
            <Field
              ref={lastNameRef}
              placeholder="Soyad"
              value={formData.last_name}
              onChangeText={(v) => updateField('last_name', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => emailRef.current?.focus()}
            />
            <Field
              ref={emailRef}
              placeholder="E-posta"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              value={formData.email}
              onChangeText={(v) => updateField('email', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <Field
              ref={passwordRef}
              placeholder="Şifre"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              value={formData.password}
              onChangeText={(v) => updateField('password', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => locationRef.current?.focus()}
            />
            <AppText variant="small" style={{ marginTop: -4, marginLeft: 8 }}>
              En az 8 karakter, en az bir harf ve bir rakam.
            </AppText>
            <Field
              ref={locationRef}
              placeholder="Şehir"
              value={formData.current_location}
              onChangeText={(v) => updateField('current_location', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => schoolRef.current?.focus()}
            />
            <Field
              ref={schoolRef}
              placeholder="Lise"
              value={formData.high_school}
              onChangeText={(v) => updateField('high_school', v)}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => deptRef.current?.focus()}
            />
            <Field
              ref={deptRef}
              placeholder="Bölüm Türü"
              value={formData.dept_type}
              onChangeText={(v) => updateField('dept_type', v)}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />

            <Eyebrow style={{ marginTop: 8, marginLeft: 8 }}>Finansal durum</Eyebrow>
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: palette.glass,
                borderColor: palette.glassBorder,
                borderWidth: 1,
                borderRadius: radius.pill,
                padding: 4,
              }}
            >
              {['Düşük', 'Orta', 'Yüksek'].map((status) => {
                const active = formData.financial_status === status;
                return (
                  <TouchableOpacity
                    key={status}
                    activeOpacity={0.8}
                    onPress={() => updateField('financial_status', status)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: radius.pill,
                      backgroundColor: active ? palette.cta : 'transparent',
                    }}
                  >
                    <AppText
                      variant="bold"
                      style={{ fontSize: 14, color: active ? palette.ctaText : palette.mute, fontFamily: fonts.bodySemi }}
                    >
                      {status}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Button title="Devam et" onPress={handleRegister} loading={loading} style={{ marginTop: 24 }} />

          <TouchableOpacity
            onPress={onBackToLogin}
            hitSlop={8}
            accessibilityRole="button"
            style={{ marginTop: 16, alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: 10 }}
          >
            <AppText variant="mute">Zaten hesabın var mı? Geri dön</AppText>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default RegisterScreen;
