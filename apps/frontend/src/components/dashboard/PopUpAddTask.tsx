import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  visible: boolean;
  value: string;
  dueDate?: string;
  dueTime?: string;
  category?: string;
  onChange: (text: string) => void;
  onChangeDueDate?: (text: string) => void;
  onChangeDueTime?: (text: string) => void;
  onChangeCategory?: (text: string) => void;
  onCancel: () => void;
  onSave: () => void;
  titleText?: string;
  primaryLabel?: string;
  categories?: string[];
};

export function PopUpAddTask({
  visible,
  value,
  dueDate,
  dueTime,
  category,
  onChange,
  onChangeDueDate,
  onChangeDueTime,
  onChangeCategory,
  onCancel,
  onSave,
  titleText = "Add Task",
  primaryLabel = "Set task",
  categories = ["general", "work", "sport", "me time", "personal", "urgent"],
}: Props) {
  const dateOptions = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const y = d.getFullYear();
        const m = `${d.getMonth() + 1}`.padStart(2, "0");
        const day = `${d.getDate()}`.padStart(2, "0");
        const label = d.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        });
        return { value: `${y}-${m}-${day}`, label };
      }),
    []
  );

  const timeOptions = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const h = Math.floor(i / 2)
          .toString()
          .padStart(2, "0");
        const m = i % 2 === 0 ? "00" : "30";
        return `${h}:${m}`;
      }),
    []
  );

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{titleText}</Text>
          <Text style={styles.subtitle}>Name your task so the team can track it easily.</Text>
          <TextInput
            placeholder="e.g. Ship JAM take-home"
            placeholderTextColor="#94a3b8"
            value={value}
            onChangeText={onChange}
            style={styles.input}
          />
          {onChangeDueDate && onChangeDueTime ? (
            <View style={styles.row}>
              <View style={[styles.columnGrow]}>
                <Text style={styles.label}>Due date</Text>
                <Pressable
                  style={[styles.input, styles.selectInput]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={dueDate ? styles.inputText : styles.placeholder}>
                    {dueDate || "Pick a date"}
                  </Text>
                </Pressable>
              </View>
              <View style={[styles.columnGrow]}>
                <Text style={styles.label}>Time</Text>
                <Pressable
                  style={[styles.input, styles.selectInput]}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={dueTime ? styles.inputText : styles.placeholder}>
                    {dueTime || "Pick time"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          {onChangeCategory ? (
            <View>
              <Text style={styles.label}>Category</Text>
              <View style={styles.chipRow}>
                {categories.map((c) => (
                  <Pressable
                    key={c}
                    style={[styles.chip, category === c && styles.chipActive]}
                    onPress={() => onChangeCategory(c)}
                  >
                    <Text style={[styles.chipText, category === c && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={onCancel}>
              <Text style={styles.btnGhostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onSave}>
              <Text style={styles.btnPrimaryText}>{primaryLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {showDatePicker && onChangeDueDate ? (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Select date</Text>
              <ScrollView style={styles.pickerList}>
                {dateOptions.map((d) => (
                  <Pressable
                    key={d.value}
                    style={[
                      styles.pickerItem,
                      dueDate === d.value && styles.pickerItemActive,
                    ]}
                    onPress={() => {
                      onChangeDueDate(d.value);
                      setShowDatePicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        dueDate === d.value && styles.pickerItemTextActive,
                      ]}
                    >
                      {d.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setShowDatePicker(false)}>
                <Text style={styles.btnGhostText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}

      {showTimePicker && onChangeDueTime ? (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Select time</Text>
              <ScrollView style={styles.pickerList}>
                {timeOptions.map((t) => (
                  <Pressable
                    key={t}
                    style={[
                      styles.pickerItem,
                      dueTime === t && styles.pickerItemActive,
                    ]}
                    onPress={() => {
                      onChangeDueTime(t);
                      setShowTimePicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        dueTime === t && styles.pickerItemTextActive,
                      ]}
                    >
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setShowTimePicker(false)}>
                <Text style={styles.btnGhostText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  card: {
    width: "88%",
    maxWidth: 320,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    gap: 10,
    shadowColor: "#0f172a",
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  columnGrow: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#f8fafc",
    color: "#0f172a",
    fontSize: 15,
  },
  placeholder: {
    color: "#94a3b8",
  },
  inputText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  selectInput: {
    justifyContent: "center",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
  },
  chipActive: {
    backgroundColor: "#e0f2fe",
    borderColor: "#38bdf8",
  },
  chipText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  chipTextActive: {
    color: "#0c4a6e",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
    marginTop: 4,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnGhost: {
    backgroundColor: "#f8fafc",
    borderColor: "#e5e7eb",
  },
  btnGhostText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  btnPrimary: {
    backgroundColor: "#38bdf8",
    borderColor: "#38bdf8",
  },
  btnPrimaryText: {
    color: "#0f172a",
    fontWeight: "800",
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  pickerCard: {
    width: "90%",
    maxWidth: 360,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pickerTitle: {
    fontWeight: "800",
    color: "#0f172a",
    fontSize: 16,
  },
  pickerList: {
    maxHeight: 320,
  },
  pickerItem: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  pickerItemActive: {
    backgroundColor: "#e0f2fe",
  },
  pickerItemText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  pickerItemTextActive: {
    color: "#0ea5e9",
  },
});
