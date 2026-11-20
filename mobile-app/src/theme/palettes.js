// OwnWay tema paletleri (Sakin Aurora). Varsayılan: adacayi.
const make = (id, name, p) => ({
  id,
  name,
  swatch: [p.b1, p.b3, p.cta],
  base: p.base,
  blobs: [p.b1, p.b2, p.b3, p.b4],
  ink: p.ink,
  mute: p.mute,
  glass: 'rgba(255,255,255,0.40)',
  glassBorder: 'rgba(255,255,255,0.70)',
  surface: '#FFFFFF',
  cta: p.cta,
  ctaText: p.ctaText,
  acc: p.acc,
  accText: p.accText,
  chip: '#FFFFFF',
  danger: '#B3261E',
  // --- Eski ekranlarla uyumluluk anahtarları ---
  background: p.base,
  cardBackground: 'rgba(255,255,255,0.62)',
  text: p.ink,
  textSecondary: p.mute,
  border: 'rgba(255,255,255,0.70)',
  primary: p.cta,
  shadow: '#000000',
  tabBar: 'rgba(255,255,255,0.72)',
  tabBarInactive: p.mute,
  modalBackground: '#FFFFFF',
  modalOverlay: 'rgba(0,0,0,0.4)',
});

export const PALETTES = {
  adacayi: make('adacayi', 'Adaçayı', {
    base: '#dfe4d6', b1: '#a9bf9a', b2: '#e9e0c6', b3: '#7f9a8a', b4: '#f3eee0',
    ink: '#1f2a22', mute: '#4b5a4f', cta: '#1f2a22', ctaText: '#f3f1e4', acc: '#b9d66a', accText: '#1f2a22',
  }),
  deniz: make('deniz', 'Deniz Camı', {
    base: '#d6e6e4', b1: '#8fc3bd', b2: '#e7f0e1', b3: '#5f9aa3', b4: '#eef4ee',
    ink: '#12302f', mute: '#3d5f5d', cta: '#12302f', ctaText: '#e9fbf6', acc: '#1f6f6a', accText: '#ffffff',
  }),
  lavanta: make('lavanta', 'Lavanta Sisi', {
    base: '#dcd8ea', b1: '#b3a6dd', b2: '#d9e3f5', b3: '#8b86bf', b4: '#efe9f7',
    ink: '#231e3a', mute: '#54507a', cta: '#231e3a', ctaText: '#f4f0ff', acc: '#5a4bb5', accText: '#ffffff',
  }),
};

export const DEFAULT_THEME_ID = 'adacayi';
export const THEME_LIST = Object.values(PALETTES);
