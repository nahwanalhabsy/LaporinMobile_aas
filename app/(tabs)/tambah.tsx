import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import laporanService from '../../services/laporanService';
import kategoriService from '../../services/kategoriService';
import { Colors } from '../../constants/colors';
import { Kategori } from '../../types';
import { Ionicons } from '@expo/vector-icons';

interface ToastState {
  visible: boolean;
  message: string;
  type: 'success' | 'error';
}

// ── Field Label ─────────────────────────────────────────────
function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text style={styles.fieldLabel}>
      {label}
      {required && <Text style={styles.required}> *</Text>}
    </Text>
  );
}

export default function TambahLaporanScreen() {
  const router = useRouter();
  const [loading,      setLoading]      = useState(false);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [formData,     setFormData]     = useState({
    title: '', description: '', category_id: '', lokasi: '',
  });
  const [image, setImage] = useState<any>(null);
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '', type: 'success' });

  // ── function tetap sama ─────────────────────────────────
  useEffect(() => {
    fetchKategori();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Butuh akses galeri untuk upload foto');
    }
  };

  const fetchKategori = async () => {
    try {
      const response = await kategoriService.getAll();
      setKategoriList(response.data?.data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !formData.category_id) {
      setToast({ visible: true, message: 'Mohon isi semua field wajib', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category_id', formData.category_id);
      submitData.append('lokasi', formData.lokasi);
      if (image) {
        const filename = image.uri.split('/').pop();
        const match    = /\.(\w+)$/.exec(filename || '');
        const type     = match ? `image/${match[1]}` : 'image/jpeg';
        submitData.append('image', { uri: image.uri, type, name: filename } as any);
      }
      await laporanService.create(submitData);
      setToast({ visible: true, message: 'Laporan berhasil dibuat!', type: 'success' });
      setTimeout(() => router.back(), 1500);
    } catch (error) {
      console.error('Error:', error);
      setToast({ visible: true, message: 'Gagal membuat laporan', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => setToast(p => ({ ...p, visible: false })), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);
  // ────────────────────────────────────────────────────────

  const isFormValid = formData.title && formData.description && formData.category_id;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>Buat Laporan</Text>
          <Text style={styles.subtitle}>Isi detail laporan dengan lengkap</Text>
        </View>

        {/* ── Form ── */}
        <View style={styles.formCard}>

          {/* Judul */}
          <View style={styles.fieldWrap}>
            <FieldLabel label="Judul Laporan" required />
            <TextInput
              style={styles.input}
              placeholder="Contoh: Jalan rusak depan SDN..."
              placeholderTextColor="#AEAEB2"
              value={formData.title}
              onChangeText={(t) => setFormData({ ...formData, title: t })}
              returnKeyType="next"
            />
          </View>

          <View style={styles.separator} />

          {/* Kategori */}
          <View style={styles.fieldWrap}>
            <FieldLabel label="Kategori" required />
            <View style={styles.chipRow}>
              {kategoriList.map((k) => {
                const active = formData.category_id === k.id.toString();
                return (
                  <TouchableOpacity
                    key={k.id}
                    onPress={() => setFormData({ ...formData, category_id: k.id.toString() })}
                    activeOpacity={0.75}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {k.nama_kategori}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.separator} />

          {/* Deskripsi */}
          <View style={styles.fieldWrap}>
            <FieldLabel label="Deskripsi" required />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Jelaskan masalah secara detail..."
              placeholderTextColor="#AEAEB2"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(t) => setFormData({ ...formData, description: t })}
            />
          </View>

          <View style={styles.separator} />

          {/* Lokasi */}
          <View style={styles.fieldWrap}>
            <FieldLabel label="Lokasi" />
            <View style={styles.inputWithIcon}>
              <Ionicons name="location-outline" size={16} color="#8E8E93" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Contoh: Jl. Sudirman No. 5..."
                placeholderTextColor="#AEAEB2"
                value={formData.lokasi}
                onChangeText={(t) => setFormData({ ...formData, lokasi: t })}
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.separator} />

          {/* Upload Foto */}
          <View style={styles.fieldWrap}>
            <FieldLabel label="Foto Laporan" />
            <TouchableOpacity
              style={styles.uploadArea}
              onPress={pickImage}
              activeOpacity={0.8}
            >
              {image ? (
                <>
                  <Image source={{ uri: image.uri }} style={styles.previewImage} />
                  {/* Overlay ganti foto */}
                  <View style={styles.changeOverlay}>
                    <Ionicons name="camera-outline" size={20} color="#fff" />
                    <Text style={styles.changeText}>Ganti foto</Text>
                  </View>
                </>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <View style={styles.uploadIconWrap}>
                    <Ionicons name="cloud-upload-outline" size={28} color="#8E8E93" />
                  </View>
                  <Text style={styles.uploadTitle}>Upload Foto</Text>
                  <Text style={styles.uploadSub}>PNG, JPG maks. 5MB</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

        </View>

        {/* ── Warning kalau ada field kosong ── */}
        {!isFormValid && (
          <View style={styles.warningRow}>
            <Ionicons name="information-circle-outline" size={14} color="#8E8E93" />
            <Text style={styles.warningText}>
              Judul, kategori, dan deskripsi wajib diisi
            </Text>
          </View>
        )}

        {/* ── Submit ── */}
        <TouchableOpacity
          style={[styles.submitBtn, (!isFormValid || loading) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!isFormValid || loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <>
                <Ionicons name="send-outline" size={18} color="#fff" />
                <Text style={styles.submitText}>Kirim Laporan</Text>
              </>
          }
        </TouchableOpacity>

      </ScrollView>

      {/* ── Toast ── */}
      {toast.visible && (
        <View style={[styles.toast, toast.type === 'error' ? styles.toastError : styles.toastSuccess]}>
          <Ionicons
            name={toast.type === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline'}
            size={18}
            color="#fff"
          />
          <Text style={styles.toastText}>{toast.message}</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollContent: {
    paddingBottom: 48,
  },

  // ── Header ──
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    marginBottom: 12,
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
  },

  // ── Form card ──
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  fieldWrap: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
    marginLeft: 16,
  },

  // ── Field Label ──
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6C6C70',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  required: {
    color: '#FF3B30',
  },

  // ── Input ──
  input: {
    fontSize: 16,
    color: '#1C1C1E',
    letterSpacing: -0.3,
    paddingVertical: 4,
  },
  textArea: {
    height: 110,
    lineHeight: 22,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputIcon: {
    marginTop: 2,
  },

  // ── Chips ──
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  chipActive: {
    backgroundColor: '#1C1C1E',
    borderColor: '#1C1C1E',
  },
  chipText: {
    fontSize: 14,
    color: '#3C3C43',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },

  // ── Upload ──
  uploadArea: {
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
    backgroundColor: '#F9F9F9',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.3,
  },
  uploadSub: {
    fontSize: 13,
    color: '#8E8E93',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  changeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  changeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },

  // ── Warning ──
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginHorizontal: 16,
    marginTop: 10,
  },
  warningText: {
    fontSize: 12,
    color: '#8E8E93',
  },

  // ── Submit ──
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 14,
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.3,
  },

  // ── Toast ──
  toast: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  toastSuccess: {
    backgroundColor: '#34C759',
  },
  toastError: {
    backgroundColor: '#FF3B30',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});