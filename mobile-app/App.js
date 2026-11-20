import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Pressable, ActivityIndicator, ScrollView as RNScrollView, Alert, BackHandler } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { api, setAuthToken, setUnauthorizedHandler } from './src/screens/api';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { useFonts } from 'expo-font';
import { fontAssets, radius } from './src/theme/typography';
import { Screen, GlassCard, Heading, AppText, Eyebrow, Button, IconBubble, Owi } from './src/ui';
import { cityQuestions as questions } from './src/data/cityQuestions';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import JobScreen from './src/screens/JobScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AdminScreen from './src/screens/AdminScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Tab = createBottomTabNavigator();

const EMPTY_SCORES = { culture: 0, modern: 0, social: 0, nature: 0 };

function MainApp() {
  const { palette, fonts } = useTheme();
  const [user, setUser] = useState(null);
  const [appState, setAppState] = useState('login');

  // Form (analiz) state
  const [currentQ, setCurrentQ] = useState(0);
  const [userScores, setUserScores] = useState(EMPTY_SCORES);
  const [submitting, setSubmitting] = useState(false);
  // Cevaplar index -> kategori; geri gidince ilgili index yeniden yazılır
  const answersRef = useRef([]);
  const submittingRef = useRef(false);
  const appStateRef = useRef(appState);
  useEffect(() => {
    appStateRef.current = appState;
  }, [appState]);

  const resetTest = useCallback(() => {
    answersRef.current = [];
    submittingRef.current = false;
    setSubmitting(false);
    setCurrentQ(0);
    setUserScores(EMPTY_SCORES);
  }, []);

  const resetSession = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    resetTest();
    setAppState('login');
  }, [resetTest]);

  // Herhangi bir istek 401 dönerse oturumu düşür
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (appStateRef.current === 'login' || appStateRef.current === 'register') return;
      resetSession();
      Alert.alert('Oturum sona erdi', 'Lütfen tekrar giriş yap.');
    });
    return () => setUnauthorizedHandler(null);
  }, [resetSession]);

  const handleExitTest = useCallback(() => {
    Alert.alert(
      'Testi Durdur',
      'Testi yarıda bırakmak istediğine emin misin? İlerleme kaydedilmeyecek.',
      [
        { text: 'Devam Et', style: 'cancel' },
        {
          text: 'Çık',
          style: 'destructive',
          onPress: () => {
            resetTest();
            setAppState(user ? 'main' : 'login');
          },
        },
      ]
    );
  }, [resetTest, user]);

  // Android geri tuşu: register -> login, form -> testi durdur, result -> main
  useEffect(() => {
    if (appState !== 'register' && appState !== 'form' && appState !== 'result') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (appState === 'register') setAppState('login');
      else if (appState === 'form') handleExitTest();
      else setAppState('main');
      return true;
    });
    return () => sub.remove();
  }, [appState, handleExitTest]);

  // 1. GİRİŞ EKRANI
  if (appState === 'login') {
    return (
      <LoginScreen
        onLogin={(data) => {
          setAuthToken(data?.token);
          setUser(data);
          setAppState(data?.role === 'ADMIN' ? 'admin' : 'main');
        }}
        onGoToRegister={() => setAppState('register')}
      />
    );
  }

  // ADMİN EKRANI
  if (appState === 'admin') {
    return <AdminScreen user={user} navigation={null} onLogout={resetSession} />;
  }

  // 2. KAYIT EKRANI
  if (appState === 'register') {
    return (
      <RegisterScreen
        onRegister={(data) => {
          setAuthToken(data?.token);
          setUser(data);
          resetTest(); // kayıt olunca test 1. sorudan başlar
          setAppState('form');
        }}
        onBackToLogin={() => setAppState('login')}
      />
    );
  }

  // 3. ANALİZ FORMU EKRANI (12 soru, kategori başına 3)
  if (appState === 'form') {
    const submitAnswers = async () => {
      // Skor sadece bitişte cevaplardan hesaplanır
      const counts = { ...EMPTY_SCORES };
      answersRef.current.forEach((cat) => {
        if (cat) counts[cat] += 1;
      });
      const total = questions.length;
      const payload = {
        culture_w: Math.round((counts.culture / total) * 100),
        modern_w: Math.round((counts.modern / total) * 100),
        social_w: Math.round((counts.social / total) * 100),
        nature_w: Math.round((counts.nature / total) * 100),
      };

      try {
        await api.post('/user/test-scores', payload, {
          headers: { Authorization: `Bearer ${user?.token}` },
        });
      } catch {
        submittingRef.current = false;
        setSubmitting(false);
        Alert.alert('Kaydedilemedi', 'Sonuçların kaydedilemedi, tekrar dene.');
        return;
      }

      resetTest();
      setAppState('result');
    };

    const handleAnswer = (cat) => {
      if (submittingRef.current) return;
      answersRef.current[currentQ] = cat;

      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        submittingRef.current = true;
        setSubmitting(true);
        submitAnswers();
      }
    };

    const q = questions[currentQ];
    return (
      <Screen>
        {/* ÜST BAR: geri, segmentli ilerleme, kapat */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 28 }}>
          {currentQ > 0 ? (
            <IconBubble onPress={() => { if (!submittingRef.current) setCurrentQ(currentQ - 1); }}>
              <Ionicons name="arrow-back" size={18} color={palette.ink} />
            </IconBubble>
          ) : (
            <View style={{ width: 38 }} />
          )}
          <View style={{ flex: 1, flexDirection: 'row', gap: 3, marginHorizontal: 12 }}>
            {questions.map((_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: i <= currentQ ? palette.cta : palette.glassBorder,
                }}
              />
            ))}
          </View>
          <IconBubble onPress={handleExitTest}>
            <Ionicons name="close" size={18} color={palette.ink} />
          </IconBubble>
        </View>

        <RNScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Eyebrow style={{ marginBottom: 10 }}>Soru {currentQ + 1} / {questions.length}</Eyebrow>
              <Heading size={30}>{q.q}</Heading>
            </View>
            <Owi size={56} mood="think" />
          </View>

          <View style={{ marginTop: 24, gap: 12 }}>
            {q.options.map((item, index) => (
              <Pressable
                key={index}
                onPress={() => handleAnswer(item.cat)}
                disabled={submitting}
                style={({ pressed }) => ({
                  backgroundColor: pressed ? palette.acc : palette.glass,
                  borderColor: pressed ? palette.acc : palette.glassBorder,
                  borderWidth: 1,
                  borderRadius: radius.card,
                  paddingVertical: 18,
                  paddingHorizontal: 18,
                })}
              >
                {({ pressed }) => (
                  <Text style={{ color: pressed ? palette.accText : palette.ink, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22 }}>
                    {item.text}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        </RNScrollView>
      </Screen>
    );
  }


  // 4. ANALİZ SONUÇ SAYFASI
  if (appState === 'result') {
    return <ResultScreen
      user={user}
      onFinish={() => setAppState('main')}
      onRetry={() => { resetTest(); setAppState('form'); }}
    />;
  }

  // 5. ANA UYGULAMA (Giriş tamamlandıktan sonra)
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Ana Sayfa" component={HomeScreen} />
      <Tab.Screen name="Meslekler" component={JobScreen} />
      <Tab.Screen name="Harita" component={MapScreen} />
      <Tab.Screen name="Profil" options={{ headerShown: false }}>
  {() => (
    <ProfileScreen
      user={user}
      scores={userScores}
      onLogout={resetSession}
      onResetTest={() => {
        resetTest();
        setAppState('form');
      }}
      onUserUpdate={(updatedFields) => {
        setUser((prev) => ({ ...prev, ...updatedFields }));
      }}
    />
  )}
</Tab.Screen>
    </Tab.Navigator>
  );
}

// ─── RESULT SCREEN BİLEŞENİ ─────────────────────────────────────────────────
function ResultScreen({ user, onFinish, onRetry }) {
  const { palette, fonts } = useTheme();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = user?.token;

  const fetchCities = useCallback(async () => {
    try {
      const response = await api.get('/recommendation/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Yanıt { success, count, data: [...] }; şehir bazında tekilleştir, en yüksek skoru al
      const rawList = response?.data?.data || [];
      const cityMap = new Map();
      rawList.forEach((item) => {
        if (!cityMap.has(item.city_name) || item.match_score > cityMap.get(item.city_name).match_score) {
          cityMap.set(item.city_name, item);
        }
      });
      const uniqueCities = Array.from(cityMap.values())
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 3);
      setCities(uniqueCities);
    } catch (e) {
      const msg = e?.response?.data?.message || 'Öneriler yüklenemedi. Lütfen tekrar deneyin.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // Mount'ta veri çekme; setState yalnızca istek bittikten sonra çalışır
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCities();
  }, [fetchCities]);

  const retryFetch = () => {
    setLoading(true);
    setError(null);
    fetchCities();
  };

  const pct = (v) => Math.round(Math.min(Math.max(Number(v) || 0, 0), 100));
  const best = cities[0];
  const others = cities.slice(1);

  return (
    <Screen>
      <RNScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 8, paddingBottom: 40 }}>
        {/* Owi + konuşma balonu */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 }}>
          <Owi size={72} mood="happy" />
          <GlassCard strong style={{ flex: 1, paddingVertical: 14 }}>
            <Heading size={24}>Bu şehir sana yakışıyor!</Heading>
            <AppText variant="mute" style={{ marginTop: 4 }}>
              Cevaplarına göre en uyumlu şehirleri sıraladım.
            </AppText>
          </GlassCard>
        </View>

        {loading ? (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <ActivityIndicator size="large" color={palette.ink} />
            <AppText variant="mute" style={{ marginTop: 16 }}>Şehirler hesaplanıyor...</AppText>
          </View>
        ) : error || cities.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 32 }}>
            <AppText style={{ color: palette.danger, textAlign: 'center', marginBottom: 20 }}>
              {error || 'Henüz bir öneri bulunamadı.'}
            </AppText>
            <View style={{ alignSelf: 'stretch', gap: 12 }}>
              <Button title="Tekrar dene" onPress={retryFetch} />
              <Button title="Ana sayfaya git" variant="glass" onPress={onFinish} />
              <Button title="Testi tekrar çöz" variant="glass" onPress={onRetry} />
            </View>
          </View>
        ) : (
          <>
            {/* En uyumlu şehir */}
            <GlassCard strong style={{ padding: 22 }}>
              <Eyebrow>En uyumlu şehir</Eyebrow>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 }}>
                <Heading size={40} style={{ flex: 1, paddingRight: 8 }}>{best.city_name}</Heading>
                <View style={{ alignItems: 'flex-end' }}>
                  <Heading size={48} italic>%{pct(best.match_score)}</Heading>
                  <AppText variant="small">uyum</AppText>
                </View>
              </View>
              {best.explanations?.length > 0 && (
                <AppText variant="mute" style={{ marginTop: 12 }}>{best.explanations[0]}</AppText>
              )}
            </GlassCard>

            {/* Diğer öneriler */}
            {others.length > 0 && (
              <View style={{ marginTop: 14, flexDirection: 'row', gap: 12 }}>
                {others.map((item, index) => (
                  <GlassCard key={item.city_name + index} style={{ flex: 1, padding: 16 }}>
                    <Eyebrow>#{index + 2}</Eyebrow>
                    <Heading size={24} style={{ marginTop: 6 }}>{item.city_name}</Heading>
                    <Heading size={30} italic style={{ marginTop: 8 }}>%{pct(item.match_score)}</Heading>
                  </GlassCard>
                ))}
              </View>
            )}
          </>
        )}

        <AppText variant="small" style={{ textAlign: 'center', marginTop: 20, fontFamily: fonts.bodyMedium }}>
          Bu bir öneridir. Nihai karar sana ait.
        </AppText>

        {/* Alt butonlar */}
        {!loading && !error && cities.length > 0 && (
          <View style={{ marginTop: 20, gap: 12 }}>
            <Button title="Ana sayfaya git" onPress={onFinish} />
            <Button title="Testi tekrar çöz" variant="glass" onPress={onRetry} />
          </View>
        )}
      </RNScrollView>
    </Screen>
  );
}

