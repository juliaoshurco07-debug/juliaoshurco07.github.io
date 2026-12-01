import React from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { BADGES, REWARDS, getLevelInfo } from '../data/gamification';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors } from '../theme';

export default function RewardsScreen() {
  const { state, redeem } = useApp();
  const info = getLevelInfo(state.totalPoints);

  const onRedeem = (reward) => {
    if (redeem(reward)) {
      Alert.alert('Felicitări! 🎉', `Ai obținut: ${reward.name}`);
    } else {
      Alert.alert('Puncte insuficiente', `Mai ai nevoie de ${reward.cost - state.points} puncte.`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Premii & realizări</Text>

      <Card style={styles.levelCard}>
        <Text style={styles.levelLabel}>Nivelul tău</Text>
        <Text style={styles.levelName}>{info.current.name}</Text>
        <Text style={styles.pts}>{state.points} puncte disponibile</Text>
      </Card>

      <Text style={styles.section}>Insigne</Text>
      <View style={styles.badges}>
        {BADGES.map((b) => {
          const done = b.check(state);
          return (
            <View key={b.id} style={[styles.badge, !done && { opacity: 0.4 }]}>
              <Text style={{ fontSize: 34 }}>{done ? b.emoji : '🔒'}</Text>
              <Text style={styles.badgeName}>{b.name}</Text>
              <Text style={styles.badgeDesc}>{b.desc}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.section}>Răscumpără puncte</Text>
      {REWARDS.map((r) => {
        const count = state.redeemed.filter((x) => x.id === r.id).length;
        return (
          <Card key={r.id} style={styles.reward}>
            <Text style={{ fontSize: 32 }}>{r.emoji}</Text>
            <View style={{ flex: 1, marginHorizontal: 12 }}>
              <Text style={styles.rName}>{r.name}</Text>
              <Text style={styles.rCost}>
                {r.cost} puncte{count > 0 ? `  •  obținut de ${count}×` : ''}
              </Text>
            </View>
            <Button
              title="Ia"
              onPress={() => onRedeem(r)}
              disabled={state.points < r.cost}
              style={{ paddingVertical: 10, paddingHorizontal: 18 }}
            />
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 14 },
  levelCard: { backgroundColor: colors.primary, borderColor: colors.primary, alignItems: 'center' },
  levelLabel: { color: '#C8E6C9', fontSize: 12, textTransform: 'uppercase', fontWeight: '700' },
  levelName: { color: '#fff', fontSize: 26, fontWeight: '800', marginVertical: 4 },
  pts: { color: '#E8F5E9' },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 6, marginBottom: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  badge: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeName: { fontWeight: '700', fontSize: 12, color: colors.text, marginTop: 4, textAlign: 'center' },
  badgeDesc: { fontSize: 10, color: colors.muted, textAlign: 'center', marginTop: 2 },
  reward: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  rName: { fontWeight: '700', color: colors.text },
  rCost: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
