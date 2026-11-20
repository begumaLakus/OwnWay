import React, { useRef, useState } from 'react';
import { View, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { api } from './api';
import { useTheme } from '../context/ThemeContext';
import { Screen, Heading, AppText, Field, Button, Owi } from '../ui';

const LoginScreen = ({ onLogin, onGoToRegister }) => {
  const { palette, fonts } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const handleLogin = async () => {
    if (loading) return;
    if (!email.trim() || !password) {
      Alert.alert('Eksik bilgi', 'Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const data = response.data.data; // { token, first_name, last_name, email, ... }

      onLogin({
        token: data.token,
        role: data.role || 'STUDENT',
        email: data.email,
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        current_location: data.current_location || '',
        high_school: data.high_school || '',
        dept_type: data.dept_type || '',
        personality_type: data.personality_type || '',
      });

      Alert.alert('Başarılı', `Hoş geldin, ${data.first_name || data.email}!`);
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message ||
        (error?.message === 'Network Error'
          ? 'Sunucuya ulaşılamıyor. İnternet bağlantını ve sunucu adresini kontrol et.'
          : 'Giriş başarısız.');
      Alert.alert('Giriş Hatası', errorMsg);
    } finally {
      setLoading(false);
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
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <AppText variant="bold" style={{ fontFamily: fonts.bodyBold, letterSpacing: 0.5, marginBottom: 14 }}>
                OwnWay
              </AppText>
              <Heading size={44}>Kendine uygun</Heading>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Heading size={44}>yolu </Heading>
                <Heading size={44} italic>bul.</Heading>
              </View>
              <AppText variant="mute" style={{ marginTop: 12 }}>
                Birkaç soruda sana yakışan şehri ve bölümü birlikte bulalım.
              </AppText>
            </View>
            <Owi size={84} mood="smile" />
          </View>

          <View style={{ marginTop: 28, gap: 12 }}>
            <Field
              placeholder="E-posta"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <Field
              ref={passwordRef}
              placeholder="Şifre"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
            />
            <Button title="Giriş yap" onPress={handleLogin} loading={loading} style={{ marginTop: 6 }} />
          </View>

          <TouchableOpacity
            onPress={onGoToRegister}
            hitSlop={8}
            accessibilityRole="button"
            style={{ marginTop: 24, alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: 8 }}
          >
            <AppText variant="mute">
              Hesabın yok mu?{' '}
              <AppText variant="bold" style={{ color: palette.ink }}>
                Kayıt ol
              </AppText>
            </AppText>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default LoginScreen;
