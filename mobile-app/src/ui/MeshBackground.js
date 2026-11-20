import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';

/** Tam ekran bulanık "mesh" gradyan zemin (SVG radyal gradyanlar; blur gerektirmez). */
export default function MeshBackground({ style }) {
  const { palette } = useTheme();
  const [b1, b2, b3, b4] = palette.blobs;
  // [renk, cx%, cy%, rx%, ry%]
  const blobs = [
    [b1, 8, 6, 78, 52],
    [b2, 100, 22, 66, 50],
    [b3, 85, 100, 72, 56],
    [b4, 0, 78, 60, 46],
  ];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.base }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          {blobs.map(([c, cx, cy, rx, ry], i) => (
            <RadialGradient
              key={i}
              id={`mesh${i}`}
              cx={`${cx}%`}
              cy={`${cy}%`}
              rx={`${rx}%`}
              ry={`${ry}%`}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor={c} stopOpacity="1" />
              <Stop offset="1" stopColor={c} stopOpacity="0" />
            </RadialGradient>
          ))}
        </Defs>
        {blobs.map((_, i) => (
          <Rect key={i} x="0" y="0" width="100%" height="100%" fill={`url(#mesh${i})`} />
        ))}
      </Svg>
    </View>
  );
}
