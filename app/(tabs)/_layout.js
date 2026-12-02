import { Tabs } from 'expo-router';

const COLORS = {
  accent: '#a32020',
  muted: '#667085',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Meus casos', tabBarLabel: 'Meus casos' }}
      />
      <Tabs.Screen
        name="fbi"
        options={{ title: 'Lista do FBI', tabBarLabel: 'Lista do FBI' }}
      />
    </Tabs>
  );
}
