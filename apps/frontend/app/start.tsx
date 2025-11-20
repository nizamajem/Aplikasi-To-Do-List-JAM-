import { Link, useRouter } from "expo-router";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { colors } from "../src/theme";

export default function StartScreen() {
  const router = useRouter();
  return (
    <View style={styles.page}>
      <View style={styles.panel}>
        <View style={styles.heroLeft}>
          <Text style={styles.brand}>JAM To-Do</Text>
          <View style={styles.abstract}>
            <View style={[styles.shape, styles.shapeYellow]} />
            <View style={[styles.shape, styles.shapeOrange]} />
            <View style={[styles.shape, styles.shapeWhite]} />
            <View style={[styles.shape, styles.shapeLime]} />
          </View>
        </View>
        <View style={styles.heroRight}>
          <Text style={styles.title}>Productive JAM</Text>
          <Text style={styles.subtitle}>
            Lean, calm, and ready for action. JAM To-Do keeps only the essentials so you can stay
            razor-focused on shipping your goals and tasks.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => router.push("/login")}>
            <Text style={styles.primaryText}>Get Started</Text>
          </Pressable>
          <Text style={styles.inlineNote}>
            Already have an account?{" "}
            <Link href="/login" style={styles.linkText}>
              Sign in
            </Link>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#f5f6fb",
    paddingHorizontal: 18,
    paddingVertical: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    width: "100%",
    maxWidth: 1100,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    minHeight: 380,
    shadowColor: "#0f172a",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 10,
  },
  heroLeft: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 24,
    justifyContent: "space-between",
  },
  brand: {
    color: "#f8fafc",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  abstract: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  shape: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.9,
    transform: [{ rotate: "12deg" }],
  },
  shapeYellow: {
    width: 110,
    height: 140,
    backgroundColor: "#facc15",
    top: 20,
    left: 40,
  },
  shapeOrange: {
    width: 130,
    height: 150,
    backgroundColor: "#f97316",
    top: 60,
    right: 40,
    transform: [{ rotate: "-8deg" }],
  },
  shapeWhite: {
    width: 90,
    height: 90,
    backgroundColor: "#f8fafc",
    top: 110,
    left: 120,
    opacity: 0.8,
  },
  shapeLime: {
    width: 80,
    height: 110,
    backgroundColor: "#84cc16",
    bottom: 30,
    right: 80,
    transform: [{ rotate: "25deg" }],
  },
  heroRight: {
    flex: 1.2,
    paddingHorizontal: 32,
    paddingVertical: 24,
    gap: 12,
    justifyContent: "center",
  },
  title: {
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
  },
  subtitle: {
    color: "#1f2937",
    fontSize: 15,
    lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: "#fbbf24",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f59e0b",
    marginTop: 8,
  },
  primaryText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.2,
  },
  inlineNote: {
    color: "#334155",
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  linkText: {
    color: colors.accent,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
