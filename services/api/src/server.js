import express from "express";
import cors from "cors";
import {
  approveReelForChild,
  createChildProfile,
  createParent,
  db,
  getFeedForChild,
  importReel,
  markWatchEvent,
  pairChildByCode,
  usageToday,
  seed
} from "./store.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, seed });
});

app.post("/auth/signup", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: "name and email required" });
  const parent = createParent({ name, email });
  return res.status(201).json(parent);
});

app.post("/pairing/create", (req, res) => {
  const { parentId, childName, dailyLimit } = req.body;
  if (!db.parents.has(parentId)) return res.status(404).json({ error: "parent not found" });
  const child = createChildProfile({ parentId, childName, dailyLimit: dailyLimit ?? 5 });
  res.status(201).json(child);
});

app.post("/pairing/join", (req, res) => {
  const { pairingCode } = req.body;
  const child = pairChildByCode(pairingCode);
  if (!child) return res.status(404).json({ error: "invalid pairing code" });
  res.json(child);
});

app.post("/reels/import", (req, res) => {
  const { parentId, url, title } = req.body;
  if (!db.parents.has(parentId)) return res.status(404).json({ error: "parent not found" });
  if (!url || !url.includes("instagram.com/reel")) {
    return res.status(400).json({ error: "valid instagram reel url required" });
  }
  const reel = importReel({ parentId, url, title });
  res.status(201).json(reel);
});

app.patch("/reels/:id/approve", (req, res) => {
  const reelId = req.params.id;
  const { childId } = req.body;
  if (!db.reels.has(reelId)) return res.status(404).json({ error: "reel not found" });
  if (!db.childProfiles.has(childId)) return res.status(404).json({ error: "child not found" });
  const approvals = approveReelForChild({ childId, reelId });
  res.json({ childId, approvalsCount: approvals.length });
});

app.get("/child/feed", (req, res) => {
  const childId = req.query.childId;
  const child = db.childProfiles.get(childId);
  if (!child) return res.status(404).json({ error: "child not found" });

  const used = usageToday(childId);
  const isPremium = !!db.subscriptions.get(child.parentId)?.active;
  if (!isPremium && used >= child.dailyLimit) {
    return res.status(402).json({
      error: "daily limit reached",
      dailyLimit: child.dailyLimit,
      usedToday: used,
      upgradeRequired: true
    });
  }

  res.json({
    childId,
    usedToday: used,
    dailyLimit: child.dailyLimit,
    reels: getFeedForChild(childId)
  });
});

app.post("/child/watch-event", (req, res) => {
  const { childId, reelId, watchedPercent = 100 } = req.body;
  if (!db.childProfiles.has(childId)) return res.status(404).json({ error: "child not found" });
  if (!db.reels.has(reelId)) return res.status(404).json({ error: "reel not found" });
  markWatchEvent({ childId, reelId, watchedPercent });
  res.status(201).json({ ok: true });
});

app.get("/parent/usage-summary", (req, res) => {
  const { parentId } = req.query;
  const children = [...db.childProfiles.values()].filter((x) => x.parentId === parentId);
  const byChild = children.map((c) => ({
    childId: c.childId,
    childName: c.childName,
    usedToday: usageToday(c.childId),
    dailyLimit: c.dailyLimit
  }));
  res.json({ parentId, children: byChild });
});

app.post("/subscription/checkout", (req, res) => {
  const { parentId, platform = "unknown", plan = "premium_monthly" } = req.body;
  if (!db.parents.has(parentId)) return res.status(404).json({ error: "parent not found" });
  db.subscriptions.set(parentId, {
    active: true,
    platform,
    plan,
    updatedAt: new Date().toISOString()
  });
  res.status(201).json({ ok: true, parentId, active: true, plan, platform });
});

app.get("/subscription/status", (req, res) => {
  const { parentId } = req.query;
  res.json({ parentId, ...(db.subscriptions.get(parentId) || { active: false }) });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`SafeReels API running on http://localhost:${port}`);
});
