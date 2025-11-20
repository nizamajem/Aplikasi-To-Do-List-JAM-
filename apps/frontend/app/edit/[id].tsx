import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { api } from "../../src/lib/api";
import { colors } from "../../src/theme";
import type { Todo } from "../../src/types";

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const todoId = Number(id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await api.getTodo(todoId);
        if (!mounted || !res.data) return;
        setTitle(res.data.title);
        setCompleted(res.data.completed);
      } catch (error: any) {
        Alert.alert("Unable to load", error?.message ?? "Not found", [
          { text: "Back", onPress: () => router.replace("/") },
        ]);
      } finally {
        mounted && setLoading(false);
      }
    };
    if (!todoId) {
      Alert.alert("Invalid ID", "Returning to list.", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
      return;
    }
    load();
    return () => {
      mounted = false;
    };
  }, [router, todoId]);

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert("Title required", "Please enter a task title.");
      return;
    }
    try {
      setSubmitting(true);
      await api.updateTodo(todoId, { title: title.trim(), completed });
      router.replace("/dashboard");
    } catch (error: any) {
      Alert.alert("Failed to update", error?.message ?? "Unknown error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert("Delete To-Do", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              try {
                setSubmitting(true);
                await api.deleteTodo(todoId);
                router.replace("/dashboard");
              } catch (error: any) {
                Alert.alert("Failed to delete", error?.message ?? "Unknown error");
              } finally {
                setSubmitting(false);
              }
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: "Edit To-Do" }} />
      <View style={styles.formCard}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Update your task"
          placeholderTextColor="#6b7280"
          value={title}
          onChangeText={setTitle}
          editable={!submitting && !loading}
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Completed</Text>
          <Switch
            value={completed}
            onValueChange={setCompleted}
            disabled={submitting || loading}
            trackColor={{ false: "#1f2937", true: colors.success }}
            thumbColor="#fff"
          />
        </View>

        <Pressable
          style={[styles.primaryBtn, submitting && styles.disabled]}
          onPress={handleUpdate}
          disabled={submitting || loading}
        >
          <Text style={styles.btnText}>{submitting ? "Saving..." : "Save Changes"}</Text>
        </Pressable>

        <Pressable
          style={[styles.secondaryBtn, submitting && styles.disabled]}
          onPress={() => router.back()}
          disabled={submitting}
        >
          <Text style={styles.btnText}>Cancel</Text>
        </Pressable>

        <Pressable
          style={[styles.dangerBtn, submitting && styles.disabled]}
          onPress={handleDelete}
          disabled={submitting || loading}
        >
          <Text style={styles.btnText}>Delete Task</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 18,
    justifyContent: "center",
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 14,
  },
  input: {
    backgroundColor: "#0b1020",
    color: colors.text,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryBtn: {
    backgroundColor: "#1f2937",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  dangerBtn: {
    backgroundColor: "#b91c1c",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
  },
  disabled: {
    opacity: 0.6,
  },
});
