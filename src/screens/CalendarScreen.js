import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/T';
import { C, MOODS, dText, dTarget, dayDiff, hasDiary, isPinned, md, todayStr } from '../constants';
import { useApp } from '../store';
import MonthGrid from '../components/MonthGrid';
import { IconPen } from '../components/Icons';
import Mochi from '../components/Mochi';

export default function CalendarScreen({ year, month, onMove }) {
  const { data, theme, openSheet } = useApp();
  // 달력을 좌우로 밀어서 이전 달 / 다음 달
  // 이전·이번·다음 달을 옆으로 나란히 깔아두고 폰 자체 스크롤로 넘김 → 손가락을 끊김 없이 따라옴
  const W = useWindowDimensions().width;
  const pager = useRef(null);
  const pages = [-1, 0, 1].map((o) => {
    const d = new Date(year, month + o, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const center = useCallback(() => pager.current && pager.current.scrollTo({ x: W, animated: false }), [W]);
  // 달이 바뀌면(밀기·오늘·달 고르기) 다시 가운데 페이지로 (화면에 그려지기 전에 맞춰서 깜빡임 없음)
  useLayoutEffect(() => { center(); }, [year, month, center]);
  const onPageEnd = (e) => {
    const p = Math.round(e.nativeEvent.contentOffset.x / W);
    if (p !== 1 && onMove) onMove(p - 1);
  };
  const pressDay = useCallback((s) => openSheet('day', { date: s, tab: 'ev' }), [openSheet]);
  const today = todayStr();
  const [viewH, setViewH] = useState(0);
  const [topH, setTopH] = useState(0);
  // 달력이 화면 아래 끝까지 딱 차게 (아래 '다가오는 기한'이 어중간하게 걸쳐 보이지 않도록)
  const gridH = viewH && topH ? viewH - topH - 2 : 0;
  const v = data.diary[today];
  const m = v && v.mood != null ? MOODS[v.mood] : null;
  const dues = data.events.filter((e) => isPinned(e) && !e.done && e.date >= today).sort((a, b) => dTarget(a).localeCompare(dTarget(b)));

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 120 }} onLayout={(e) => setViewH(e.nativeEvent.layout.height)}>
      <View onLayout={(e) => setTopH(e.nativeEvent.layout.height)}>
      <Pressable style={[st.todayCard, { backgroundColor: theme.s }]} onPress={() => openSheet('day', { date: today, tab: 'dy' })}>
        <View style={st.todayIc}>{m ? <Mochi mood={v.mood} size={32} /> : <IconPen color={theme.a} />}</View>
        <View style={{ flex: 1 }}>
          <Text style={[st.todayL, { color: theme.a }]}>오늘의 기록{m ? ` · ${m.n}` : ''}</Text>
          <Text numberOfLines={1} style={st.todayS}>
            {hasDiary(v) ? (v.text || '사진으로 남긴 하루').split('\n')[0] : '오늘 하루는 어땠나요? 한 줄 남겨보세요'}
          </Text>
        </View>
      </Pressable>

      {dues.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: -10, marginBottom: 14 }} contentContainerStyle={st.chipsRow}>
          {dues.map((e) => (
            <Pressable key={e.id} style={st.chip} onPress={() => openSheet('event', { id: e.id })}>
              <Text style={[st.chipD, { color: dayDiff(dTarget(e), today) > 7 ? C.sub : theme.a }]}>{dText(e)}</Text>
              <Text numberOfLines={1} style={st.chipTx}>{e.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <View style={st.dow}>
        {'일월화수목금토'.split('').map((w, i) => (
          <Text key={w} style={[st.dowTx, i === 0 && { color: C.sun }]}>{w}</Text>
        ))}
      </View>
      </View>
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        directionalLockEnabled
        nestedScrollEnabled
        contentOffset={{ x: W, y: 0 }}
        onLayout={center}
        onMomentumScrollEnd={onPageEnd}
      >
        {pages.map((pg, i) => (
          <View key={i} style={{ width: W }}>
            <MonthGrid year={pg.y} month={pg.m} height={gridH} onPressDay={pressDay} />
          </View>
        ))}
      </ScrollView>

    </ScrollView>
  );
}

const st = StyleSheet.create({
  todayCard: { marginHorizontal: 14, marginTop: 4, marginBottom: 22, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  todayIc: { width: 34, height: 34, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  todayL: { fontSize: 12, fontWeight: '700' },
  todayS: { fontSize: 14.5, fontWeight: '500', marginTop: 2, color: C.ink2 },
  dow: { flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 8 },
  dowTx: { flex: 1, fontSize: 11, color: C.sub, fontWeight: '600', paddingLeft: 6 },
  chipsRow: { gap: 6, paddingHorizontal: 14 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12, maxWidth: 200 },
  chipD: { fontSize: 12.5, fontWeight: '800' },
  chipTx: { fontSize: 12.5, fontWeight: '700', color: C.ink2, flexShrink: 1 },
});
