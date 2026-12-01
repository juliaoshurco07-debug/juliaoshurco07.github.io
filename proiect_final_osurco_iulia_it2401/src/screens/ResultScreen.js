import React, { useState, useRef, useEffect, useContext, useCallback, createContext } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_LIST } from '../data/wasteCategories';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors } from '../theme';

export default function ResultScreen({ result, onClose, onCancel }) {
  const { addScan } = useApp();
  const [categoryId, setCategoryId] = useState(result.categoryId);
  const [earned, setEarned] = useState(null);
  const cat = categoryId ? CATEGORIES[categoryId] : null;

  const confirm = () => {
    const pts = addScan({
      categoryId,
      title: result.title,
      source: result.source,
      imageUri: result.imageUri,
    });
    setEarned(pts);
  };

  // ---- ecran de succes ----
  if (earned !== null) {
    return (
      <View style={styles.success}>
        <Text style={{ fontSize: 80 }}>🎉</Text>
        <Text style={styles.successTitle}>+{earned} puncte!</Text>
        <Text style={styles.successText}>Mulțumim că ai grijă de planetă.</Text>
        <Button title="Gata" onPress={onClose} style={{ marginTop: 24, alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onCancel}>
        <Text style={styles.back}>‹ Înapoi la scanare</Text>
      </TouchableOpacity>

      <Card style={styles.head}>
        {result.imageUri ? <Image source={{ uri: result.imageUri }} style={styles.image} /> : null}
        <Text style={styles.title}>{result.title}</Text>
        {result.code ? <Text style={styles.meta}>Cod de bare: {result.code}</Text> : null}
        {result.packagingInfo ? <Text style={styles.meta}>Ambalaj: {result.packagingInfo}</Text> : null}
        {typeof result.confidence === 'number' ? (
          <Text style={styles.meta}>Încredere model: {Math.round(result.confidence * 100)}%</Text>
        ) : null}
      </Card>

      {result.note ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>ℹ️ {result.note}</Text>
        </View>
      ) : null}

      {cat ? (
        <>
          <Card style={{ borderColor: cat.color, borderWidth: 2 }}>
            <Text style={{ fontSize: 44, textAlign: 'center' }}>{cat.emoji}</Text>
            <Text style={[styles.catName, { color: cat.color }]}>{cat.name}</Text>
            <View style={[styles.binBox, { backgroundColor: cat.color }]}>
              <Text style={styles.binLabel}>Unde se aruncă</Text>
              <Text style={styles.binText}>{cat.bin}</Text>
            </View>
          </Card>

          <Card>
            <Text style={styles.stepsTitle}>Cum pregătești deșeul</Text>
            {cat.steps.map((s, i) => (
              <View key={i} style={styles.step}>
                <View style={[styles.stepNum, { backgroundColor: cat.color }]}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{s}</Text>
              </View>
            ))}
          </Card>
        </>
      ) : (
        <Text style={styles.pick}>Alege categoria deșeului:</Text>
      )}

      <Text style={styles.changeLabel}>{cat ? 'Nu e corect? Schimbă categoria:' : ''}</Text>
      <View style={styles.grid}>
        {CATEGORY_LIST.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.chip,
              categoryId === c.id && { backgroundColor: c.color, borderColor: c.color },
            ]}
            onPress={() => setCategoryId(c.id)}
          >
            <Text style={{ fontSize: 20 }}>{c.emoji}</Text>
            <Text style={[styles.chipText, categoryId === c.id && { color: '#fff' }]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title={cat ? `Confirmă și primește +${cat.points} puncte` : 'Alege o categorie'}
        onPress={confirm}
        disabled={!cat}
        style={{ marginTop: 18 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 40 },
  back: { color: colors.primary, fontWeight: '700', marginBottom: 12, fontSize: 15 },
  head: { alignItems: 'center' },
  image: { width: 120, height: 120, borderRadius: 14, marginBottom: 10, resizeMode: 'contain' },
  title: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4, textAlign: 'center' },
  note: { backgroundColor: '#FFF8E1', borderRadius: 12, padding: 12, marginBottom: 14 },
  noteText: { color: '#6D4C00', lineHeight: 19 },
  catName: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginVertical: 6 },
  binBox: { borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 6 },
  binLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  binText: { color: '#fff', fontSize: 17, fontWeight: '800', marginTop: 2 },
  stepsTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 10 },
  step: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  stepNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  stepNumText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  stepText: { flex: 1, color: colors.text, lineHeight: 20 },
  pick: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 10 },
  changeLabel: { color: colors.muted, marginBottom: 8, fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  chipText: { fontWeight: '600', color: colors.text, fontSize: 13 },
  success: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, backgroundColor: colors.light },
  successTitle: { fontSize: 38, fontWeight: '800', color: colors.primaryDark, marginTop: 8 },
  successText: { color: colors.muted, marginTop: 6, fontSize: 16 },
});
