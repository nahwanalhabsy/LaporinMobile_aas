import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/authContexts';
import { storage } from '../../utils/storage';
import { Colors } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import api from '../../services/api';
import { User } from '../../types';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      // Sesuai dengan path di middleware: uploads/profile/images
      setProfileImage(`http://172.26.147.143:5000/uploads/profile/images/${user.profile}`);
    } else {
      setProfileImage(null);
    }
  }, [user]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Butuh akses galeri untuk upload foto');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      uploadImage(result.assets[0]);
    }
  };

  const uploadImage = async (image: any) => {
    setUploading(true);
    try {
      const formData = new FormData();
      const filename = image.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename || '');
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      // Fieldname harus 'profile' sesuai dengan middleware
      formData.append('profile', {
        uri: image.uri,
        type,
        name: filename,
      } as any);

      const token = await storage.getToken();
      
      // Endpoint untuk update profile image
      const response = await api.put('/users/profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.ok && response.data.filename) {
        // Update user data di storage dengan filename baru - PERBAIKAN TYPE
        const updatedUser: User = {
          id: user?.id || 0,
          username: user?.username || '',
          email: user?.email || '',
          role: user?.role || 'warga',
          profile: response.data.filename,
        };
        
        await storage.setUser(updatedUser);
        setProfileImage(`http://172.26.147.143:5000/uploads/profile/images/${response.data.filename}`);
        
        // Refresh data dengan reload (opsional)
        Alert.alert('Berhasil', 'Foto profil berhasil diupdate');
        
        // Trigger refresh untuk menampilkan gambar baru
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 500);
      } else {
        Alert.alert('Error', response.data?.message || 'Gagal upload foto profil');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Gagal upload foto profil');
    } finally {
      setUploading(false);
    }
  };

  const getRoleLabel = () => {
    if (user?.role === 'superAdmin') return 'Super Admin';
    if (user?.role === 'admin') return 'Admin';
    return 'Warga';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {profileImage && !refreshing ? (
            <Image source={{ uri: profileImage }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase() || 'U'}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.editAvatar} onPress={pickImage} disabled={uploading}>
            <Ionicons name="camera-outline" size={16} color={Colors.primary} />
          </TouchableOpacity>
          {uploading && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="small" color="#fff" />
            </View>
          )}
        </View>
        <Text style={styles.name}>{user?.username || 'User'}</Text>
        <Text style={styles.email}>{user?.email || '-'}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{getRoleLabel()}</Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        <TouchableOpacity style={styles.menuItem} onPress={pickImage}>
          <Ionicons name="camera-outline" size={22} color={Colors.primary} />
          <Text style={styles.menuText}>Ganti Foto Profil</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} style={styles.menuArrow} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="person-outline" size={22} color={Colors.primary} />
          <Text style={styles.menuText}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} style={styles.menuArrow} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="settings-outline" size={22} color={Colors.primary} />
          <Text style={styles.menuText}>Pengaturan</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} style={styles.menuArrow} />
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
          <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.groupedBackground,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 30,
    backgroundColor: Colors.background,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.backgroundGray,
    resizeMode: 'cover',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '600',
    color: '#fff',
  },
  editAvatar: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#fff',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 50,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.primary,
  },
  menuSection: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    marginLeft: 12,
  },
  menuArrow: {
    marginLeft: 'auto',
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.separator,
    marginLeft: 52,
  },
  logoutItem: {
    borderTopWidth: 0.5,
    borderTopColor: Colors.separator,
  },
  logoutText: {
    color: Colors.danger,
  },
});