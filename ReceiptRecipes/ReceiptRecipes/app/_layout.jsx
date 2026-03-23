import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

function TabIcon({ label, focused }) {
  return (
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      {label}
    </Text>
  );
}

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '600', fontSize: 18 },
        tabBarActiveTintColor: '#185FA5',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: { borderTopColor: '#e5e5e5', borderTopWidth: 0.5 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Scan',
          headerTitle: 'Receipt Recipes',
          tabBarLabel: 'Scan',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="📷" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="ingredients"
        options={{
          title: 'Ingredients',
          tabBarLabel: 'Ingredients',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="🛒" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Recipes',
          tabBarLabel: 'Recipes',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="🍳" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { fontSize: 20 },
  tabIconFocused: { transform: [{ scale: 1.15 }] },
});
