import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
} from "react-native";
import { colors } from "../src/theme";
import { api } from "../src/lib/api";
import { setToken } from "../src/lib/auth";

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSocial, setShowSocial] = useState<{ provider: string } | null>(null);
  const router = useRouter();

  const handleSignUp = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.signup(email, password, name);
      if (res.data?.token) {
        setToken(res.data.token);
        router.replace("/dashboard");
      }
    } catch (err: any) {
      setError(err?.message ?? "Failed to sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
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
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>
            Spin up your JAM workspace with a fresh login. Keep it simple: just your email and a
            solid password.
          </Text>

          <View style={styles.field}>
            <TextInput
              placeholder="Display name (optional)"
              placeholderTextColor="#9ca3af"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          </View>
          <View style={styles.field}>
            <TextInput
              placeholder="email@email.com"
              placeholderTextColor="#9ca3af"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={styles.field}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#9ca3af"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPwd}
            />
            <Pressable onPress={() => setShowPwd(!showPwd)} style={styles.toggle}>
              <Text style={styles.toggleText}>{showPwd ? "Hide" : "Show"}</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable style={styles.primaryBtn} onPress={handleSignUp} disabled={loading}>
            <Text style={styles.primaryText}>{loading ? "Creating..." : "Sign up"}</Text>
          </Pressable>

          <View style={styles.socialRow}>
            <Pressable style={styles.socialBtn} onPress={() => setShowSocial({ provider: "Google" })}>
              <Text style={styles.socialText}>Google</Text>
            </Pressable>
            <Pressable
              style={styles.socialBtn}
              onPress={() => setShowSocial({ provider: "Facebook" })}
            >
              <Text style={styles.socialText}>Facebook</Text>
            </Pressable>
          </View>

          <Text style={styles.footerText}>
            Already have an account?{" "}
            <Link href="/login" style={styles.linkText}>
              Sign in
            </Link>
          </Text>
         
        </View>
      </View>
      <Modal transparent visible={!!showSocial} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Coming soon</Text>
            <Text style={styles.modalBody}>
              {showSocial?.provider} sign-up is coming soon. Please use email & password for now.
            </Text>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => setShowSocial(null)}>
              <Text style={styles.btnPrimaryText}>Got it</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#f5f6fb",
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    minHeight: 340,
    width: "100%",
    maxWidth: 1100,
    shadowColor: "#0f172a",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 10,
  },
  heroLeft: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 22,
    justifyContent: "space-between",
  },
  brand: {
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "800",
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
    padding: 28,
    gap: 12,
    justifyContent: "center",
  },
  title: {
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    color: "#334155",
    fontSize: 15,
    lineHeight: 22,
  },
  field: {
    position: "relative",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    color: "#0f172a",
    fontSize: 15,
  },
  toggle: {
    position: "absolute",
    right: 12,
    top: 12,
  },
  toggleText: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: 13,
  },
  primaryBtn: {
    backgroundColor: "#fbbf24",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f59e0b",
  },
  primaryText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 15,
  },
  socialRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  socialBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  socialText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  modalCard: {
    width: "88%",
    maxWidth: 320,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#0f172a",
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 12,
  },
  modalTitle: {
    fontWeight: "800",
    fontSize: 18,
    color: "#0f172a",
  },
  modalBody: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  footerText: {
    color: "#334155",
    fontSize: 14,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnPrimary: {
    backgroundColor: "#38bdf8",
    borderColor: "#38bdf8",
  },
  btnPrimaryText: {
    color: "#0f172a",
    fontWeight: "800",
  },
  linkText: {
    color: colors.accent,
    fontWeight: "700",
  },
  linkInline: {
    color: colors.accent,
    fontWeight: "700",
    marginTop: 6,
  },
  errorText: {
    color: "#b91c1c",
    fontWeight: "700",
  },
});
