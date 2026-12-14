import { entities } from "@/lib/data";
import { MAX_MEMBERS, MIN_MEMBERS, POOL_CAP, winnerRestaurant } from "@/lib/rules";
import { rows } from "@/lib/rows";

export const loadMembers = async (dropId) =>
  rows(await entities.PoolMember.filter({ drop_id: dropId }, { sort: "slot", limit: 20 }));

export const loadDrop = (id) => entities.Drop.get(id);

export async function joinDrop(dropId, user) {
  const drop = await loadDrop(dropId);
  if (drop.status !== "open") throw new Error("This drop is locked");
  const members = await loadMembers(dropId);
  const active = members.filter((member) => member.active);
  if (active.some((member) => member.email === user.email)) return drop;
  if (active.length >= MAX_MEMBERS) throw new Error("This pool is full");
  const free = members.filter((member) => !member.active).sort((a, b) => a.slot - b.slot)[0];
  if (!free) throw new Error("This pool is full");
  await entities.PoolMember.update(free.id, {
    active: true,
    email: user.email,
    student: user.displayName || free.student,
  });
  return drop;
}

export async function leaveDrop(dropId, user) {
  const drop = await loadDrop(dropId);
  if (drop.status !== "open" || new Date(drop.lock_at).getTime() <= Date.now()) {
    throw new Error("You can only leave before the lock");
  }
  if (drop.captain_email && drop.captain_email === user.email) throw new Error("Captains stay with their drop");
  const members = await loadMembers(dropId);
  const mine = members.find((member) => member.active && member.email === user.email);
  if (!mine) return;
  await entities.PoolMember.update(mine.id, {
    active: false,
    email: "",
    is_captain: false,
    items: [],
    total: 0,
    vote_restaurant_id: "",
    voted_at: "",
  });
}

export async function addItem(dropId, user, item, qty = 1) {
  const drop = await loadDrop(dropId);
  if (drop.status !== "open") throw new Error("This drop is locked");
  let members = await loadMembers(dropId);
  let mine = members.find((member) => member.active && member.email === user.email);
  if (!mine) {
    await joinDrop(dropId, user);
    members = await loadMembers(dropId);
    mine = members.find((member) => member.active && member.email === user.email);
  }
  if (!mine) throw new Error("Could not join this pool");
  const active = members.filter((member) => member.active);
  const pooled = active.reduce((sum, member) => sum + (Number(member.total) || 0), 0);
  const addition = (Number(item.price) || 0) * qty;
  if (pooled + addition > POOL_CAP) throw new Error("Pool cap is ₹1000");
  const items = [...(mine.items || [])];
  const index = items.findIndex((entry) => entry.name === item.name);
  if (index >= 0) items[index] = { ...items[index], qty: (items[index].qty || 1) + qty };
  else items.push({ name: item.name, price: Number(item.price) || 0, qty });
  const total = items.reduce((sum, entry) => sum + entry.price * (entry.qty || 1), 0);
  await entities.PoolMember.update(mine.id, { items, total });
  return total;
}

export async function castVote(dropId, user, restaurantId) {
  const drop = await loadDrop(dropId);
  if (drop.status !== "open") throw new Error("Voting is closed");
  const members = await loadMembers(dropId);
  const mine = members.find((member) => member.active && member.email === user.email);
  if (!mine) throw new Error("Join the pool to vote");
  await entities.PoolMember.update(mine.id, {
    vote_restaurant_id: restaurantId,
    voted_at: new Date().toISOString(),
  });
  const fresh = await loadMembers(dropId);
  const winner = winnerRestaurant(
    fresh.filter((member) => member.active).map((member) => ({
      restaurant_id: member.vote_restaurant_id,
      voted_at: member.voted_at,
    })),
    drop.restaurant_id,
  );
  if (winner && winner !== drop.restaurant_id) {
    const restaurant = await entities.Restaurant.get(winner);
    await entities.Drop.update(dropId, { restaurant_id: winner, restaurant_name: restaurant.name });
  }
}

export async function lockPool(dropId, user) {
  const drop = await loadDrop(dropId);
  if (drop.captain_email !== user.email) throw new Error("Only the captain can lock the pool");
  const members = await loadMembers(dropId);
  if (members.filter((member) => member.active).length < MIN_MEMBERS) {
    throw new Error("A pool needs 3 members to run");
  }
  await entities.Drop.update(dropId, { status: "locked" });
}

