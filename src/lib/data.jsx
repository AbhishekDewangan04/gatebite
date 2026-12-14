import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { firebaseReady, getFirebaseApp, useFbAuth } from "@/lib/fbAuth";
import { seedAll } from "@/lib/seed";
import { resetDemo, runDemo } from "@/lib/demo";
import { rows } from "@/lib/rows";
import { MIN_MEMBERS, LOCK_ALERT_MINUTES, SOLO_FEE, dayKey, streakFrom } from "@/lib/rules";
import { minutesLeft } from "@/lib/clock";

const VERSION = "10.12.2";
const HOST = `https://www.gstatic.com/firebasejs/${VERSION}`;
const STORAGE_PREFIX = "gatebite:";
const QUERY_TIMEOUT_MS = 8000;

const DATA_STORE = import.meta.env.VITE_DATA_STORE || "local";
const useFirestore = DATA_STORE === "firestore" && firebaseReady;

const withTimeout = (promise, ms = QUERY_TIMEOUT_MS) => {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Request timed out")), ms);
    }),
  ]).finally(() => clearTimeout(timer));
};

const makeId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const sortRows = (list, sort) => {
  if (!sort) return list;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...list].sort((a, b) => {
    const av = a?.[field];
    const bv = b?.[field];
    if (av === bv) return 0;
    if (av === undefined || av === null) return 1;
    if (bv === undefined || bv === null) return -1;
    let cmp = 0;
    if (typeof av === "number" && typeof bv === "number") {
      cmp = av - bv;
    } else {
      cmp = String(av).localeCompare(String(bv));
    }
    return desc ? -cmp : cmp;
  });
};

const matchQuery = (row, queryObj) => {
  if (!queryObj) return true;
  return Object.entries(queryObj).every(([key, value]) => row?.[key] === value);
};

