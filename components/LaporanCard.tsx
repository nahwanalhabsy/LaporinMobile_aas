import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import StatusBadge from './StatusBadge';
import { Colors } from '../constants/colors';
import { Laporan } from '../types';
import { Ionicons } from '@expo/vector-icons';

interface LaporanCardProps {
  laporan: Laporan;
  onPress: () => void;
}

export default function LaporanCard({ laporan, onPress }: LaporanCardProps) {
  const formatDate = (date: string) => {
    if (!date) return 'Tanggal tidak tersedia';
    
    const now = new Date();
    const then = new Date(date);
    
    // Pastikan date valid
    if (isNaN(then.getTime())) return 'Tanggal tidak valid';
    
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} bulan lalu`;
    return `${Math.floor(diffDays / 365)} tahun lalu`;
  };

  // Debug: log tanggal untuk cek
  console.log(`Laporan ${laporan.id} created_at:`, laporan.created_at, 'Formatted:', formatDate(laporan.created_at));

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {laporan.image && (
        <Image 
          source={{ uri: `http://172.26.147.143:5000/uploads/image/${laporan.image}` }}
          style={styles.cardImage} 
        />
      )}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {laporan.title}
          </Text>
          <StatusBadge status={laporan.status} />
        </View>
        
        {laporan.nama_kategori && (
          <View style={styles.categoryBadge}>
            <Ionicons name="pricetag-outline" size={12} color={Colors.primary} />
            <Text style={styles.categoryText}>{laporan.nama_kategori}</Text>
          </View>
        )}
        
        <Text style={styles.cardDescription} numberOfLines={2}>
          {laporan.description}
        </Text>
        
        <View style={styles.cardFooter}>
          <View style={styles.userInfo}>
            <Ionicons name="person-circle-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.cardUser}>{laporan.username || 'Anonymous'}</Text>
          </View>
          <View style={styles.dateInfo}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.cardDate}>{formatDate(laporan.created_at)}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 10,
    gap: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.primary,
  },
  cardDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardUser: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});