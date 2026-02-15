import crypto from "node:crypto";

const nowIso = () => new Date().toISOString();

export const db = {
  parents: new Map(),
  childProfiles: new Map(),
  reels: new Map(),
  approvedReelsByChild: new Map(),
  watchEvents: [],
  subscriptions: new Map()
};

export function createParent({ name, email }) {
  const id = crypto.randomUUID();
  const parent = { id, name, email, createdAt: nowIso() };
  db.parents.set(id, parent);
  return parent;
}

export function createChildProfile({ parentId, childName, dailyLimit = 5 }) {
  const childId = crypto.randomUUID();
  const pairingCode = crypto.randomUUID().slice(0, 8).toUpperCase();
  const profile = {
    childId,
    parentId,
    childName,
    dailyLimit,
    pairingCode,
    createdAt: nowIso()
  };
  db.childProfiles.set(childId, profile);
  db.approvedReelsByChild.set(childId, []);
  return profile;
}

export function importReel({ parentId, url, title }) {
  const id = crypto.randomUUID();
  const reel = {
    id,
    parentId,
    url,
    title: title || "Instagram Reel",
    importedAt: nowIso()
  };
  db.reels.set(id, reel);
  return reel;
}

export function approveReelForChild({ childId, reelId }) {
  const childApprovals = db.approvedReelsByChild.get(childId) || [];
  if (childApprovals.find((x) => x.reelId === reelId)) return childApprovals;

  childApprovals.push({
    reelId,
    approvedAt: nowIso(),
    isNew: true,
    seenCount: 0
  });

  db.approvedReelsByChild.set(childId, childApprovals);
  return childApprovals;
}

export function markWatchEvent({ childId, reelId, watchedPercent }) {
  db.watchEvents.push({
    id: crypto.randomUUID(),
    childId,
    reelId,
    watchedPercent,
    watchedAt: nowIso()
  });

  const approvals = db.approvedReelsByChild.get(childId) || [];
  const item = approvals.find((x) => x.reelId === reelId);
  if (item && watchedPercent >= 70) {
    item.isNew = false;
    item.seenCount += 1;
  }
}

export function usageToday(childId) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return db.watchEvents.filter(
    (x) => x.childId === childId && new Date(x.watchedAt) >= start
  ).length;
}

export function getFeedForChild(childId) {
  const approvals = [...(db.approvedReelsByChild.get(childId) || [])];

  const newItems = approvals
    .filter((x) => x.isNew)
    .sort((a, b) => new Date(b.approvedAt) - new Date(a.approvedAt));

  const oldItems = approvals.filter((x) => !x.isNew);

  oldItems.sort((a, b) => {
    if (a.seenCount !== b.seenCount) return a.seenCount - b.seenCount;
    return Math.random() - 0.5;
  });

  return [...newItems, ...oldItems].map((x) => ({
    ...x,
    reel: db.reels.get(x.reelId)
  }));
}

export function pairChildByCode(pairingCode) {
  return [...db.childProfiles.values()].find((x) => x.pairingCode === pairingCode);
}

const seedParent = createParent({ name: "Demo Parent", email: "dad@example.com" });
const seedChild = createChildProfile({ parentId: seedParent.id, childName: "Ayaan" });
const seedReel = importReel({
  parentId: seedParent.id,
  url: "https://www.instagram.com/reel/demo1/",
  title: "Funny animals"
});
approveReelForChild({ childId: seedChild.childId, reelId: seedReel.id });

export const seed = { seedParent, seedChild, seedReel };
