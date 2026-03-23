import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  Alert, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { scanReceiptImage } from '../constants/api';

const DEMO_INGREDIENTS = [
  'chicken breast', 'pasta', 'cherry tomatoes', 'garlic',
  'olive oil', 'spinach', 'eggs', 'cheddar cheese',
  'onion', 'bell pepper', 'lemon', 'bread',
];

export default function ScanScreen() {
  const [image, setImage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const router = useRouter();

  async function pickFromLibrary() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: false,
    });
    if (!result.canceled) setImage(result.assets[0]);
  }

  async function pickFromCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: false,
    });
    if (!result.canceled) setImage(result.assets[0]);
  }

  async function handleScan() {
    if (!image) return;
    setScanning(true);
    setStatusMsg('Reading receipt...');
    try {
      const base64 = await FileSystem.readAsStringAsync(image.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const mimeType = image.mimeType || 'image/jpeg';
      const found = await scanReceiptImage(base64, mimeType);

      const existing = JSON.parse(await AsyncStorage.getItem('ingredients') || '[]');
      const merged = [...new Set([...existing, ...found])];
      await AsyncStorage.setItem('ingredients', JSON.stringify(merged));

      setStatusMsg(`Found ${found.length} items!`);
      setTimeout(() => router.push('/ingredients'), 700);
    } catch (e) {
      setStatusMsg('');
      Alert.alert('Scan failed', 'Could not read the receipt. Please try again or use the demo.');
    } finally {
      setScanning(false);
    }
  }

  async function loadDemo() {
    const existing = JSON.parse(await AsyncStorage.getItem('ingredients') || '[]');
    const merged = [...new Set([...existing, ...DEMO_INGREDIENTS])];
    await AsyncStorage.setItem('ingredients', JSON.stringify(merged));
    setStatusMsg(`${DEMO_INGREDIENTS.length} demo ingredients loaded!`);
    setTimeout(() => router.push('/ingredients'), 600);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>
        Upload or photograph a grocery receipt to extract ingredients
      </Text>

      {image ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="cover" />
          <TouchableOpacity style={styles.clearBtn} onPress={() => { setImage(null); setStatusMsg(''); }}>
            <Text style={styles.clearBtnText}>Remove</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.uploadRow}>
          <TouchableOpacity style={styles.uploadCard} onPress={pickFromCamera}>
            <Text style={styles.uploadIcon}>📷</Text>
            <Text style={styles.uploadLabel}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.uploadCard} onPress={pickFromLibrary}>
            <Text style={styles.uploadIcon}>🖼️</Text>
            <Text style={styles.uploadLabel}>Photo library</Text>
          </TouchableOpacity>
        </View>
      )}

      {statusMsg ? <Text style={styles.status}>{statusMsg}</Text> : null}

      <TouchableOpacity
        style={[styles.primaryBtn, (!image || scanning) && styles.btnDisabled]}
        onPress={handleScan}
        disabled={!image || scanning}
      >
        {scanning
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.primaryBtnText}>Scan receipt</Text>
        }
      </TouchableOpacity>

      <View style={styles.divider} />

      <Text style={styles.demoLabel}>No receipt? Try the demo:</Text>
      <TouchableOpacity style={styles.secondaryBtn} onPress={loadDemo}>
        <Text style={styles.secondaryBtnText}>Load demo ingredients</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 24, lineHeight: 20 },
  uploadRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  uploadCard: {
    flex: 1, borderWidth: 1, borderColor: '#e0e0e0', borderStyle: 'dashed',
    borderRadius: 12, padding: 28, alignItems: 'center', backgroundColor: '#fafafa',
  },
  uploadIcon: { fontSize: 28, marginBottom: 8 },
  uploadLabel: { fontSize: 13, color: '#555', fontWeight: '500' },
  previewContainer: { marginBottom: 16, borderRadius: 12, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e0e0e0' },
  preview: { width: '100%', height: 200 },
  clearBtn: { padding: 10, alignItems: 'center', backgroundColor: '#f5f5f5' },
  clearBtnText: { fontSize: 13, color: '#888' },
  status: { fontSize: 13, color: '#1D9E75', textAlign: 'center', marginBottom: 12 },
  primaryBtn: {
    backgroundColor: '#185FA5', borderRadius: 10,
    padding: 14, alignItems: 'center', marginBottom: 12,
  },
  btnDisabled: { opacity: 0.45 },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  divider: { height: 0.5, backgroundColor: '#e0e0e0', marginVertical: 20 },
  demoLabel: { fontSize: 13, color: '#999', marginBottom: 10 },
  secondaryBtn: {
    borderWidth: 0.5, borderColor: '#ccc', borderRadius: 10,
    padding: 13, alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 14, color: '#444' },
});
