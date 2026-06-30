import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/authContexts'; // ✅ Perbaiki: authContext (bukan authContexts)
import laporanService from '../../services/laporanService';
import LaporanCard from '../../components/LaporanCard';
import { Colors } from '../../constants/colors';
import { Laporan } from '../../types';
import { Ionicons } from '@expo/vector-icons';

// ─── Stat Card Component ───────────────────────────────────
interface StatCardProps {
  icon: string;
  value: number;
  label: string;
  iconBg: string;
  iconColor: string;
  onPress?: () => void;
  selected?: boolean;
}

function StatCard({ icon, value, label, iconBg, iconColor, onPress, selected }: StatCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.statCard, selected ? styles.statCardSelected : null]}
    >
      <View style={[styles.statIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Section Header Component ──────────────────────────────
interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && (
        <TouchableOpacity onPress={onAction} style={styles.sectionAction} activeOpacity={0.7}>
          <Ionicons name="add-circle-outline" size={16} color="#007AFF" />
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Main Screen ───────────────────────────────────────────
export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [laporanList, setLaporanList] = useState<Laporan[]>([]); // ✅ Tambah type
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const fetchLaporan = async () => {
    try {
      const response = await laporanService.getMyLaporan();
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

  const handlePressLaporan = (id: number) => { // ✅ Tambah type
    router.push({ pathname: '/detail/[id]', params: { id: id.toString() } });
  };

  const stats = {
    total: laporanList.length,
    pending: laporanList.filter((l: Laporan) => l.status === 'pending').length,
    approved: laporanList.filter((l: Laporan) => l.status === 'approved').length,
    rejected: laporanList.filter((l: Laporan) => l.status === 'rejected').length,
  };

  const filteredList =
    selectedStatus === 'all'
      ? laporanList
      : laporanList.filter((l: Laporan) => l.status === selectedStatus);

  const firstName = user?.username?.split(' ')[0] || 'User';
  const initials = firstName?.[0]?.toUpperCase() || 'U';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />
        }
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View>
              <Text style={styles.greeting}>Hello, {firstName}</Text>
              <Text style={styles.subGreeting}>Ada laporan apa nih?</Text>
            </View>
          </View>

          {/* Tombol tambah */}
          <TouchableOpacity
            onPress={() => router.push('/tambah')}
            style={styles.addFab}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="document-text-outline"
            value={stats.total}
            label="Total"
            iconBg="#EEF4FF"
            iconColor="#007AFF"
            onPress={() => setSelectedStatus('all')}
            selected={selectedStatus === 'all'}
          />
          <StatCard
            icon="time-outline"
            value={stats.pending}
            label="Menunggu"
            iconBg="#FFF8EC"
            iconColor="#FF9500"
            onPress={() => setSelectedStatus('pending')}
            selected={selectedStatus === 'pending'}
          />
          <StatCard
            icon="checkmark-circle-outline"
            value={stats.approved}
            label="Disetujui"
            iconBg="#EDFBF3"
            iconColor="#34C759"
            onPress={() => setSelectedStatus('approved')}
            selected={selectedStatus === 'approved'}
          />
          <StatCard
            icon="close-circle-outline"
            value={stats.rejected}
            label="Ditolak"
            iconBg="#FFF0F0"
            iconColor="#FF3B30"
            onPress={() => setSelectedStatus('rejected')}
            selected={selectedStatus === 'rejected'}
          />
        </View>

        {/* ── Divider ── */}
        <View style={styles.divider} />

        {/* ── Section Header ── */}
        <SectionHeader
          title="Laporan Saya"
          actionLabel="Tambah"
          onAction={() => router.push('/tambah')}
        />

        {/* ── List ── */}
        {filteredList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="document-text-outline" size={36} color="#AEAEB2" />
            </View>
            <Text style={styles.emptyTitle}>Belum ada laporan</Text>
            <Text style={styles.emptySubtitle}>Tap tombol + untuk membuat laporan baru</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/tambah')}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyBtnText}>Buat Laporan Baru</Text>
            </TouchableOpacity>
          </View>
          ) : (
          filteredList.map((item: Laporan) => (
            <LaporanCard
              key={item.id}
              laporan={item}
              onPress={() => handlePressLaporan(item.id)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  greeting: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.4,
  },
  subGreeting: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 1,
    letterSpacing: -0.1,
  },
  addFab: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: '#F9F9F9',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
    gap: 6,
  },
  statCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F7FF',
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  divider: {
    height: 8,
    backgroundColor: '#F2F2F7',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.4,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sectionActionText: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 56,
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
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
  },
  emptyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
});