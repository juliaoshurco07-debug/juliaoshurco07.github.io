import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { getLevelInfo } from '../data/gamification';
import { CATEGORIES } from '../data/wasteCategories';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors } from '../theme';

const TIPS = [
  'Clătește ambalajele înainte să le arunci: se reciclează mai ușor.',
  'Bateriile nu se aruncă la gunoi — du-le la un punct de colectare.',
  'Un pet strivit ocupă de 3 ori mai puțin loc în container.',
  'Sticla se poate recicla la infinit, fără pierderi de calitate.',
  'Hârtia unsuroasă (cutia de pizza murdară) nu se reciclează.',
];

export default function HomeScreen({ onNavigate }) {
  const { state, logout } = useApp();
  const info = getLevelInfo(state.totalPoints);
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const last = state.history.slice(0, 3);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>Salut, {state.user.name}! 👋</Text>
          <Text style={styles.sub}>Hai să reciclăm azi</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Ieși</Text>
        </TouchableOpacity>
      </View>

      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={styles.levelName}>{info.current.name}</Text>
        <Text style={styles.points}>{state.points} puncte</Text>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${Math.round(info.progress * 100)}%` }]} />
        </View>
        <Text style={styles.nextText}>
          {info.next
            ? `${info.next.min - state.totalPoints} puncte până la „${info.next.name}”`
            : 'Ai atins nivelul maxim! 🎉'}
        </Text>
      </Card>

      <Button title="📷  Scanează un deșeu" onPress={() => onNavigate('scan')} style={{ marginBottom: 14 }} />

      <View style={styles.statsRow}>
        <Card style={styles.stat}>
          <Text style={styles.statNum}>{state.history.length}</Text>
          <Text style={styles.statLabel}>scanări</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statNum}>{state.totalPoints}</Text>
          <Text style={styles.statLabel}>puncte totale</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statNum}>{state.redeemed.length}</Text>
          <Text style={styles.statLabel}>premii</Text>
        </Card>
      </View>

      <Card style={{ backgroundColor: colors.light }}>
        <Text style={styles.tipTitle}>💡 Sfatul zilei</Text>
        <Text style={styles.tipText}>{tip}</Text>
      </Card>

      <Text style={styles.section}>Ultimele scanări</Text>
      {last.length === 0 ? (
        <Text style={styles.empty}>Nu ai nicio scanare încă. Începe acum!</Text>
      ) : (
        last.map((h) => {
          const c = CATEGORIES[h.categoryId];
          return (
            <Card key={h.id} style={styles.row}>
              <Text style={{ fontSize: 28 }}>{c.emoji}</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>{h.title}</Text>
                <Text style={styles.rowSub}>{c.name}</Text>
              </View>
              <Text style={styles.rowPts}>+{h.points}</Text>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  hello: { fontSize: 22, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginTop: 2 },
  logout: { color: colors.primary, fontWeight: '700' },
  levelName: { color: '#C8E6C9', fontWeight: '700', fontSize: 13, textTransform: 'uppercase' },
  points: { color: '#fff', fontSize: 34, fontWeight: '800', marginVertical: 4 },
  barBg: { height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden', marginTop: 6 },
  barFill: { height: 10, backgroundColor: '#fff', borderRadius: 5 },
  nextText: { color: '#E8F5E9', marginTop: 8, fontSize: 12 },
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  statNum: { fontSize: 24, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  tipTitle: { fontWeight: '800', color: colors.primaryDark, marginBottom: 4 },
  tipText: { color: colors.text, lineHeight: 20 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginVertical: 8 },
  empty: { color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10 },
  rowTitle: { fontWeight: '700', color: colors.text },
  rowSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  rowPts: { color: colors.primary, fontWeight: '800', fontSize: 16 },
});
