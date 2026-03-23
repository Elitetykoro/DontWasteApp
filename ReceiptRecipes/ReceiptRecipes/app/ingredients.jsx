import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

export default function IngredientsScreen() {
  const [ingredients, setIngredients] = useState([]);
  const [inputVal, setInputVal] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadIngredients();
    }, [])
  );

  async function loadIngredients() {
    const stored = JSON.parse(await AsyncStorage.getItem('ingredients') || '[]');
    setIngredients(stored);
  }

  async function saveIngredients(updated) {
    setIngredients(updated);
    await AsyncStorage.setItem('ingredients', JSON.stringify(updated));
  }

  async function addIngredient() {
    const val = inputVal.trim().toLowerCase();
    if (!val) return;
    if (ingredients.includes(val)) {
      Alert.alert('Already added', `"${val}" is already in your list.`);
      return;
    }
    await saveIngredients([...ingredients, val]);
    setInputVal('');
  }

  async function removeIngredient(item) {
    await saveIngredients(ingredients.filter((i) => i !== item));
  }

  async function clearAll() {
    Alert.alert('Clear all?', 'This will remove all ingredients.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => saveIngredients([]) },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {ingredients.length > 0 && (
        <View style={styles.headerRow}>
          <Text style={styles.count}>{ingredients.length} ingredient{ingredients.length !== 1 ? 's' : ''}</Text>
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearAll}>Clear all</Text>
          </TouchableOpacity>
        </View>
      )}

      {ingredients.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>No ingredients yet</Text>
          <Text style={styles.emptyDesc}>Scan a receipt on the Scan tab, or add items manually below.</Text>
        </View>
      ) : (
        <FlatList
          data={ingredients}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={styles.dot} />
              <Text style={styles.itemText}>{item}</Text>
              <TouchableOpacity onPress={() => removeIngredient(item)} hitSlop={12}>
                <Text style={styles.deleteBtn}>×</Text>
              </TouchableOpacity>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
        />
      )}

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="Add ingredient..."
          placeholderTextColor="#aaa"
          value={inputVal}
          onChangeText={setInputVal}
          onSubmitEditing={addIngredient}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addIngredient}>
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: '#eee',
  },
  count: { fontSize: 13, color: '#888' },
  clearAll: { fontSize: 13, color: '#E24B4A' },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1D9E75', flexShrink: 0 },
  itemText: { flex: 1, fontSize: 15, color: '#222' },
  deleteBtn: { fontSize: 22, color: '#ccc', lineHeight: 22 },
  sep: { height: 0.5, backgroundColor: '#f0f0f0' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#333', marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 20 },
  addRow: {
    flexDirection: 'row', gap: 10, padding: 16,
    borderTopWidth: 0.5, borderTopColor: '#eee', backgroundColor: '#fff',
  },
  input: {
    flex: 1, borderWidth: 0.5, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#222',
    backgroundColor: '#fafafa',
  },
  addBtn: {
    backgroundColor: '#185FA5', borderRadius: 8,
    paddingHorizontal: 18, justifyContent: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
