import React, { useState, useRef, useEffect, useContext, useCallback, createContext } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import Button from '../components/Button';
import { colors } from '../theme';

export default function AuthScreen() {
  const { login } = useApp();
  const [name, setName] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.logo}>♻️</Text>
        <Text style={styles.title}>Eco4You</Text>
        <Text style={styles.subtitle}>
          Scanează deșeurile, află unde se aruncă și câștigă puncte pentru fiecare gest ecologic.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Cum te cheamă?"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => name.trim() && login(name)}
        />
        <Button title="Începe" onPress={() => login(name)} disabled={!name.trim()} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light },
  inner: { flex: 1, justifyContent: 'center', padding: 28 },
  logo: { fontSize: 72, textAlign: 'center' },
  title: { fontSize: 36, fontWeight: '800', color: colors.primaryDark, textAlign: 'center', marginTop: 6 },
  subtitle: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8, marginBottom: 32, lineHeight: 22 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: 14,
  },
});
