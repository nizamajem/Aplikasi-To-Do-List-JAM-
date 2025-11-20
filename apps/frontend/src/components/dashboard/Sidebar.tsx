import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../theme";

type NavKey = "upcoming" | "today" | "calendar" | "sticky" | "work" | "summary";

type Props = {
  active: NavKey;
  onChange: (key: NavKey) => void;
  counts: Partial<Record<NavKey, number>>;
  activeList?: string;
  onListChange?: (key: string) => void;
  onLogout?: () => void;
};

const NAV_ITEMS: { key: NavKey; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "today", label: "Today" },
  { key: "calendar", label: "Calendar" },
  { key: "sticky", label: "Sticky Wall" },
  { key: "summary", label: "Summarization" },
];

export function Sidebar({ active, onChange, counts, activeList, onListChange, onLogout }: Props) {
  return (
    <View style={styles.sidebar}>
      <View style={styles.header}>
        <View style={styles.logoDot} />
        <Text style={styles.menuTitle}>JAM</Text>
      </View>
      <View style={styles.search}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#94a3b8"
        />
      </View>

      <Text style={styles.sideLabel}>TASKS</Text>
      {NAV_ITEMS.map((item) => {
        const isActive = item.key === active;
        return (
          <Pressable
            key={item.key}
            style={isActive ? styles.sideItemActive : styles.sideItem}
            onPress={() => onChange(item.key)}
          >
            <View style={styles.dotAndLabel}>
              <View style={[styles.navDot, isActive && styles.navDotActive]} />
              <Text style={[styles.sideItemText, isActive && styles.sideItemTextActive]}>
                {item.label}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{counts[item.key] ?? 0}</Text>
            </View>
          </Pressable>
        );
      })}

      {onLogout ? (
        <Pressable style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 240,
    backgroundColor: "#0f172a",
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: "#fbbf24",
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  search: {
    marginTop: 6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#111827",
    color: "#e2e8f0",
    fontWeight: "700",
  },
  sideLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94a3b8",
    marginTop: 8,
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  sideItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  sideItemActive: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  sideItemText: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "700",
  },
  sideItemTextActive: {
    color: "#f8fafc",
  },
  badge: {
    minWidth: 30,
    height: 26,
    borderRadius: 999,
    backgroundColor: "#fbbf24",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  badgeText: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "800",
  },
  softBadge: {
    marginLeft: "auto",
    minWidth: 24,
    height: 22,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 6,
  },
  softBadgeText: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "700",
  },
  listPillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  addListBtn: {
    paddingVertical: 10,
  },
  addListText: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: 14,
  },
  dotAndLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  navDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#1f2937",
  },
  navDotActive: {
    backgroundColor: "#fbbf24",
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  tagText: {
    fontWeight: "700",
    color: "#0f172a",
    fontSize: 12,
  },
  logoutBtn: {
    marginTop: 12,
    paddingVertical: 10,
  },
  logoutText: {
    color: colors.accent,
    fontWeight: "800",
  },
});
