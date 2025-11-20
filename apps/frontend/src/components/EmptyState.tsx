import { StyleSheet, Text, View } from "react-native";

type Props = {
  title?: string;
  subtitle?: string;
};

export function EmptyState({
  title = "No tasks yet",
  subtitle = "Add your first to-do to get started.",
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: "#1f2937",
    backgroundColor: "#0f172a",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  title: {
    color: "#e5e7eb",
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 14,
    textAlign: "center",
  },
});
