import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Menunggu', color: Colors.pending, bg: '#FFF3E0' },
  approved: { label: 'Disetujui', color: Colors.approved, bg: '#E8F5E9' },
  rejected: { label: 'Ditolak', color: Colors.rejected, bg: '#FFEBEE' },
  in_progress: { label: 'Diproses', color: Colors.inProgress, bg: '#E8EAF6' },
  resolved: { label: 'Selesai', color: Colors.resolved, bg: '#E8F5E9' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  text: {
    fontSize: 11,
    fontWeight: '500',
  },
});