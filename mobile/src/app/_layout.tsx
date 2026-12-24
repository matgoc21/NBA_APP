import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack 
      screenOptions={{
        headerStyle: {backgroundColor: '#0f172a'},
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700'},
        contentStyle: {backgroundColor: '#f1f5f9'},
      }}
    >
      <Stack.Screen
        name='index'
        options={{ title: 'NBA • Games this week'}}
      />
      <Stack.Screen
        name="game/[id]"
        options={{title: 'Game Details'}}
        />
    </Stack>
  );
}