export async function placeOrder(dropId, user, feeSplit = "equal") {
  const drop = await loadDrop(dropId);
  if (drop.captain_email !== user.email) throw new Error("Only the captain can place the order");
  if (drop.status === "placed" || drop.status === "delivered") throw new Error("Order already placed");
  const placed = rows(await entities.Order.filter({ drop_id: dropId }, { limit: 5 }));
  if (placed.some((order) => (Number(order.run_id) || 1) === (Number(drop.run_id) || 1))) {
    throw new Error("Order already placed");
  }
  const members = (await loadMembers(dropId)).filter((member) => member.active);
  const shares = members.map((member) => ({
    student: member.student,
    email: member.email || "",
    items_total: Number(member.total) || 0,
    items: member.items || [],
  }));
  const itemsTotal = shares.reduce((sum, share) => sum + share.items_total, 0);
  const order = await entities.Order.create({
    drop_id: dropId,
    run_id: drop.run_id || 1,
    restaurant_name: drop.restaurant_name,
    gate: drop.gate,
    slot: drop.slot,
    member_count: members.length,
    items_total: itemsTotal,
    delivery_fee: 35,
    platform_fee: 10,
    total: itemsTotal + 45,
    payment_method: "cod",
    fee_split: feeSplit === "value" ? "value" : "equal",
    collected: [],
    complete: false,
    status: "placed",
    tracking_step: 0,
    placed_at: new Date().toISOString(),
    shares,
  });
  await entities.Drop.update(dropId, { status: "placed" });
  return order;
}

export async function advanceOrder(orderId, step) {
  const order = await entities.Order.get(orderId);
  if (order.status === "delivered") return order;
  if (step <= (Number(order.tracking_step) || 0)) return order;
  const patch = {
    tracking_step: step,
    status: step >= 4 ? "delivered" : "on_the_way",
  };
  if (step >= 4) {
    const shares = order.shares || [];
    const drop = await loadDrop(order.drop_id).catch(() => null);
    const at = shares.findIndex((share) => share.email && share.email === drop?.captain_email);
    const next = shares.length ? shares[(at + 1) % shares.length] : null;
    if (next) {
      patch.next_captain_name = next.student || "";
      patch.next_captain_email = next.email || "";
      if (next.email && drop?.hostel) {
        const others = rows(await entities.Drop.filter({ hostel: drop.hostel, status: "open" }, { limit: 50 }));
        for (const other of others) {
          if (other.id !== drop.id && !other.captain_email) {
            await entities.Drop.update(other.id, { captain_email: next.email });
          }
        }
      }
    }
  }
  return entities.Order.update(orderId, patch);
}

export async function collectOrder(orderId, user) {
  const order = await entities.Order.get(orderId);
  const collected = [...(order.collected || [])];
  if (!collected.includes(user.email)) collected.push(user.email);
  const required = (order.shares || []).filter((share) => share.email).map((share) => share.email);
  const complete = required.every((email) => collected.includes(email));
  return entities.Order.update(orderId, { collected, complete });
}

export async function rateOrder(orderId, rating) {
  return entities.Order.update(orderId, { rating });
}

export async function toggleFavourite(user, item, restaurantId) {
  const existing = rows(
    await entities.Favourite.filter({ user_email: user.email, item_name: item.name }, { limit: 5 }),
  );
  if (existing.length) {
    await entities.Favourite.delete(existing[0].id);
    return false;
  }
  await entities.Favourite.create({
    user_email: user.email,
    restaurant_id: restaurantId,
    item_name: item.name,
    price: Number(item.price) || 0,
  });
  return true;
}

export async function reorderLast(user, orders, drops) {
  const mine = (orders || [])
    .filter((order) => (order.shares || []).some((share) => share.email === user.email))
    .sort((a, b) => new Date(b.placed_at || 0) - new Date(a.placed_at || 0));
  const last = mine[0];
  if (!last) throw new Error("No past drop yet");
  const share = (last.shares || []).find((entry) => entry.email === user.email);
  const target = (drops || []).find(
    (drop) =>
      drop.status === "open" &&
      drop.restaurant_name === last.restaurant_name &&
      drop.id !== last.drop_id &&
      new Date(drop.lock_at).getTime() > Date.now(),
  );
  if (!target) throw new Error(`No open ${last.restaurant_name} drop tonight`);
  await joinDrop(target.id, user);
  for (const item of share?.items || []) {
    await addItem(target.id, user, item, item.qty || 1);
  }
  return target;
}