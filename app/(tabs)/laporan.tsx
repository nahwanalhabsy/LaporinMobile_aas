import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import laporanService from '../../services/laporanService';
import LaporanCard from '../../components/LaporanCard';
import { Colors } from '../../constants/colors';
import { Laporan } from '../../types';
import { Ionicons } from '@expo/vector-icons';

export default function LaporanScreen() {
  const router = useRouter();
  const [laporanList, setLaporanList] = useState<Laporan[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [search,      setSearch]      = useState('');

  // ── function tetap sama ──────────────────────────────────
  const fetchLaporan = async () => {
    try {
      const response = await laporanService.getAll();
      const data = response.data?.data || [];
      setLaporanList(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchLaporan();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchLaporan();
  };

  const handlePressLaporan = (id: number) => {
    router.push({
      pathname: '/detail/[id]',
      params: { id: id.toString() },
    });
  };
  // ────────────────────────────────────────────────────────

  // filter search (client side)
  const filtered = laporanList.filter(l =>
    !search || l.title?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <LaporanCard
            laporan={item}
            onPress={() => handlePressLaporan(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
          />
        }

        ListHeaderComponent={
          <View style={styles.headerWrap}>
            {/* Title */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Laporan Publik</Text>
                <Text style={styles.subtitle}>
                  {laporanList.length} laporan dari masyarakat
                </Text>
              </View>
            </View>

            {/* Search bar */}
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={16} color="#8E8E93" />
              <TextInput
                placeholder="Cari laporan..."
                placeholderTextColor="#8E8E93"
                value={search}
                onChangeText={setSearch}
                style={styles.searchInput}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')} activeOpacity={0.7}>
                  <Ionicons name="close-circle" size={16} color="#8E8E93" />
                </TouchableOpacity>
              )}
            </View>

            {/* Result count kalau lagi search */}
            {search.length > 0 && (
              <Text style={styles.resultText}>
                {filtered.length} hasil untuk "{search}"
              </Text>
            )}
          </View>
        }

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="document-text-outline" size={36} color="#AEAEB2" />
            </View>
            <Text style={styles.emptyTitle}>
              {search ? 'Tidak ditemukan' : 'Belum ada laporan'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {search
                ? `Tidak ada laporan dengan kata "${search}"`
                : 'Belum ada laporan yang masuk saat ini'}
            </Text>
          </View>
        }

        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filtered.length === 0
            ? { flex: 1 }
            : { paddingBottom: 32 }
        }
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#F2F2F7' }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // ── Container ──
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },

  // ── Header ──
  headerWrap: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    marginBottom: 8,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 3,
    letterSpacing: -0.1,
  },

  // ── Search ──
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1C1C1E',
    padding: 0,
    letterSpacing: -0.2,
  },

  // ── Result text ──
  resultText: {
    fontSize: 13,
    color: '#8E8E93',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },

  // ── Empty ──
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
});