const readLocal = (name) => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${name}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocal = (name, list) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${STORAGE_PREFIX}${name}`, JSON.stringify(list));
};

let cachedFirestore = null;

async function loadFirestore() {
  if (cachedFirestore) return cachedFirestore;
  const [app, fsModule] = await Promise.all([
    getFirebaseApp(),
    import(/* @vite-ignore */ `${HOST}/firebase-firestore.js`),
  ]);
  cachedFirestore = { db: fsModule.getFirestore(app), fsModule };
  return cachedFirestore;
}

const createEntity = (name) => {
  const list = async ({ sort, limit } = {}) =>
    withTimeout(
      (async () => {
        let items;
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const snap = await fsModule.getDocs(fsModule.collection(db, name));
          items = snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
        } else {
          items = readLocal(name);
        }
        const sorted = sortRows(items, sort);
        return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
      })(),
    );

  const filter = async (queryObj = {}, { sort, limit } = {}) => {
    const all = await list({ sort });
    const filtered = all.filter((row) => matchQuery(row, queryObj));
    return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  };

  const get = async (id) =>
    withTimeout(
      (async () => {
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const snap = await fsModule.getDoc(fsModule.doc(db, name, id));
          if (!snap.exists()) {
            const err = new Error("Not found");
            err.status = 404;
            throw err;
          }
          return { id: snap.id, ...snap.data() };
        }
        const found = readLocal(name).find((row) => row.id === id);
        if (!found) {
          const err = new Error("Not found");
          err.status = 404;
          throw err;
        }
        return found;
      })(),
    );

  const create = async (payload) =>
    withTimeout(
      (async () => {
        const now = new Date().toISOString();
        const record = { created_date: now, ...payload };
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const ref = await fsModule.addDoc(fsModule.collection(db, name), record);
          return { id: ref.id, ...record };
        }
        const created = { id: makeId(), ...record };
        const current = readLocal(name);
        current.push(created);
        writeLocal(name, current);
        return created;
      })(),
    );

  const update = async (id, patch) =>
    withTimeout(
      (async () => {
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const ref = fsModule.doc(db, name, id);
          const snap = await fsModule.getDoc(ref);
          if (!snap.exists()) {
            const err = new Error("Not found");
            err.status = 404;
            throw err;
          }
          await fsModule.updateDoc(ref, patch);
          return { id, ...snap.data(), ...patch };
        }
        const current = readLocal(name);
        const index = current.findIndex((row) => row.id === id);
        if (index < 0) {
          const err = new Error("Not found");
          err.status = 404;
          throw err;
        }
        const updated = { ...current[index], ...patch };
        current[index] = updated;
        writeLocal(name, current);
        return updated;
      })(),
    );

  const remove = async (id) =>
    withTimeout(
      (async () => {
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          await fsModule.deleteDoc(fsModule.doc(db, name, id));
          return true;
        }
        const current = readLocal(name);
        writeLocal(
          name,
          current.filter((row) => row.id !== id),
        );
        return true;
      })(),
    );

  const bulkCreate = async (items) =>
    withTimeout(
      (async () => {
        if (!items?.length) return [];
        const now = new Date().toISOString();
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const batch = fsModule.writeBatch(db);
          const created = [];
          for (const item of items) {
            const ref = fsModule.doc(fsModule.collection(db, name));
            const record = { created_date: now, ...item };
            batch.set(ref, record);
            created.push({ id: ref.id, ...record });
          }
          await batch.commit();
          return created;
        }
        const current = readLocal(name);
        const created = items.map((item) => ({ id: makeId(), created_date: now, ...item }));
        writeLocal(name, [...current, ...created]);
        return created;
      })(),
    );

  const bulkUpdate = async (updates) =>
    withTimeout(
      (async () => {
        if (!updates?.length) return [];
        if (useFirestore) {
          const { db, fsModule } = await loadFirestore();
          const batch = fsModule.writeBatch(db);
          for (const entry of updates) {
            const { id, ...patch } = entry;
            batch.update(fsModule.doc(db, name, id), patch);
          }
          await batch.commit();
          return updates;
        }
        const map = new Map(updates.map(({ id, ...patch }) => [id, patch]));
        const current = readLocal(name).map((row) => (map.has(row.id) ? { ...row, ...map.get(row.id) } : row));
        writeLocal(name, current);
        return updates;
      })(),
    );

  return {
    list,
    filter,
    get,
    create,
    update,
    delete: remove,
    bulkCreate,
    bulkUpdate,
  };
};

export const entities = {
  Drop: createEntity("Drop"),
  PoolMember: createEntity("PoolMember"),
  Restaurant: createEntity("Restaurant"),
  MenuItem: createEntity("MenuItem"),
  Order: createEntity("Order"),
  Favourite: createEntity("Favourite"),
  User: createEntity("User"),
};

const DataContext = createContext(null);

const EMPTY = {
  drops: [],
  members: [],
  restaurants: [],
  items: [],
  orders: [],
  favourites: [],
};

export function DataProvider({ children }) {
  const { user, loading: authLoading } = useFbAuth();
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demoRunning, setDemoRunning] = useState(false);
  const seeded = useRef(false);
  const claimed = useRef(false);
  const reminded = useRef(new Set());

  const fetchAll = useCallback(async () => {
    const [drops, members, restaurants, items, orders, favourites] = await withTimeout(
      Promise.all([
        entities.Drop.list({ sort: "slot_minutes", limit: 100 }),
        entities.PoolMember.list({ sort: "slot", limit: 400 }),
        entities.Restaurant.list({ sort: "-created_date", limit: 50 }),
        entities.MenuItem.list({ sort: "-created_date", limit: 200 }),
        entities.Order.list({ sort: "-placed_at", limit: 200 }),
        entities.Favourite.list({ sort: "-created_date", limit: 200 }),
      ]),
    );
    setData({
      drops: rows(drops),
      members: rows(members),
      restaurants: rows(restaurants),
      items: rows(items),
      orders: rows(orders),
      favourites: rows(favourites),
    });
    setLoading(false);
    setError(null);
  }, []);

  const refetch = useCallback(async () => {
    try {
      setError(null);
      if (!seeded.current) {
        await withTimeout(seedAll());
        seeded.current = true;
      }
      await fetchAll();
    } catch (err) {
      setLoading(false);
      setError(err);
    }
  }, [fetchAll]);

  useEffect(() => {
    if (authLoading) return;
    let alive = true;
    (async () => {
      try {
        if (!seeded.current) {
          await withTimeout(seedAll());
          seeded.current = true;
        }
        if (alive) await fetchAll();
      } catch (err) {
        if (alive) {
          setLoading(false);
          setError(err);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [authLoading, fetchAll]);

  useEffect(() => {
    if (!user?.email || loading || claimed.current) return;
    const main = data.drops.find((drop) => drop.gate === "Main gate" && drop.slot === "9:30 PM");
    if (!main || main.captain_email) return;
    const seat = data.members.find((member) => member.drop_id === main.id && member.active && !member.email);
    if (!seat) return;
    claimed.current = true;
    (async () => {
      await entities.Drop.update(main.id, { captain_email: user.email });
      await entities.PoolMember.update(seat.id, {
        email: user.email,
        student: user.displayName || seat.student,
        is_captain: true,
      });
      await fetchAll();
    })();
  }, [user, loading, data.drops, data.members, fetchAll]);

  useEffect(() => {
    if (loading || !data.drops.length) return;
    const sweep = async () => {
      const stale = data.drops.filter(
        (drop) => drop.status === "open" && new Date(drop.lock_at).getTime() <= Date.now(),
      );
      if (!stale.length) return;
      for (const drop of stale) {
        const count = data.members.filter((member) => member.drop_id === drop.id && member.active).length;
        await entities.Drop.update(drop.id, { status: count < MIN_MEMBERS ? "collapsed" : "locked" });
      }
      await fetchAll();
    };
    sweep();
    const timer = setInterval(sweep, 30000);
    return () => clearInterval(timer);
  }, [loading, data.drops, data.members, fetchAll]);

  useEffect(() => {
    if (!user || loading) return;
    const check = () => {
      data.drops
        .filter((drop) => drop.status === "open")
        .forEach((drop) => {
          const mine = data.members.find(
            (member) => member.drop_id === drop.id && member.active && member.email === user.email,
          );
          if (!mine) return;
          const left = minutesLeft(drop.lock_at, Date.now());
          const key = `${drop.id}:${drop.run_id || 1}`;
          if (left > 0 && left <= LOCK_ALERT_MINUTES && !reminded.current.has(key)) {
            reminded.current.add(key);
            toast.warning(`${drop.gate} pool locks in ${left} min`, {
              description: "Add your items before the captain locks the order.",
            });
          }
        });
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [user, loading, data.drops, data.members]);

  const run = useCallback(
    async (action) => {
      try {
        const result = await withTimeout(action());
        await fetchAll();
        return { ok: true, result };
      } catch (err) {
        const message = String(err?.message || "");
        if (
          err?.status === 404 ||
          err?.response?.status === 404 ||
          message.includes("404") ||
          message.toLowerCase().includes("not found")
        ) {
          await fetchAll().catch(() => {});
          toast("Drops refreshed, try again");
          return { ok: false, reason: "missing" };
        }
        toast.error(message || "Something went wrong");
        return { ok: false, reason: "error" };
      }
    },
    [fetchAll],
  );

  const startDemo = useCallback(async () => {
    if (!user) return { ok: false };
    setDemoRunning(true);
    try {
      const target = await withTimeout(runDemo(user));
      await fetchAll();
      toast.success("Demo pools filled — the journey is live");
      return { ok: true, drop: target };
    } catch (err) {
      const message = String(err?.message || "");
      if (message.toLowerCase().includes("not found") || err?.status === 404 || err?.response?.status === 404) {
        await fetchAll().catch(() => {});
        toast("Drops refreshed, try again");
      } else {
        toast.error(message || "Demo could not run");
      }
      return { ok: false };
    } finally {
      setDemoRunning(false);
    }
  }, [user, fetchAll]);

  const resetSeed = useCallback(async () => {
    if (!user) return { ok: false };
    setDemoRunning(true);
    try {
      await withTimeout(resetDemo(user));
      await fetchAll();
      toast.success("Seed restored");
      return { ok: true };
    } catch (err) {
      toast.error(String(err?.message || "Reset could not run"));
      return { ok: false };
    } finally {
      setDemoRunning(false);
    }
  }, [user, fetchAll]);

  const membersOf = useCallback(
    (dropId) => data.members.filter((member) => member.drop_id === dropId).sort((a, b) => a.slot - b.slot),
    [data.members],
  );

  const menuOf = useCallback(
    (restaurantId) => data.items.filter((item) => item.restaurant_id === restaurantId),
    [data.items],
  );

  const restaurantOf = useCallback(
    (restaurantId) => data.restaurants.find((row) => row.id === restaurantId) || null,
    [data.restaurants],
  );

  const dropById = useCallback((dropId) => data.drops.find((row) => row.id === dropId) || null, [data.drops]);

  const myMembership = useCallback(
    (dropId) =>
      user ? data.members.find((member) => member.drop_id === dropId && member.active && member.email === user.email) : null,
    [data.members, user],
  );

  const myDrops = useCallback(
    (email) =>
      data.drops.filter((drop) =>
        data.members.some((member) => member.drop_id === drop.id && member.active && member.email === email),
      ),
    [data.drops, data.members],
  );

  const myOrders = user
    ? data.orders
        .filter((order) => (order.shares || []).some((share) => share.email === user.email))
        .sort((a, b) => new Date(b.placed_at || 0) - new Date(a.placed_at || 0))
    : [];

  const lastOrder = myOrders[0] || null;

  const streak = streakFrom(
    myOrders.flatMap((order) =>
      (order.shares || []).filter((share) => share.email === user?.email).map(() => dayKey(order.placed_at)),
    ),
  );

  const savings = myOrders.reduce((sum, order) => {
    const share = order.member_count || 1;
    return sum + (SOLO_FEE - 45 / share);
  }, 0);

  const value = {
    ...data,
    loading,
    error,
    demoRunning,
    refetch,
    run,
    startDemo,
    resetSeed,
    membersOf,
    menuOf,
    restaurantOf,
    dropById,
    myMembership,
    myDrops,
    myOrders,
    lastOrder,
    streak,
    savings,
    myFavourites: user ? data.favourites.filter((row) => row.user_email === user.email) : [],
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
