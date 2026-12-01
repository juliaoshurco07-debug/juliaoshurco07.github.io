import React, { useState, useRef, useEffect, useContext, useCallback, createContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import ResultScreen from './src/screens/ResultScreen';
import RewardsScreen from './src/screens/RewardsScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const TABS = [
  { id: 'home', label: 'Acasă', icon: 'home' },
  { id: 'scan', label: 'Scanează', icon: 'scan' },
  { id: 'rewards', label: 'Premii', icon: 'trophy' },
  { id: 'history', label: 'Istoric', icon: 'time' },
];

function TabBar({ active, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const focused = active === t.id;
        return (
          <TouchableOpacity key={t.id} style={styles.tab} onPress={() => onChange(t.id)}>
            <Ionicons
              name={focused ? t.icon : `${t.icon}-outline`}
              size={t.id === 'scan' ? 28 : 24}
              color={focused ? colors.primary : colors.muted}
            />
            <Text style={[styles.tabLabel, focused && { color: colors.primary, fontWeight: '700' }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function Root() {
  const { ready, state } = useApp();
  const [tab, setTab] = useState('home');
  const [result, setResult] = useState(null);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!state.user) return <AuthScreen />;

  if (result) {
    return (
      <SafeAreaView style={styles.flex} edges={['top']}>
        <ResultScreen
          result={result}
          onClose={() => {
            setResult(null);
            setTab('home');
          }}
          onCancel={() => setResult(null)}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        {tab === 'home' && <HomeScreen onNavigate={setTab} />}
        {tab === 'scan' && <ScanScreen onResult={setResult} />}
        {tab === 'rewards' && <RewardsScreen />}
        {tab === 'history' && <HistoryScreen />}
      </SafeAreaView>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
});