// ─── CUSTOM TAB BAR ───────────────────────────────────────────────────────────
const TAB_CONFIG = [
  { name: 'Ana Sayfa', icon: 'home-outline', iconActive: 'home', label: 'Ana Sayfa' },
  { name: 'Meslekler', icon: 'briefcase-outline', iconActive: 'briefcase', label: 'Meslekler' },
  { name: 'Harita', icon: 'map-outline', iconActive: 'map', label: 'Harita' },
  { name: 'Profil', icon: 'person-outline', iconActive: 'person', label: 'Profil' },
];

function CustomTabBar({ state, descriptors, navigation }) {
  const { palette, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const visibleRoutes = state.routes.filter((route) => TAB_CONFIG.some((t) => t.name === route.name));

  return (
    <View style={[tabBarStyles.wrapper, { bottom: Math.max(insets.bottom, 8) + 16 }]} pointerEvents="box-none">
      <View
        style={[
          tabBarStyles.container,
          { backgroundColor: palette.tabBar, borderColor: palette.glassBorder, shadowColor: palette.shadow },
        ]}
      >
        {visibleRoutes.map((route) => {
          const isFocused = state.index === state.routes.indexOf(route);
          const cfg = TAB_CONFIG.find((t) => t.name === route.name) || TAB_CONFIG[0];

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={cfg.label}
              style={tabBarStyles.tab}
            >
              <View
                style={[
                  tabBarStyles.iconCircle,
                  { backgroundColor: isFocused ? palette.cta : 'transparent' },
                ]}
              >
                <Ionicons
                  name={isFocused ? cfg.iconActive : cfg.icon}
                  size={20}
                  color={isFocused ? palette.ctaText : palette.mute}
                />
              </View>
              <Text
                style={{
                  fontFamily: isFocused ? fonts.bodyBold : fonts.bodyMedium,
                  fontSize: 10,
                  marginTop: 2,
                  color: isFocused ? palette.ink : palette.mute,
                }}
              >
                {cfg.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const tabBarStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    width: '100%',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconCircle: {
    width: 44,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});


export default function App() {
  const [loaded, error] = useFonts(fontAssets);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}