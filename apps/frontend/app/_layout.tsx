import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#0f172a" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "600" },
      }}
      initialRouteName="start"
    >
      <Stack.Screen name="start" options={{ title: "" }} />
      <Stack.Screen name="index" options={{ title: "To-Do List" }} />
      <Stack.Screen name="home" options={{ title: "To-Do List" }} />
      <Stack.Screen name="dashboard" options={{ title: "Dashboard" }} />
      <Stack.Screen name="add" options={{ title: "Add To-Do" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit To-Do" }} />
      <Stack.Screen name="login" options={{ title: "Sign In" }} />
      <Stack.Screen name="signup" options={{ title: "Sign Up" }} />
    </Stack>
  );
}
