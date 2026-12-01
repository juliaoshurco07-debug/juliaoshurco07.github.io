import React, { useState, useRef, useEffect, useContext, useCallback, createContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import { lookupBarcode, classifyImage } from '../services/classifier';
import { colors } from '../theme';

export default function ScanScreen({ onResult }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState('barcode'); // 'barcode' | 'photo'
  const [busy, setBusy] = useState(false);
  const [facing, setFacing] = useState('back');
  const cameraRef = useRef(null);
  const lock = useRef(false);

  // ---- permisiuni ----
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 56 }}>📷</Text>
        <Text style={styles.permTitle}>Avem nevoie de cameră</Text>
        <Text style={styles.permText}>
          Eco4You folosește camera pentru a scana codul de bare sau a fotografia deșeul.
        </Text>
        <Button title="Permite accesul" onPress={requestPermission} style={{ marginTop: 18 }} />
      </View>
    );
  }

  // ---- acțiuni ----
  const onBarcode = async ({ data }) => {
    if (lock.current || busy) return;
    lock.current = true;
    setBusy(true);
    const res = await lookupBarcode(data);
    setBusy(false);
    onResult(res);
  };

  const takePhoto = async () => {
    if (busy || !cameraRef.current) return;
    try {
      setBusy(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      const res = await classifyImage(photo.uri);
      setBusy(false);
      onResult(res);
    } catch (e) {
      setBusy(false);
      Alert.alert('Eroare', 'Nu am putut face fotografia. Încearcă din nou.');
    }
  };

  const pickFromGallery = async () => {
    if (busy) return;
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.6,
      });
      if (picked.canceled) return;
      setBusy(true);
      const res = await classifyImage(picked.assets[0].uri);
      setBusy(false);
      onResult(res);
    } catch (e) {
      setBusy(false);
      Alert.alert('Eroare', 'Nu am putut deschide galeria.');
    }
  };

  const manual = () =>
    onResult({ source: 'manual', title: 'Deșeu ales manual', categoryId: null, imageUri: null });

  return (
    <View style={styles.flex}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'],
        }}
        onBarcodeScanned={mode === 'barcode' ? onBarcode : undefined}
      />

      {/* Cadru de scanare */}
      <View pointerEvents="none" style={styles.overlay}>
        <View style={[styles.frame, mode === 'photo' && styles.framePhoto]} />
        <Text style={styles.hint}>
          {mode === 'barcode'
            ? 'Îndreaptă camera spre codul de bare al produsului'
            : 'Încadrează deșeul și apasă butonul'}
        </Text>
      </View>

      {/* Selector mod */}
      <View style={styles.modeBar}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'barcode' && styles.modeActive]}
          onPress={() => setMode('barcode')}
        >
          <Text style={[styles.modeText, mode === 'barcode' && { color: '#fff' }]}>Cod de bare</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'photo' && styles.modeActive]}
          onPress={() => setMode('photo')}
        >
          <Text style={[styles.modeText, mode === 'photo' && { color: '#fff' }]}>Foto</Text>
        </TouchableOpacity>
      </View>

      {/* Controale jos */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.sideBtn} onPress={pickFromGallery}>
          <Ionicons name="images" size={26} color="#fff" />
        </TouchableOpacity>

        {mode === 'photo' ? (
          <TouchableOpacity style={styles.shutter} onPress={takePhoto} disabled={busy}>
            <View style={styles.shutterInner} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.manualBtn} onPress={manual}>
            <Text style={styles.manualText}>Alege manual</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.sideBtn}
          onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
        >
          <Ionicons name="camera-reverse" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {busy && (
        <View style={styles.busy}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 10, fontWeight: '600' }}>Se analizează...</Text>
        </View>
      )}

      {Platform.OS === 'web' && (
        <Text style={styles.webNote}>
          Pe web camera poate să nu funcționeze. Deschide proiectul în Expo Go pe telefon.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, backgroundColor: colors.bg },
  permTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 10 },
  permText: { color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 260, height: 160, borderWidth: 3, borderColor: '#fff', borderRadius: 18 },
  framePhoto: { width: 280, height: 280 },
  hint: {
    color: '#fff',
    marginTop: 16,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: '#000',
    textShadowRadius: 6,
  },
  modeBar: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 24,
    padding: 4,
  },
  modeBtn: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: 20 },
  modeActive: { backgroundColor: colors.primary },
  modeText: { color: '#ddd', fontWeight: '700' },
  controls: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  sideBtn: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  shutter: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
  manualBtn: { paddingVertical: 14, paddingHorizontal: 22, borderRadius: 28, backgroundColor: 'rgba(0,0,0,0.55)' },
  manualText: { color: '#fff', fontWeight: '700' },
  busy: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  webNote: { position: 'absolute', top: 70, alignSelf: 'center', color: '#FFE082', textAlign: 'center', paddingHorizontal: 20 },
});
