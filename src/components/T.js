import React, { forwardRef } from 'react';
import { DeviceEventEmitter, StyleSheet, Text as RNText, TextInput as RNTextInput } from 'react-native';

// 앱 전체 글꼴: 스위트(SUITE, SIL 오픈 폰트 라이선스)
// 안드로이드는 굵기(fontWeight)만으로 글꼴 파일을 못 고르기 때문에 굵기별 글꼴 이름으로 바꿔줌
export const FONTS = {
  'SUITE-Regular': require('../../assets/fonts/SUITE-Regular.otf'),
  'SUITE-Medium': require('../../assets/fonts/SUITE-Medium.otf'),
  'SUITE-SemiBold': require('../../assets/fonts/SUITE-SemiBold.otf'),
  'SUITE-Bold': require('../../assets/fonts/SUITE-Bold.otf'),
  'SUITE-ExtraBold': require('../../assets/fonts/SUITE-ExtraBold.otf'),
};

const BY_WEIGHT = {
  normal: 'SUITE-Regular',
  100: 'SUITE-Regular',
  200: 'SUITE-Regular',
  300: 'SUITE-Regular',
  400: 'SUITE-Regular',
  500: 'SUITE-Medium',
  600: 'SUITE-SemiBold',
  bold: 'SUITE-Bold',
  700: 'SUITE-Bold',
  800: 'SUITE-ExtraBold',
  900: 'SUITE-ExtraBold',
};

function withFont(style) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return style;
  return [style, { fontFamily: BY_WEIGHT[String(flat.fontWeight || 400)] || 'SUITE-Regular', fontWeight: 'normal' }];
}

export const Text = forwardRef(function Text(props, ref) {
  return <RNText ref={ref} {...props} style={withFont(props.style)} />;
});

// 아이폰 키보드가 "..."을 말줄임표 한 글자(…)로 바꾸면 SUITE 글꼴에서 붕 떠 보여서, 원래 점 세 개로 되돌림
const fixDots = (t) => (t && t.includes('\u2026') ? t.replace(/\u2026/g, '...') : t);

export const TextInput = forwardRef(function TextInput(props, ref) {
  const { onChangeText, onFocus, onContentSizeChange } = props;
  // 입력칸을 누르거나 글이 길어져 줄이 늘면, 시트가 그 칸을 키보드 위로 올려 보여주게 알림
  const reveal = () => setTimeout(() => DeviceEventEmitter.emit('dayfolio:reveal'), 60);
  return (
    <RNTextInput
      ref={ref}
      {...props}
      onFocus={(e) => { reveal(); onFocus && onFocus(e); }}
      onContentSizeChange={(e) => { reveal(); onContentSizeChange && onContentSizeChange(e); }}
      onChangeText={onChangeText ? (t) => onChangeText(fixDots(t)) : undefined}
      style={withFont(props.style)}
    />
  );
});
