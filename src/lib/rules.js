export const FEE_BASE = 35;
export const FEE_PLATFORM = 10;
export const POOL_CAP = 1000;
export const MIN_MEMBERS = 3;
export const MAX_MEMBERS = 6;
export const SOLO_FEE = 70;
export const LOCK_ALERT_MINUTES = 15;

export const perHead = (members) => (FEE_BASE + FEE_PLATFORM) / Math.max(1, Number(members) || 1);

export const feeShares = (amounts, mode, fee = FEE_BASE + FEE_PLATFORM) => {
  const list = (amounts || []).map((value) => Number(value) || 0);
  const sum = list.reduce((a, b) => a + b, 0);
  if (mode === "value" && sum > 0) return list.map((value) => (fee * value) / sum);
  return list.map(() => fee / Math.max(1, list.length));
};

export const tripsSaved = (orders) =>
  (orders || []).reduce((sum, order) => sum + Math.max(0, (Number(order.member_count) || 1) - 1), 0);

export const pickupCode = (orderId, key) => {
  const text = `${orderId}:${key}`;
  let hash = 7;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 9000;
  return String(1000 + hash);
};

export const rupees = (value) => `₹${Math.round(Number(value) || 0)}`;

export const rupees2 = (value) => `₹${(Number(value) || 0).toFixed(2)}`;

export const itemTotal = (items) =>
  (items || []).reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

export const activeMembers = (members) => (members || []).filter((member) => member.active);

export const isPoolOpen = (drop, now) =>
  Boolean(drop) && drop.status === "open" && new Date(drop.lock_at).getTime() > now;

export const initials = (name, email) => {
  const source = String(name || email || "You").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

const BADGES = { Aarav: "AR", Diya: "DK", Kabir: "KS", Meera: "MN" };

export const badgeOf = (name, email) => BADGES[String(name || "").trim()] || initials(name, email);

export const firstName = (name, email) => {
  const source = String(name || email || "You").trim();
  return source.split(/\s+/)[0] || "You";
};

export const gateLabel = (gate) => {
  const raw = String(gate || "");
  if (raw === "Main gate") return "MAIN GATE";
  if (raw === "Library gate") return "LIBRARY GATE";
  if (raw === "Block B") return "BLOCK B GATE";
  if (raw === "Block C") return "BLOCK C GATE";
  return raw.toUpperCase();
};

export const dayKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const streakFrom = (days) => {
  const set = new Set((days || []).filter(Boolean));
  if (!set.size) return 0;
  const cursor = new Date();
  if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
};

export const winnerRestaurant = (votes, fallback) => {
  const tally = new Map();
  (votes || []).forEach((vote) => {
    if (!vote.restaurant_id) return;
    const entry = tally.get(vote.restaurant_id) || { count: 0, first: vote.voted_at || "" };
    entry.count += 1;
    if (vote.voted_at && (!entry.first || vote.voted_at < entry.first)) entry.first = vote.voted_at;
    tally.set(vote.restaurant_id, entry);
  });
  if (!tally.size) return fallback || null;
  let best = null;
  tally.forEach((entry, id) => {
    if (!best) {
      best = { id, ...entry };
      return;
    }
    if (entry.count > best.count) best = { id, ...entry };
    else if (entry.count === best.count && entry.first && entry.first < best.first) best = { id, ...entry };
  });
  return best.id;
};