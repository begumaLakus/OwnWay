import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Text, ActivityIndicator, BackHandler } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from './api';
import CityUniversitiesScreen from './CityUniversitiesScreen';
import { useTheme } from '../context/ThemeContext';
import { GlassCard, AppText } from '../ui';

const CITY_MARKERS = [
  { id: 1, city_name: 'Istanbul', coordinate: { latitude: 41.0082, longitude: 28.9784 } },
  { id: 2, city_name: 'Ankara', coordinate: { latitude: 39.9334, longitude: 32.8597 } },
  { id: 3, city_name: 'Konya', coordinate: { latitude: 37.8714, longitude: 32.4846 } },
  { id: 4, city_name: 'Izmir', coordinate: { latitude: 38.4237, longitude: 27.1428 } },
  { id: 5, city_name: 'Antalya', coordinate: { latitude: 36.8841, longitude: 30.7056 } },
  { id: 6, city_name: 'Erzurum', coordinate: { latitude: 39.9043, longitude: 41.2679 } },
  { id: 7, city_name: 'Zonguldak', coordinate: { latitude: 41.4506, longitude: 31.7908 } },
];

// DB'deki 4 skor
const DB_SCORES = [
  { key: 'cultural', label: 'Kültürel' },
  { key: 'nature', label: 'Doğa' },
  { key: 'social', label: 'Sosyal' },
  { key: 'modern', label: 'Modern' },
];

