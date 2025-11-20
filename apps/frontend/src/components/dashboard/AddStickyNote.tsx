import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  visible: boolean;
  title: string;
  body: string;
  color: string;
  onChangeTitle: (t: string) => void;
  onChangeBody: (t: string) => void;
  onChangeColor: (c: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export function AddStickyNoteModal({
  visible,
  title,
  body,
  color,
  onChangeTitle,
  onChangeBody,
  onChangeColor,
  onCancel,
  onSave,
}: Props) {
  const palette = ["#fef9c3", "#d9f2f7", "#ffe4e6", "#ffedd5", "#dcfce7", "#e2e8f0"];

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Add Sticky Note</Text>
          <Text style={styles.subtitle}>
            Capture a quick note for the wall. Keep it concise so it fits cleanly on the board.
          </Text>
          <TextInput
            placeholder="Title e.g. Social Media"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={onChangeTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Details (optional)"
            placeholderTextColor="#94a3b8"
            value={body}
            onChangeText={onChangeBody}
            multiline
            numberOfLines={3}
            style={[styles.input, styles.multiline]}
          />
          <Text style={styles.label}>Color</Text>
          <View style={styles.paletteRow}>
            {palette.map((c) => (
              <Pressable
                key={c}
                style={[
                  styles.swatch,
                  { backgroundColor: c },
                  color === c && styles.swatchActive,
                ]}
                onPress={() => onChangeColor(c)}
              />
            ))}
          </View>
          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={onCancel}>
              <Text style={styles.btnGhostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onSave}>
              <Text style={styles.btnPrimaryText}>Save note</Text>
            </Pressable>
          </View>
        </View>
      </View>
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
  multiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  label: {
    fontWeight: "700",
    color: "#0f172a",
  },
  paletteRow: {
    flexDirection: "row",
    gap: 10,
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
});
