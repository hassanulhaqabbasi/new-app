import React, { useMemo, useState } from "react";
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const API = "http://localhost:4000";

export default function App() {
  const [parentId, setParentId] = useState("");
  const [childId, setChildId] = useState("");
  const [reelUrl, setReelUrl] = useState("https://www.instagram.com/reel/");
  const [message, setMessage] = useState("Use seeded parent/child from /health or create your own.");

  const isReady = useMemo(() => parentId && childId, [parentId, childId]);

  const createDemoParent = async () => {
    const res = await fetch(`${API}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Father", email: `dad${Date.now()}@example.com` })
    });
    const data = await res.json();
    setParentId(data.id);
    setMessage(`Created parent: ${data.id}`);
  };

  const createChild = async () => {
    const res = await fetch(`${API}/pairing/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId, childName: "Kid", dailyLimit: 5 })
    });
    const data = await res.json();
    setChildId(data.childId);
    setMessage(`Child created. Pairing code: ${data.pairingCode}`);
  };

  const importAndApprove = async () => {
    const imported = await fetch(`${API}/reels/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId, url: reelUrl, title: "Shared by Dad" })
    });

    const reel = await imported.json();

    const approved = await fetch(`${API}/reels/${reel.id}/approve`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId })
    });

    const summary = await approved.json();
    setMessage(`Reel approved. Total approved for child: ${summary.approvalsCount}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>SafeReels Parent</Text>
      <Text style={styles.subtitle}>Instagram-style curation for your child</Text>

      <TextInput style={styles.input} value={parentId} onChangeText={setParentId} placeholder="Parent ID" />
      <TextInput style={styles.input} value={childId} onChangeText={setChildId} placeholder="Child ID" />
      <TextInput style={styles.input} value={reelUrl} onChangeText={setReelUrl} placeholder="Instagram reel URL" />

      <TouchableOpacity style={styles.btn} onPress={createDemoParent}>
        <Text style={styles.btnText}>1) Create Parent</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btn, !parentId && styles.disabled]} onPress={createChild} disabled={!parentId}>
        <Text style={styles.btnText}>2) Create Child</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, !isReady && styles.disabled]}
        onPress={importAndApprove}
        disabled={!isReady}
      >
        <Text style={styles.btnText}>3) Import + Approve Reel</Text>
      </TouchableOpacity>

      <View style={styles.box}>
        <Text>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20, gap: 10 },
  title: { fontSize: 26, fontWeight: "700", marginTop: 20 },
  subtitle: { color: "#666", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 },
  btn: { backgroundColor: "#ff3e6c", borderRadius: 8, padding: 12, marginTop: 4 },
  btnText: { color: "white", textAlign: "center", fontWeight: "700" },
  box: { marginTop: 10, borderWidth: 1, borderColor: "#eee", padding: 12, borderRadius: 8 },
  disabled: { opacity: 0.5 }
});
