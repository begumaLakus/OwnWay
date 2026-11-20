import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Path, Ellipse, Circle, G } from 'react-native-svg';

/**
 * Owi: OwnWay maskotu (yol işareti + yaprak).
 * mood: 'smile' | 'think' | 'happy' | 'sleep'
 * Not: geçici SVG çizimi; marka görseli gelince yalnızca bu dosya değişir.
 */
export default function Owi({ size = 80, mood = 'smile', style }) {
  return (
    <Svg width={size} height={size * 1.24} viewBox="0 0 100 124" style={style}>
      <Defs>
        <LinearGradient id="owiGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#d9ff7a" />
          <Stop offset="0.55" stopColor="#9be34a" />
          <Stop offset="1" stopColor="#4fbf6a" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="50" cy="118" rx="20" ry="3.5" fill="#000" opacity="0.16" />
      <Path d="M50 112C50 112 14 72 14 46a36 36 0 1 1 72 0C86 72 50 112 50 112Z" fill="url(#owiGrad)" />
      <Path d="M52 12C52 4 62 0 72 3c0 9-8 14-20 9Z" fill="#2f9e4f" />
      <Ellipse cx="34" cy="26" rx="9" ry="5" transform="rotate(-35 34 26)" fill="#fff" opacity="0.55" />
      <Circle cx="31" cy="58" r="5.5" fill="#ffb59a" opacity="0.75" />
      <Circle cx="69" cy="58" r="5.5" fill="#ffb59a" opacity="0.75" />
      <Face mood={mood} />
    </Svg>
  );
}

function Face({ mood }) {
  const dark = '#1d2a17';
  if (mood === 'happy') {
    return (
      <G>
        <Path d="M32 46q6-8 12 0" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        <Path d="M56 46q6-8 12 0" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        <Path d="M40 55q10 12 20 0Z" fill={dark} />
      </G>
    );
  }
  if (mood === 'sleep') {
    return (
      <G>
        <Path d="M32 46q6 6 12 0" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        <Path d="M56 46q6 6 12 0" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        <Path d="M45 59h10" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      </G>
    );
  }
  const think = mood === 'think';
  return (
    <G>
      <Circle cx="38" cy={think ? 43 : 45} r="5.5" fill={dark} />
      <Circle cx="62" cy={think ? 43 : 45} r="5.5" fill={dark} />
      <Circle cx={think ? 41 : 40} cy={think ? 40 : 43} r="1.8" fill="#fff" />
      <Circle cx={think ? 65 : 64} cy={think ? 40 : 43} r="1.8" fill="#fff" />
      {think ? (
        <Path d="M43 59h14" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <Path d="M42 56q8 7 16 0" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      )}
    </G>
  );
}
