import React, { useEffect, useState } from "react";
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const API = "http://localhost:4000";

export default function App() {
  const [childId, setChildId] = useState("");
  const [feed, setFeed] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [info, setInfo] = useState("Enter child id and load feed.");

  const current = feed[cursor];

  const loadFeed = async () => {
    const res = await fetch(`${API}/child/feed?childId=${encodeURIComponent(childId)}`);
    const data = await res.json();

    if (!res.ok) {
      setInfo(data.error || "Unable to load feed");
      setFeed([]);
      return;
    }

    setFeed(data.reels || []);
    setCursor(0);
    setInfo(`Today: ${data.usedToday}/${data.dailyLimit}`);
  };

  const nextReel = async () => {
    if (!current?.reel?.id) return;
    await fetch(`${API}/child/watch-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId, reelId: current.reel.id, watchedPercent: 100 })
    });

    const next = cursor + 1;
    if (next < feed.length) {
      setCursor(next);
    } else {
      await loadFeed();
    }
  };

  useEffect(() => {
    if (childId) loadFeed();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>SafeReels Child</Text>
      <TextInput
        style={styles.input}
        value={childId}
        onChangeText={setChildId}
        placeholder="Child ID from parent app"
      />
      <TouchableOpacity style={styles.loadBtn} onPress={loadFeed}>
        <Text style={styles.btnText}>Load Feed</Text>
      </TouchableOpacity>

      <View style={styles.reelCard}>
        {current?.reel ? (
          <>
            <Text style={styles.reelTitle}>{current.reel.title}</Text>
            <Text style={styles.reelUrl}>{current.reel.url}</Text>
            <Text style={styles.meta}>New: {current.isNew ? "Yes" : "No"}</Text>
            <TouchableOpacity style={styles.nextBtn} onPress={nextReel}>
              <Text style={styles.btnText}>Swipe Next ▶</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text style={styles.meta}>{info}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#101015", padding: 16 },
  header: { color: "#fff", fontSize: 24, fontWeight: "700", marginTop: 16, marginBottom: 10 },
  input: { backgroundColor: "#fff", borderRadius: 8, padding: 10, marginBottom: 8 },
  loadBtn: { backgroundColor: "#4c6fff", padding: 12, borderRadius: 8, marginBottom: 12 },
  reelCard: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "#181820",
    borderWidth: 1,
    borderColor: "#2a2a3c",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 12
  },
  reelTitle: { color: "#fff", fontSize: 20, fontWeight: "700", textAlign: "center" },
  reelUrl: { color: "#9ea3b0", textAlign: "center" },
  meta: { color: "#d3d7e2", textAlign: "center" },
  nextBtn: { backgroundColor: "#ff3e6c", padding: 14, borderRadius: 999 },
  btnText: { color: "#fff", fontWeight: "700", textAlign: "center" }
});
