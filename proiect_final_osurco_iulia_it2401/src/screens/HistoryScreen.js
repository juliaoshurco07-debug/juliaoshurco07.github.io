import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/wasteCategories';
import Card from '../components/Card';
import { colors } from '../theme';

export default function HistoryScreen() {
  const { state, clearHistory } = useApp();

  const confirmClear = () =>
    Alert.alert('Șterge istoricul', 'Sigur vrei să ștergi toate scanările? Punctele rămân.', [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: clearHistory },
    ]);

  const sourceLabel = { barcode: 'Cod de bare', photo: 'Fotografie', manual: 'Manual' };

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.title}>Istoric</Text>
        {state.history.length > 0 && (
          <TouchableOpacity onPress={confirmClear}>
            <Text style={styles.clear}>Șterge tot</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={state.history}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 18, paddingTop: 4 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 50 }}>🗂️</Text>
            <Text style={styles.emptyText}>Aici vor apărea deșeurile scanate.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const c = CATEGORIES[item.categoryId];
          return (
            <Card style={styles.row}>
              <View style={[styles.dot, { backgroundColor: c.color }]}>
                <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.name} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.sub}>
                  {c.name} • {sourceLabel[item.source] || 'Scanare'}
                </Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleString('ro-RO')}</Text>
              </View>
              <Text style={styles.pts}>+{item.points}</Text>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  clear: { color: colors.danger, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: colors.muted, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10 },
  dot: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', opacity: 0.9 },
  name: { fontWeight: '700', color: colors.text },
  sub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  date: { color: colors.muted, fontSize: 11, marginTop: 2 },
  pts: { color: colors.primary, fontWeight: '800', fontSize: 16 },
});
