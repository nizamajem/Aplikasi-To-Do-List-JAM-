import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Props = {
  visible: boolean;
  title: string;
  context: "day" | "week" | "month";
  dayOrDate: string;
  startDate?: string;
  endDate?: string;
  startTime: string;
  endTime: string;
  modeLabel?: string;
  color: string;
  onChangeTitle: (text: string) => void;
  onChangeDayOrDate: (text: string) => void;
  onChangeStartDate?: (text: string) => void;
  onChangeEndDate?: (text: string) => void;
  onChangeStart: (text: string) => void;
  onChangeEnd: (text: string) => void;
  onChangeColor: (c: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export function AddEventModal({
  visible,
  title,
  context,
  dayOrDate,
  startDate,
  endDate,
  startTime,
  endTime,
  modeLabel,
  color,
  onChangeTitle,
  onChangeDayOrDate,
  onChangeStartDate,
  onChangeEndDate,
  onChangeStart,
  onChangeEnd,
  onChangeColor,
  onCancel,
  onSave,
}: Props) {
  const dayPlaceholder =
    context === "week" ? "Day (e.g. Tue)" : context === "month" ? "Date (e.g. 14)" : "";
  const timeOptions = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, "0")}:00`);
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const palette = ["#d9f2f7", "#fef3c7", "#ffe4e6", "#c7d2fe", "#dcfce7", "#e2e8f0"];
  const dateOptions = Array.from({ length: 60 }, (_, i) => {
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
  });
  const [showStartPicker, setShowStartPicker] = React.useState(false);
  const [showEndPicker, setShowEndPicker] = React.useState(false);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Add Event</Text>
          <Text style={styles.subtitle}>
            {modeLabel ? `You are adding to ${modeLabel}. ` : ""}
            Set the event name and time to keep the schedule clear.
          </Text>

          <TextInput
            placeholder="Event title"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={onChangeTitle}
            style={styles.input}
          />
          {context === "week" && (
            <View style={styles.row}>
              <Text style={styles.label}>Day</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {weekDays.map((d) => (
                  <Pressable
                    key={d}
                    style={[styles.chip, dayOrDate === d && styles.chipActive]}
                    onPress={() => onChangeDayOrDate(d)}
                  >
                    <Text style={[styles.chipText, dayOrDate === d && styles.chipTextActive]}>
                      {d}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
          {context === "month" && (
            <View style={styles.row}>
              <View style={[styles.columnGrow]}>
                <Text style={styles.label}>Start date</Text>
                <Pressable
                  style={[styles.input, styles.selectInput]}
                  onPress={() => setShowStartPicker(true)}
                >
                  <Text style={startDate ? styles.inputText : styles.placeholder}>
                    {startDate || "Pick date"}
                  </Text>
                </Pressable>
              </View>
              <View style={[styles.columnGrow]}>
                <Text style={styles.label}>End date</Text>
                <Pressable
                  style={[styles.input, styles.selectInput]}
                  onPress={() => setShowEndPicker(true)}
                >
                  <Text style={endDate ? styles.inputText : styles.placeholder}>
                    {endDate || "Pick date"}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.row}>
            <View style={[styles.timePicker, styles.half]}>
              <Text style={styles.label}>Start</Text>
              <ScrollView style={styles.timeList}>
                {timeOptions.map((t) => (
                  <Pressable
                    key={`start-${t}`}
                    style={[styles.timeItem, startTime === t && styles.timeItemActive]}
                    onPress={() => onChangeStart(t)}
                  >
                    <Text style={[styles.timeText, startTime === t && styles.timeTextActive]}>
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            <View style={[styles.timePicker, styles.half]}>
              <Text style={styles.label}>End</Text>
              <ScrollView style={styles.timeList}>
                {timeOptions.map((t) => (
                  <Pressable
                    key={`end-${t}`}
                    style={[styles.timeItem, endTime === t && styles.timeItemActive]}
                    onPress={() => onChangeEnd(t)}
                  >
                    <Text style={[styles.timeText, endTime === t && styles.timeTextActive]}>
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={onCancel}>
              <Text style={styles.btnGhostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onSave}>
              <Text style={styles.btnPrimaryText}>Save event</Text>
            </Pressable>
          </View>
          <Text style={[styles.label, { marginTop: 2 }]}>Color</Text>
          <View style={styles.paletteRow}>
            {palette.map((c) => (
              <Pressable
                key={c}
                style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchActive]}
                onPress={() => onChangeColor(c)}
              />
            ))}
          </View>
        </View>
      </View>

      {showStartPicker && onChangeStartDate ? (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Select start date</Text>
              <ScrollView style={styles.pickerList}>
                {dateOptions.map((d) => (
                  <Pressable
                    key={d.value}
                    style={[
                      styles.pickerItem,
                      startDate === d.value && styles.pickerItemActive,
                    ]}
                    onPress={() => {
                      onChangeStartDate(d.value);
                      setShowStartPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        startDate === d.value && styles.pickerItemTextActive,
                      ]}
                    >
                      {d.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setShowStartPicker(false)}>
                <Text style={styles.btnGhostText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}

      {showEndPicker && onChangeEndDate ? (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Select end date</Text>
              <ScrollView style={styles.pickerList}>
                {dateOptions.map((d) => (
                  <Pressable
                    key={d.value}
                    style={[
                      styles.pickerItem,
                      endDate === d.value && styles.pickerItemActive,
                    ]}
                    onPress={() => {
                      onChangeEndDate(d.value);
                      setShowEndPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        endDate === d.value && styles.pickerItemTextActive,
                      ]}
                    >
                      {d.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setShowEndPicker(false)}>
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
    maxWidth: 340,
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
  label: {
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
    fontSize: 13,
  },
  columnGrow: {
    flex: 1,
    gap: 6,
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
  half: {
    flex: 1,
  },
  timePicker: {
    gap: 6,
  },
  timeList: {
    maxHeight: 160,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    backgroundColor: "#f8fafc",
  },
  timeItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  timeItemActive: {
    backgroundColor: "#e0f2fe",
  },
  timeText: {
    color: "#0f172a",
    fontWeight: "600",
  },
  timeTextActive: {
    color: "#0ea5e9",
  },
  chipRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
  },
  chipActive: {
    backgroundColor: "#0ea5e9",
    borderColor: "#0ea5e9",
  },
  chipText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  chipTextActive: {
    color: "#fff",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
    marginTop: 4,
  },
  paletteRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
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
  selectInput: {
    justifyContent: "center",
  },
  placeholder: {
    color: "#94a3b8",
  },
  inputText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  swatchActive: {
    borderColor: "#0f172a",
    borderWidth: 2,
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
});
