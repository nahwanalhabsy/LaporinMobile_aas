import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../contexts/authContexts';
import laporanService from '../../services/laporanService';
import komentarService from '../../services/komentarService';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';
import { Colors } from '../../constants/colors';
import { Laporan, Komentar } from '../../types';
import { Ionicons } from '@expo/vector-icons';

interface ToastState {
  visible: boolean;
  message: string;
  type: 'success' | 'error';
}

export default function DetailLaporanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, hasRole } = useAuth();
  const [laporan, setLaporan] = useState<Laporan | null>(null);
  const [komentar, setKomentar] = useState<Komentar[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '', type: 'success' });
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const isAdmin = hasRole(['admin', 'superAdmin']);
  const isOwner = laporan?.user_id === user?.id;

  // ✅ Fungsi goBack yang aman - tidak error meskipun tidak ada screen sebelumnya
  const goBack = () => {
    try {
      if (router.canGoBack()) {
        router.back();
      } else {
        // Jika tidak bisa back, redirect ke home
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('Navigation error:', error);
      router.replace('/(tabs)');
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, visible: false }));
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  const fetchData = async () => {
    try {
      const [laporanRes, komentarRes] = await Promise.all([
        laporanService.getById(parseInt(id)),
        komentarService.getByLaporan(parseInt(id)),
      ]);
      setLaporan(laporanRes.data?.data || null);
      setKomentar(komentarRes.data?.data || []);
    } catch (error) {
      console.error('Error:', error);
      goBack(); // ✅ Pakai goBack yang aman
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await komentarService.create(parseInt(id), newComment);
      setNewComment('');
      showToast('Komentar berhasil ditambahkan', 'success');
      fetchData();
    } catch (error) {
      showToast('Gagal menambah komentar', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    Alert.alert('Hapus Komentar', 'Yakin ingin menghapus komentar ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await komentarService.delete(commentId);
            showToast('Komentar dihapus', 'success');
            fetchData();
          } catch (error) {
            showToast('Gagal hapus komentar', 'error');
          }
        },
      },
    ]);
  };

  const handleDeleteLaporan = async () => {
    Alert.alert('Hapus Laporan', 'Yakin ingin menghapus laporan ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await laporanService.delete(parseInt(id));
            showToast('Laporan berhasil dihapus', 'success');
            setTimeout(() => goBack(), 1500); // ✅ Pakai goBack yang aman
          } catch (error) {
            showToast('Gagal hapus laporan', 'error');
          }
        },
      },
    ]);
  };

  const handleUpdateStatus = async (status: string) => {
    Alert.alert('Ubah Status', `Ubah status menjadi ${status}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ubah',
        onPress: async () => {
          setUpdatingStatus(true);
          try {
            await laporanService.updateStatus(parseInt(id), status);
            showToast('Status berhasil diupdate', 'success');
            fetchData();
          } catch (error) {
            showToast('Gagal update status', 'error');
          } finally {
            setUpdatingStatus(false);
          }
        },
      },
    ]);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!laporan) return null;

  const statusOptions = [
    { label: 'Menunggu', value: 'pending', color: Colors.warning },
    { label: 'Diproses', value: 'in_progress', color: Colors.inProgress },
    { label: 'Disetujui', value: 'approved', color: Colors.success },
    { label: 'Ditolak', value: 'rejected', color: Colors.danger },
    { label: 'Selesai', value: 'resolved', color: Colors.success },
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {laporan.image && (
          <Image
            source={{ uri: `http://172.26.147.143:5000/uploads/image/${laporan.image}` }}
            style={styles.image}
          />
        )}

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{laporan.title}</Text>
            <StatusBadge status={laporan.status} />
            {(isOwner || isAdmin) && (
              <TouchableOpacity onPress={handleDeleteLaporan}>
                <Ionicons name="trash-outline" size={22} color={Colors.danger} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.meta}>
            <Text style={styles.metaText}>Oleh: {laporan.username || 'Anonymous'}</Text>
            <Text style={styles.metaText}>{formatDate(laporan.created_at)}</Text>
            {laporan.lokasi && <Text style={styles.metaText}>📍 {laporan.lokasi}</Text>}
          </View>

          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Deskripsi</Text>
            <Text style={styles.descriptionText}>{laporan.description}</Text>
          </View>

          {laporan.admin_note && (
            <View style={styles.adminNote}>
              <Text style={styles.adminNoteTitle}>Catatan Admin:</Text>
              <Text style={styles.adminNoteText}>{laporan.admin_note}</Text>
            </View>
          )}

          {isAdmin && (
            <View style={styles.statusControl}>
              <Text style={styles.sectionTitle}>Kelola Status</Text>
              <View style={styles.statusButtons}>
                {statusOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.statusButton,
                      laporan.status === option.value && { backgroundColor: option.color },
                    ]}
                    onPress={() => handleUpdateStatus(option.value)}
                    disabled={updatingStatus}
                  >
                    <Text
                      style={[
                        styles.statusButtonText,
                        laporan.status === option.value && { color: '#fff' },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.komentarSection}>
            <Text style={styles.sectionTitle}>Komentar ({komentar.length})</Text>

            <View style={styles.addComment}>
              <TextInput
                style={styles.commentInput}
                placeholder="Tulis komentar..."
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendButton, (!newComment.trim() || submitting) && styles.sendButtonDisabled]}
                onPress={handleAddComment}
                disabled={!newComment.trim() || submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="send" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            </View>

            {komentar.length === 0 ? (
              <Text style={styles.noComments}>Belum ada komentar</Text>
            ) : (
              komentar.map((item) => (
                <View key={item.id} style={styles.commentItem}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentUser}>{item.username || 'Anonymous'}</Text>
                    <Text style={styles.commentDate}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                    {(isAdmin || item.user_id === user?.id) && (
                      <TouchableOpacity onPress={() => handleDeleteComment(item.id)}>
                        <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                  <Text style={styles.commentText}>{item.content}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundGray,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    flex: 1,
    marginRight: 12,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  metaText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  adminNote: {
    backgroundColor: '#E8F4FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  adminNoteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  adminNoteText: {
    fontSize: 14,
    color: Colors.primary,
  },
  statusControl: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    backgroundColor: Colors.backgroundGray,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusButtonText: {
    fontSize: 13,
    color: Colors.text,
  },
  komentarSection: {
    marginTop: 8,
  },
  addComment: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 20,
    gap: 12,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 44,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  noComments: {
    textAlign: 'center',
    color: Colors.textSecondary,
    paddingVertical: 40,
  },
  commentItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  commentUser: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  commentDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
  },
  commentText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});