import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { personalityQuestions } from '../data/questions';
import { SCORE_OPTIONS, CATEGORY_LABELS } from '../data/riasec';
import { submitCareerTest } from '../utils/careerTest';
import { GlassCard, Heading, AppText, Eyebrow, Button, Chip, Owi } from '../ui';

const MEDALS = ['🥇', '🥈', '🥉'];

// ─── KİŞİLİK TESTİ MODAL BİLEŞENİ ────────────────────────────────────────────
const PersonalityTestModal = ({ visible, onClose, onComplete, user }) => {
  const { palette, fonts } = useTheme();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [testDone, setTestDone] = useState(false);
  const [resultData, setResultData] = useState(null);

  // Bayat yanıtları yok saymak için istek kimliği ve bileşen takibi
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const totalQuestions = personalityQuestions.length;
  const currentQuestion = personalityQuestions[currentQuestionIndex];
  const progress = (currentQuestionIndex + 1) / totalQuestions;

  const resetTest = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTestDone(false);
    setResultData(null);
  };

  const handleClose = () => {
    // Gönderim sürerken kapatmaya izin verme (yanıt kaybolmasın / yarış olmasın)
    if (loading) return;
    const wasCompleted = testDone;
    requestIdRef.current += 1; // uçuştaki bir istek varsa yanıtı bayat say
    resetTest();
    onClose();
    if (wasCompleted && onComplete) onComplete();
  };

  const handleAnswer = (score) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: score }));
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((i) => i + 1);
    }
  };

  const submitTest = async () => {
    if (loading) return;
    if (!user?.token) {
      Alert.alert('Hata', 'Oturum bulunamadı. Lütfen tekrar giriş yapın.');
      return;
    }

    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const result = await submitCareerTest(answers, user.token);
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setResultData(result.topCareers);
      setTestDone(true);
    } catch (error) {
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      console.error('Test gönderme hatası:', error?.message || error);
      const serverMsg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message;
      Alert.alert('Hata', serverMsg || 'Test sonuçları gönderilirken bir hata oluştu.');
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) setLoading(false);
    }
  };

  const allAnswered = Object.keys(answers).length === totalQuestions;
  const category = CATEGORY_LABELS[currentQuestion.category];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <SafeAreaView style={[modalStyles.safeArea, { backgroundColor: palette.modalBackground }]}>
        <View style={modalStyles.topBar}>
          {loading ? (
            <View style={modalStyles.closeSlot} />
          ) : (
            <TouchableOpacity
              onPress={handleClose}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Testi kapat"
              hitSlop={8}
              style={[modalStyles.closeSlot, { backgroundColor: palette.glass, borderColor: palette.glassBorder, borderWidth: 1 }]}
            >
              <Ionicons name="close" size={18} color={palette.ink} />
            </TouchableOpacity>
          )}
          <Eyebrow>Meslek Analiz Testi</Eyebrow>
          <View style={modalStyles.closeSlot} />
        </View>

        {loading ? (
          <View style={modalStyles.center}>
            <Owi size={90} mood="think" />
            <ActivityIndicator size="large" color={palette.cta} style={{ marginTop: 16 }} />
            <AppText variant="mute" style={modalStyles.loadingText}>Kişilik analizi yapılıyor...</AppText>
          </View>
        ) : testDone && resultData ? (
          <ScrollView contentContainerStyle={modalStyles.resultScroll}>
            <View style={modalStyles.resultHeader}>
              <Owi size={90} mood="happy" />
              <Heading size={30} style={{ marginTop: 12 }}>Analiz tamamlandı</Heading>
              <AppText variant="mute" style={{ marginTop: 6, textAlign: 'center' }}>Kişiliğine en uygun meslekler:</AppText>
            </View>

            {resultData.slice(0, 3).map((meslek, i) => (
              <GlassCard key={i} strong style={modalStyles.resultCard}>
                <Text style={modalStyles.resultMedal}>{MEDALS[i]}</Text>
                <View style={{ flex: 1 }}>
                  <Eyebrow>{i + 1}. Öneri</Eyebrow>
                  <Heading size={22} style={{ marginTop: 2 }}>{meslek}</Heading>
                </View>
              </GlassCard>
            ))}

            <Button title="Harika, teşekkürler" onPress={handleClose} style={{ marginTop: 20 }} />
            <Button
              title="Testi tekrar çöz"
              variant="glass"
              style={{ marginTop: 10 }}
              onPress={resetTest}
            />
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={modalStyles.testScroll}>
            <View style={modalStyles.progressRow}>
              <AppText variant="small">Soru {currentQuestionIndex + 1} / {totalQuestions}</AppText>
              <Chip label={`${category?.emoji ?? ''} ${category?.label ?? ''}`} />
            </View>
            <View style={[modalStyles.progressBarBg, { backgroundColor: palette.glassBorder }]}>
              <View style={[modalStyles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: palette.cta }]} />
            </View>

            <View style={{ alignItems: 'center', marginBottom: 8 }}>
              <Owi size={64} mood="think" />
            </View>

            <Heading size={26} style={{ textAlign: 'center', lineHeight: 32 }}>{currentQuestion.text}</Heading>

            <AppText variant="mute" style={modalStyles.hintText}>Bu aktiviteyi yapmaktan ne kadar keyif alırsınız?</AppText>

            <View style={modalStyles.optionsContainer}>
              {SCORE_OPTIONS.map((item) => {
                const isSelected = answers[currentQuestion.id] === item.score;
                return (
                  <TouchableOpacity
                    key={item.score}
                    activeOpacity={0.85}
                    style={[
                      modalStyles.optionBtn,
                      { backgroundColor: palette.glass, borderColor: palette.glassBorder },
                      isSelected && { backgroundColor: palette.cta, borderColor: palette.cta },
                    ]}
                    onPress={() => handleAnswer(item.score)}
                  >
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: 15, color: isSelected ? palette.ctaText : palette.ink }}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={modalStyles.footerRow}>
              {currentQuestionIndex > 0 && (
                <TouchableOpacity
                  style={modalStyles.backBtn}
                  hitSlop={8}
                  onPress={() => setCurrentQuestionIndex((i) => i - 1)}
                >
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: 14, color: palette.mute }}>← Önceki</Text>
                </TouchableOpacity>
              )}
              {allAnswered && (
                <Button title="Analiz Et" variant="accent" onPress={submitTest} style={{ marginLeft: 'auto', paddingHorizontal: 28 }} />
              )}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const modalStyles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  closeSlot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, textAlign: 'center', paddingHorizontal: 30 },
  testScroll: { padding: 20, paddingBottom: 60 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressBarBg: { height: 3, borderRadius: 2, marginBottom: 20 },
  progressBarFill: { height: 3, borderRadius: 2 },
  hintText: { textAlign: 'center', marginTop: 12, marginBottom: 20 },
  optionsContainer: { gap: 10 },
  optionBtn: { paddingVertical: 15, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', borderWidth: 1 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 28, alignItems: 'center', minHeight: 52 },
  backBtn: { padding: 10 },
  resultScroll: { padding: 25, paddingBottom: 60 },
  resultHeader: { alignItems: 'center', marginBottom: 24 },
  resultCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  resultMedal: { fontSize: 28, marginRight: 14 },
});

export default PersonalityTestModal;
