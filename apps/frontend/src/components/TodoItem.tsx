import { Link } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import type { Todo } from "../types";
import { colors } from "../theme";

type Props = {
  item: Todo;
  onToggle: (item: Todo) => void;
  onDelete: (id: number) => void;
  busy?: boolean;
  style?: ViewStyle;
};

export function TodoItem({ item, onToggle, onDelete, busy, style }: Props) {
  return (
    <View style={[styles.card, item.completed && styles.completed, style]}>
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={[styles.statusPill, item.completed && styles.statusDone]}>
          <Text style={[styles.statusText, item.completed && styles.statusTextDone]}>
            {item.completed ? "Done" : "Pending"}
          </Text>
        </View>
      </View>
      <View style={styles.footerRow}>
        <Pressable
          style={[
            styles.actionBtn,
            { backgroundColor: item.completed ? colors.card : colors.success },
            busy && styles.disabled,
          ]}
          disabled={busy}
          onPress={() => onToggle(item)}
        >
          <Text style={styles.actionText}>
            {item.completed ? "Mark Pending" : "Mark Done"}
          </Text>
        </Pressable>
        <Link
          href={`/edit/${item.id}`}
          style={[styles.actionBtn, styles.secondaryBtn, busy && styles.disabled]}
        >
          <Text style={styles.actionText}>Edit</Text>
        </Link>
        <Pressable
          style={[styles.actionBtn, styles.dangerBtn, busy && styles.disabled]}
          disabled={busy}
          onPress={() => onDelete(item.id)}
        >
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  completed: {
    borderColor: colors.success,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDone: {
    borderColor: colors.success,
    backgroundColor: "#0d2c1c",
  },
  statusText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  statusTextDone: {
    color: colors.success,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtn: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: colors.border,
  },
  dangerBtn: {
    backgroundColor: "#b91c1c",
  },
  actionText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.5,
  },
});
