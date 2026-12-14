import { entities } from "@/lib/data";
import { DROPS, RESTAURANTS, baselineMembers, nextLock } from "@/lib/seed";
import { MAX_MEMBERS, POOL_CAP } from "@/lib/rules";
import { rows } from "@/lib/rows";
import { castVote } from "@/lib/actions";

export async function resetDemo(user) {
  const drops = rows(await entities.Drop.list({ sort: "slot_minutes", limit: 50 }));
  const members = rows(await entities.PoolMember.list({ sort: "slot", limit: 400 }));
  const restaurants = rows(await entities.Restaurant.list({ sort: "-created_date", limit: 50 }));
  const items = rows(await entities.MenuItem.list({ sort: "-created_date", limit: 200 }));
  const orders = rows(await entities.Order.list({ sort: "-placed_at", limit: 200 }));

  const byName = new Map(restaurants.map((row) => [row.name, row]));
  const idOf = (key) => byName.get(RESTAURANTS.find((entry) => entry.key === key).name)?.id;
  const menuByRestaurant = new Map();
  items.forEach((item) => {
    const list = menuByRestaurant.get(item.restaurant_id) || [];
    list.push(item);
    menuByRestaurant.set(item.restaurant_id, list);
  });

  const dropUpdates = [];
  const memberUpdates = [];

  drops.forEach((drop, index) => {
    const config = DROPS.find((entry) => entry.gate === drop.gate && entry.slot === drop.slot);
    if (!config) return;
    const restaurantId = idOf(config.restaurant);
    const restaurantName = RESTAURANTS.find((entry) => entry.key === config.restaurant).name;
    const menu = menuByRestaurant.get(restaurantId) || [];
    const seats = baselineMembers(config, menu, index * 3);

    if (config.captain) {
      const captain = seats.find((seat) => seat.slot === 1);
      if (captain) {
        captain.email = user.email;
        captain.is_captain = true;
      }
    }

    dropUpdates.push({
      id: drop.id,
      status: "open",
      restaurant_id: restaurantId,
      restaurant_name: restaurantName,
      candidate_ids: [restaurantId, idOf(config.alt)],
      lock_at: nextLock(config.slot),
      captain_email: config.captain ? user.email : "",
      run_id: (Number(drop.run_id) || 1) + 1,
    });

    const seatMap = new Map(seats.map((seat) => [seat.slot, seat]));
    members
      .filter((member) => member.drop_id === drop.id)
      .forEach((member) => {
        const seat = seatMap.get(member.slot);
        if (!seat) return;
        memberUpdates.push({
          id: member.id,
          active: seat.active,
          student: seat.student,
          items: seat.items,
          total: seat.total,
          email: seat.email || "",
          is_captain: Boolean(seat.is_captain),
          vote_restaurant_id: "",
          voted_at: "",
        });
      });
  });

  if (dropUpdates.length) await entities.Drop.bulkUpdate(dropUpdates);
  if (memberUpdates.length) await entities.PoolMember.bulkUpdate(memberUpdates);

  const mainConfig = DROPS.find((entry) => entry.captain);
  const main = drops.find((drop) => mainConfig && drop.gate === mainConfig.gate && drop.slot === mainConfig.slot);
  if (!main) return null;

  const updated = dropUpdates.find((entry) => entry.id === main.id);
  const activeMembers = rows(
    await entities.PoolMember.filter({ drop_id: main.id }, { sort: "slot", limit: 20 }),
  ).filter((member) => member.active);
  const shares = activeMembers.map((member) => ({
    student: member.student,
    email: member.email || "",
    items_total: Number(member.total) || 0,
    items: member.items || [],
  }));
  const itemsTotal = shares.reduce((sum, share) => sum + share.items_total, 0);
  const payload = {
    drop_id: main.id,
    run_id: Math.max(1, (Number(updated?.run_id) || 1) - 1),
    restaurant_name: updated?.restaurant_name || main.restaurant_name,
    gate: main.gate,
    slot: main.slot,
    member_count: activeMembers.length,
    items_total: itemsTotal,
    delivery_fee: 35,
    platform_fee: 10,
    total: itemsTotal + 45,
    payment_method: "cod",
    status: "on_the_way",
    tracking_step: 2,
    placed_at: new Date().toISOString(),
    rating: 0,
    fee_split: "equal",
    collected: [],
    complete: false,
    next_captain_name: "",
    next_captain_email: "",
    shares,
  };
  const existing = orders.find((order) => order.drop_id === main.id);
  if (existing) await entities.Order.update(existing.id, payload);
  else await entities.Order.create(payload);

  return main;
}

export async function runDemo(user) {
  const main = await resetDemo(user);
  const fresh = rows(await entities.Drop.list({ sort: "slot_minutes", limit: 50 }));
  const target = fresh.find((drop) => drop.id === main?.id) || fresh[0];
  if (!target) throw new Error("No drops to demo");

  const candidates = target.candidate_ids || [];
  if (candidates[0]) await castVote(target.id, user, candidates[0]);

  await entities.Drop.update(target.id, {
    lock_at: new Date(Date.now() + 14 * 60000).toISOString(),
  });

  return target;
}

export const demoLimits = { MAX_MEMBERS, POOL_CAP };