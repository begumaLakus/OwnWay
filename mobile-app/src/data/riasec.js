// RIASEC sabitleri (modül seviyesinde; her render'da yeniden oluşturulmaz).

export const SCORE_OPTIONS = [
  { label: '❌ Hiç Sevmem', score: 1 },
  { label: '📉 Az Severim', score: 2 },
  { label: '😐 Nötr', score: 3 },
  { label: '📈 Severim', score: 4 },
  { label: '🔥 Çok Severim', score: 5 },
];

export const CATEGORY_LABELS = {
  R: { label: 'Gerçekçi', emoji: '🔧' },
  I: { label: 'Araştırmacı', emoji: '🔬' },
  A: { label: 'Sanatsal', emoji: '🎨' },
  S: { label: 'Sosyal', emoji: '🤝' },
  E: { label: 'Girişimci', emoji: '🚀' },
  C: { label: 'Geleneksel', emoji: '📋' },
};

const REALISTIC = { label: 'Gerçekçi', desc: 'El becerisi yüksek, pratik ve sistemli' };
const INVESTIGATIVE = { label: 'Araştırmacı', desc: 'Analitik, meraklı ve problem çözücü' };
const ARTISTIC = { label: 'Sanatsal', desc: 'Yaratıcı, sezgisel ve özgün' };
const SOCIAL = { label: 'Sosyal', desc: 'Empatik, yardımsever ve iletişimçi' };
const ENTERPRISING = { label: 'Girişimci', desc: 'Lider ruhlu, ikna edici ve enerjik' };
const CONVENTIONAL = { label: 'Geleneksel', desc: 'Detaylı, organize ve güvenilir' };

export const RIASEC_MAP = {
  // Tek harf karşılıkları
  R: REALISTIC,
  I: INVESTIGATIVE,
  A: ARTISTIC,
  S: SOCIAL,
  E: ENTERPRISING,
  C: CONVENTIONAL,
  // Tam İngilizce kelimeler (backend'in kaydettiği format)
  REALISTIC,
  INVESTIGATIVE,
  ARTISTIC,
  SOCIAL,
  ENTERPRISING,
  CONVENTIONAL,
};
