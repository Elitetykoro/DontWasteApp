import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { generateRecipes } from '../constants/api';

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [ingredientCount, setIngredientCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadSavedRecipes();
    }, [])
  );

  async function loadSavedRecipes() {
    const stored = JSON.parse(await AsyncStorage.getItem('recipes') || '[]');
    const ings = JSON.parse(await AsyncStorage.getItem('ingredients') || '[]');
    setRecipes(stored);
    setIngredientCount(ings.length);
  }

  async function handleGenerate() {
    const ingredients = JSON.parse(await AsyncStorage.getItem('ingredients') || '[]');
    if (ingredients.length === 0) {
      Alert.alert('No ingredients', 'Add some ingredients first on the Ingredients tab.');
      return;
    }
    setLoading(true);
    try {
      const result = await generateRecipes(ingredients);
      setRecipes(result);
      setExpanded({});
      await AsyncStorage.setItem('recipes', JSON.stringify(result));
    } catch (e) {
      Alert.alert('Error', 'Could not generate recipes. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function toggleExpand(index) {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  function RecipeCard({ item, index }) {
    const isOpen = expanded[index];
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Quick & easy</Text>
          </View>
        </View>
        <Text style={styles.cardMeta}>{item.time}</Text>
        <Text style={styles.cardDesc}>{item.desc}</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
          {item.ingredients.map((ing) => (
            <View key={ing} style={styles.pill}>
              <Text style={styles.pillText}>{ing}</Text>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity onPress={() => toggleExpand(index)} style={styles.expandBtn}>
          <Text style={styles.expandBtnText}>{isOpen ? 'Hide steps' : 'Show steps'}</Text>
          <Text style={styles.expandArrow}>{isOpen ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {isOpen && (
          <View style={styles.steps}>
            {item.steps.map((step, i) => (
              <View key={i} style={styles.step}>
                <Text style={styles.stepNum}>{i + 1}.</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.genBtn, loading && styles.genBtnDisabled]}
        onPress={handleGenerate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.genBtnText}>
            {recipes.length > 0 ? 'Regenerate recipes' : 'Generate quick recipes'}
            {!loading && '  →'}
          </Text>
        )}
      </TouchableOpacity>

      {ingredientCount > 0 && (
        <Text style={styles.ingNote}>Using {ingredientCount} ingredient{ingredientCount !== 1 ? 's' : ''}</Text>
      )}

      {recipes.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🍳</Text>
          <Text style={styles.emptyTitle}>No recipes yet</Text>
          <Text style={styles.emptyDesc}>
            Add ingredients and tap the button above to get quick recipe ideas.
          </Text>
        </View>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => <RecipeCard item={item} index={index} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  genBtn: {
    margin: 16, backgroundColor: '#185FA5', borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  genBtnDisabled: { opacity: 0.5 },
  genBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  ingNote: { fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: -8, marginBottom: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 30 },
  card: {
    borderWidth: 0.5, borderColor: '#e0e0e0', borderRadius: 12,
    padding: 16, marginBottom: 14, backgroundColor: '#fff',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: '#222', marginRight: 10 },
  badge: { backgroundColor: '#E1F5EE', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 11, color: '#085041', fontWeight: '500' },
  cardMeta: { fontSize: 12, color: '#aaa', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: '#666', lineHeight: 19, marginBottom: 10 },
  pillRow: { flexDirection: 'row', marginBottom: 12 },
  pill: {
    borderWidth: 0.5, borderColor: '#ddd', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4, marginRight: 6,
    backgroundColor: '#fafafa',
  },
  pillText: { fontSize: 11, color: '#555' },
  expandBtn: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: 10,
    borderTopWidth: 0.5, borderTopColor: '#f0f0f0',
  },
  expandBtnText: { fontSize: 13, color: '#185FA5', fontWeight: '500' },
  expandArrow: { fontSize: 10, color: '#185FA5' },
  steps: { marginTop: 12 },
  step: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  stepNum: { fontSize: 13, fontWeight: '600', color: '#333', minWidth: 18 },
  stepText: { flex: 1, fontSize: 13, color: '#555', lineHeight: 19 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#333', marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 20 },
});
