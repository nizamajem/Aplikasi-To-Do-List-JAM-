import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

type Note = {
  id: string | number;
  title: string;
  body?: string;
  color: string;
};

type Props = {
  notes: Note[];
  onAdd?: () => void;
  onDelete?: (id: number) => void;
  onEdit?: (note: Note) => void;
};

export function StickyWall({ notes, onAdd, onDelete, onEdit }: Props) {
  const data = [...notes, { id: "add", title: "+", color: "#e5e7eb" } as Note];

  const renderItem = ({ item }: { item: Note }) => {
    if (item.id === "add") {
      return (
        <Pressable style={[styles.card, styles.addCard]} onPress={onAdd}>
          <Text style={styles.addPlus}>+</Text>
        </Pressable>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: item.color }]}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.body ? <Text style={styles.cardBody}>{item.body}</Text> : null}
        {typeof item.id === "number" ? (
          <View style={styles.actionRow}>
            {onEdit ? (
              <Pressable style={[styles.pillBtn]} onPress={() => onEdit(item)}>
                <Text style={styles.pillText}>Edit</Text>
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable
                style={[styles.pillBtn, styles.deleteBtn]}
                onPress={() => onDelete(item.id as number)}
              >
                <Text style={[styles.pillText, styles.deleteText]}>Delete</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.wrap}
      scrollEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
    paddingVertical: 4,
  },
  column: {
    gap: 12,
  },
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontWeight: "800",
    color: "#0f172a",
    fontSize: 15,
    marginBottom: 6,
  },
  cardBody: {
    color: "#0f172a",
    fontSize: 13,
    lineHeight: 18,
  },
  deleteBtn: {
    backgroundColor: "#fff1f2",
    borderColor: "#fecdd3",
  },
  deleteText: {
    color: "#b91c1c",
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  pillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pillText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  addCard: {
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  addPlus: {
    fontSize: 32,
    color: "#0f172a",
    fontWeight: "700",
  },
});