const normalizeCityKey = (cityName) =>
  String(cityName || '').replaceAll('İ', 'I').replaceAll('ı', 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');

const toFloat = (value) => {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const ScoreRow = ({ label, score }) => {
  const { palette, fonts } = useTheme();
  return (
    <View style={styles.scoreRow}>
      <Text style={[styles.scoreLabel, { color: palette.mute, fontFamily: fonts.body }]}>{label}</Text>
      <View style={styles.starsContainer}>
        <Ionicons name="star" size={11} color={palette.cta} />
        <Text style={[styles.scoreText, { color: palette.ink, fontFamily: fonts.bodyBold }]}>{toFloat(score).toFixed(1)}</Text>
      </View>
    </View>
  );
};

const MapScreen = () => {
  const { palette, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const [cityDataMap, setCityDataMap] = useState({});
  const [loadingKeys, setLoadingKeys] = useState({});
  const [errorKeys, setErrorKeys] = useState({});
  const [uniScreen, setUniScreen] = useState(null); // { cityName, universities }
  const [uniLoading, setUniLoading] = useState(false);
  const [error, setError] = useState('');

  // Önbellek ve devam eden istekler render'dan bağımsız tutulur (eski kapanış sorunu olmasın)
  const cacheRef = useRef({});
  const inflightRef = useRef({});

  // Şehir puanları + üniversiteler + bölümler aynı istekten gelir
  const fetchDiscoveryData = useCallback((cityName) => {
    const key = normalizeCityKey(cityName);
    if (cacheRef.current[key]) return Promise.resolve(cacheRef.current[key]);
    if (inflightRef.current[key]) return inflightRef.current[key];

    setLoadingKeys((prev) => ({ ...prev, [key]: true }));
    setErrorKeys((prev) => ({ ...prev, [key]: false }));
    const request = (async () => {
      try {
        const response = await api.get(`/university/discover/${encodeURIComponent(cityName)}`);
        const discovery = response?.data?.data || null;
        if (!discovery) throw new Error('empty');
        cacheRef.current[key] = discovery;
        setCityDataMap((prev) => ({ ...prev, [key]: discovery }));
        return discovery;
      } catch {
        setErrorKeys((prev) => ({ ...prev, [key]: true }));
        return null;
      } finally {
        delete inflightRef.current[key];
        setLoadingKeys((prev) => ({ ...prev, [key]: false }));
      }
    })();
    inflightRef.current[key] = request;
    return request;
  }, []);

  // Harita açılınca şehirleri arka planda sırayla önceden çek
  useEffect(() => {
    let cancelled = false;
    let timer = null;
    const prefetchAll = async () => {
      for (const marker of CITY_MARKERS) {
        if (cancelled) return;
        await fetchDiscoveryData(marker.city_name);
        // İstekler arasında bekle, sunucuyu bunaltma
        await new Promise((resolve) => {
          timer = setTimeout(resolve, 300);
        });
      }
    };
    prefetchAll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fetchDiscoveryData]);

  // Android geri tuşu: üniversite listesi açıksa kapat
  useEffect(() => {
    if (!uniScreen || !isFocused) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setUniScreen(null);
      return true;
    });
    return () => sub.remove();
  }, [uniScreen, isFocused]);

  // Üniversiteler ekranını aç; veri henüz yoksa önce çek
  const openUniversities = async (item) => {
    setError('');
    const key = normalizeCityKey(item.city_name);
    let discovery = cacheRef.current[key];

    if (!discovery) {
      setUniLoading(true);
      discovery = await fetchDiscoveryData(item.city_name);
      setUniLoading(false);
    }

    if (!discovery) {
      setError(`${item.city_name} için veri bulunamadı.`);
      return;
    }

    setUniScreen({
      cityName: item.city_name,
      universities: discovery.universities || [],
    });
  };

  // Üniversiteler ekranı açıkken onu göster
  if (uniScreen) {
    return (
      <CityUniversitiesScreen
        cityName={uniScreen.cityName}
        universities={uniScreen.universities}
        onClose={() => setUniScreen(null)}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: palette.base }]}>
      {!!error && (
        <GlassCard strong style={[styles.errorText, { top: insets.top + 12 }]}>
          <AppText style={{ color: palette.danger }}>{error}</AppText>
        </GlassCard>
      )}

      {/* Üniversite verisi yüklenirken tam ekran spinner */}
      {uniLoading && (
        <View style={[styles.fullScreenLoading, { backgroundColor: palette.glass }]}>
          <ActivityIndicator size="large" color={palette.cta} />
          <AppText variant="mute" style={styles.loadingText}>Veriler yükleniyor...</AppText>
        </View>
      )}

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 38.9637,
          longitude: 35.2433,
          latitudeDelta: 7,
          longitudeDelta: 7,
        }}
        customMapStyle={buildMapStyle(palette)}
      >
        {CITY_MARKERS.map((item) => {
          const key = normalizeCityKey(item.city_name);
          const discovery = cityDataMap[key];
          const cityInfo = discovery?.city_info;
          const isLoading = loadingKeys[key];
          const hasError = errorKeys[key];
          return (
            <Marker
              key={item.id}
              coordinate={item.coordinate}
              onPress={() => fetchDiscoveryData(item.city_name)}
              onCalloutPress={() => openUniversities(item)}
            >
              <View style={[styles.markerDot, { backgroundColor: palette.cta }]} />
              <Callout tooltip>
                <View style={[styles.bubble, { backgroundColor: palette.surface, borderColor: palette.glassBorder }]}>
                  {/* Başlık bandı */}
                  <View style={[styles.bubbleHeader, { backgroundColor: palette.acc }]}>
                    <Text style={[styles.bubbleCityName, { color: palette.accText, fontFamily: fonts.displayBold }]}>{item.city_name}</Text>
                  </View>

                  {/* İçerik */}
                  <View style={styles.infoArea}>
                    {isLoading ? (
                      <ActivityIndicator size="small" color={palette.cta} style={{ marginVertical: 8 }} />
                    ) : !cityInfo ? (
                      <Text style={[styles.noDataText, { color: palette.mute, fontFamily: fonts.body }]}>{hasError ? 'Yüklenemedi. Tekrar dene' : 'Yükleniyor...'}</Text>
                    ) : (
                      DB_SCORES.map(({ key: scoreKey, label }) => (
                        <ScoreRow
                          key={scoreKey}
                          label={label}
                          score={cityInfo?.scores?.[scoreKey]?.score}
                        />
                      ))
                    )}

                    {/* Hint: callout'a tıklayınca üniversiteler açılır */}
                    <View style={[styles.tapHint, { borderTopColor: palette.glassBorder }]}>
                      <Ionicons name="school-outline" size={10} color={palette.cta} />
                      <Text style={[styles.tapHintText, { color: palette.cta, fontFamily: fonts.bodyBold }]}>Üniversiteleri Gör</Text>
                      <Ionicons name="chevron-forward" size={10} color={palette.cta} />
                    </View>
                  </View>
                </View>
              </Callout>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
};

const buildMapStyle = (palette) => [
  { "elementType": "geometry", "stylers": [{ "color": palette.base }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": palette.mute }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": palette.base }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "visibility": "on" }, { "color": palette.blobs[0] }, { "weight": 1 }] },
  { "featureType": "administrative.country", "elementType": "geometry.stroke", "stylers": [{ "color": palette.blobs[2] }, { "weight": 1.5 }] },
  { "featureType": "administrative.province", "elementType": "geometry.stroke", "stylers": [{ "color": palette.blobs[0] }, { "weight": 1 }] },
  { "featureType": "landscape", "stylers": [{ "color": palette.blobs[3] }] },
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
  { "featureType": "road", "stylers": [{ "visibility": "off" }] },
  { "featureType": "water", "elementType": "geometry.fill", "stylers": [{ "color": palette.blobs[0] }] }
];

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  errorText: { position: 'absolute', left: 12, right: 12, zIndex: 10, padding: 10 },

  // Tam ekran yükleme
  fullScreenLoading: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { marginTop: 12 },

  // --- Marker ---
  markerDot: {
    width: 14, height: 14, borderRadius: 7,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.95)',
    elevation: 4, shadowColor: 'black', shadowOpacity: 0.2, shadowRadius: 3,
  },

  // --- Callout Bubble ---
  bubble: {
    borderRadius: 18,
    width: 155,
    elevation: 10,
    shadowColor: 'black',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  bubbleHeader: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  bubbleCityName: { fontSize: 16 },
  infoArea: { paddingHorizontal: 10, paddingVertical: 8 },
  noDataText: { fontSize: 10, textAlign: 'center', marginVertical: 4 },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5, alignItems: 'center' },
  scoreLabel: { fontSize: 10, flex: 1 },
  starsContainer: { flexDirection: 'row', alignItems: 'center' },
  scoreText: { fontSize: 11, marginLeft: 3 },

  // Üniversiteleri Gör hint
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 7,
    gap: 3,
  },
  tapHintText: { fontSize: 10 },
});

export default MapScreen;