import { entities } from "@/lib/data";
import { slotToMinutes } from "@/lib/clock";
import { rows } from "@/lib/rows";

export const HOSTEL = "Sunrise Hostel";

export const RESTAURANTS = [
  { key: "spice", name: "Spice Route", diet: "mixed", rating: 4.3, avg_price: 180, tags: ["North Indian", "Rolls"] },
  { key: "wok", name: "Wok Express", diet: "mixed", rating: 4.1, avg_price: 240, tags: ["Chinese", "Noodles"] },
  { key: "biryani", name: "Biryani Bay", diet: "mixed", rating: 4.5, avg_price: 290, tags: ["Biryani", "Mughlai"] },
  { key: "roll", name: "Roll Junction", diet: "veg", rating: 4.0, avg_price: 150, tags: ["Veg only", "Rolls"] },
];

export const MENUS = {
  spice: [
    { name: "Paneer Tikka Roll", price: 140, diet: "veg", jain: false, rating: 4.4, tag: "" },
    { name: "Cold Coffee", price: 100, diet: "veg", jain: true, rating: 4.0, tag: "Drinks" },
    { name: "Veg Hakka Noodles", price: 130, diet: "veg", jain: false, rating: 4.3, tag: "" },
    { name: "Masala Fries + Coffee", price: 120, diet: "veg", jain: true, rating: 4.2, tag: "" },
    { name: "Chicken Bowl", price: 220, diet: "nonveg", jain: false, rating: 4.5, tag: "" },
    { name: "Fries", price: 40, diet: "veg", jain: true, rating: 4.0, tag: "" },
    { name: "Veg Wrap", price: 130, diet: "veg", jain: true, rating: 4.1, tag: "" },
    { name: "Butter Naan and Dal", price: 190, diet: "veg", jain: false, rating: 4.2, tag: "" },
  ],
  wok: [
    { name: "Chilli Garlic Noodles", price: 120, diet: "veg", jain: false, rating: 4.3, tag: "" },
    { name: "Schezwan Fried Rice", price: 130, diet: "veg", jain: false, rating: 4.2, tag: "" },
    { name: "Chicken Momos", price: 110, diet: "nonveg", jain: false, rating: 4.6, tag: "Bestseller" },
    { name: "Veg Spring Rolls", price: 90, diet: "veg", jain: true, rating: 4.0, tag: "" },
    { name: "Egg Fried Rice", price: 120, diet: "egg", jain: false, rating: 4.1, tag: "" },
    { name: "Kung Pao Chicken", price: 210, diet: "nonveg", jain: false, rating: 4.4, tag: "" },
    { name: "Hot and Sour Soup", price: 80, diet: "veg", jain: false, rating: 4.0, tag: "" },
    { name: "Honey Chilli Potato", price: 140, diet: "veg", jain: true, rating: 4.5, tag: "" },
  ],
  biryani: [
    { name: "Chicken Dum Biryani", price: 260, diet: "nonveg", jain: false, rating: 4.7, tag: "Bestseller" },
    { name: "Mutton Biryani", price: 320, diet: "nonveg", jain: false, rating: 4.6, tag: "" },
    { name: "Veg Biryani", price: 180, diet: "veg", jain: false, rating: 4.1, tag: "" },
    { name: "Egg Biryani", price: 200, diet: "egg", jain: false, rating: 4.2, tag: "" },
    { name: "Raita", price: 40, diet: "veg", jain: true, rating: 4.0, tag: "" },
    { name: "Seekh Kebab", price: 220, diet: "nonveg", jain: false, rating: 4.4, tag: "" },
    { name: "Paneer Tikka", price: 200, diet: "veg", jain: false, rating: 4.3, tag: "" },
    { name: "Phirni", price: 70, diet: "veg", jain: true, rating: 4.2, tag: "" },
  ],
  roll: [
    { name: "Veg Paneer Roll", price: 120, diet: "veg", jain: true, rating: 4.4, tag: "Bestseller" },
    { name: "Aloo Tikki Roll", price: 90, diet: "veg", jain: true, rating: 4.2, tag: "" },
    { name: "Veg Noodles Roll", price: 110, diet: "veg", jain: false, rating: 4.0, tag: "" },
    { name: "Cheese Corn Roll", price: 130, diet: "veg", jain: true, rating: 4.3, tag: "" },
    { name: "Soya Chaap Roll", price: 140, diet: "veg", jain: false, rating: 4.1, tag: "" },
    { name: "Masala Lemonade", price: 50, diet: "veg", jain: true, rating: 4.0, tag: "Drinks" },
    { name: "Veg Momos", price: 80, diet: "veg", jain: true, rating: 4.2, tag: "" },
    { name: "Tandoori Paneer Roll", price: 150, diet: "veg", jain: false, rating: 4.5, tag: "" },
  ],
};

export const DROPS = [
  { gate: "Main gate", slot: "9:30 PM", restaurant: "spice", alt: "wok", members: 4, captain: true },
  { gate: "Block B", slot: "9:00 PM", restaurant: "wok", alt: "roll", members: 5 },
  { gate: "Main gate", slot: "10:30 PM", restaurant: "biryani", alt: "spice", members: 3 },
  { gate: "Library gate", slot: "9:45 PM", restaurant: "roll", alt: "spice", members: 2 },
  { gate: "Block C", slot: "11:00 PM", restaurant: "spice", alt: "biryani", members: 5 },
  { gate: "Main gate", slot: "11:30 PM", restaurant: "wok", alt: "biryani", members: 3 },
];

export const STUDENTS = [
  "Aarav",
  "Diya",
  "Kabir",
  "Meera",
  "Rohan",
  "Isha",
  "Neel",
  "Tara",
  "Ved",
  "Anaya",
  "Zoya",
  "Arjun",
];

const CAPTAIN_ITEMS = [
  [{ name: "Paneer Tikka Roll", price: 140, qty: 1 }, { name: "Cold Coffee", price: 100, qty: 1 }],
  [{ name: "Veg noodles", price: 180, qty: 1 }],
  [{ name: "Chicken bowl", price: 210, qty: 1 }, { name: "Fries", price: 50, qty: 1 }],
  [{ name: "Veg wrap", price: 150, qty: 1 }],
];

const CAPTAIN_NAMES = ["Aarav", "Diya", "Kabir", "Meera"];

export function nextLock(slot) {
  const now = new Date();
  const minutes = slotToMinutes(slot);
  const target = new Date(now);
  target.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  if (target.getTime() <= now.getTime() + 60000) target.setDate(target.getDate() + 1);
  return target.toISOString();
}

export function baselineMembers(config, menuRows, offset) {
  const seats = [];
  if (config.captain) {
    CAPTAIN_NAMES.forEach((student, index) => {
      const items = CAPTAIN_ITEMS[index].map((item) => ({ ...item }));
      seats.push({ slot: index + 1, student, items, active: true });
    });
    for (let slot = 5; slot <= 6; slot += 1) {
      seats.push({ slot, student: STUDENTS[(offset + slot) % STUDENTS.length], items: [], active: false });
    }
  } else {
    const cheap = [...menuRows].sort((a, b) => a.price - b.price).slice(0, 3);
    for (let slot = 1; slot <= 6; slot += 1) {
      const active = slot <= config.members;
      const item = cheap[(slot - 1) % Math.max(1, cheap.length)];
      seats.push({
        slot,
        student: STUDENTS[(offset + slot) % STUDENTS.length],
        items: active && item ? [{ name: item.name, price: item.price, qty: 1 }] : [],
        active,
      });
    }
  }
  return seats.map((seat) => ({
    ...seat,
    total: seat.items.reduce((sum, item) => sum + item.price * (item.qty || 1), 0),
  }));
}

export async function seedAll() {
  const existing = rows(await entities.Drop.list({ sort: "-created_date", limit: 1 }));
  if (existing.length) return false;

  await entities.Restaurant.bulkCreate(
    RESTAURANTS.map((entry) => ({
      name: entry.name,
      diet: entry.diet,
      open: true,
      rating: entry.rating,
      avg_price: entry.avg_price,
      tags: entry.tags,
    })),
  );
  const restaurantRows = rows(await entities.Restaurant.list({ sort: "-created_date", limit: 50 }));
  const byName = new Map(restaurantRows.map((row) => [row.name, row]));
  const idOf = (key) => byName.get(RESTAURANTS.find((entry) => entry.key === key).name)?.id;

  const menuRows = [];
  Object.entries(MENUS).forEach(([key, list]) => {
    list.forEach((item) => {
      menuRows.push({
        restaurant_id: idOf(key),
        name: item.name,
        price: item.price,
        diet: item.diet,
        jain: item.jain,
        rating: item.rating,
        tag: item.tag,
      });
    });
  });
  await entities.MenuItem.bulkCreate(menuRows);
  const items = rows(await entities.MenuItem.list({ sort: "-created_date", limit: 200 }));

  await entities.Drop.bulkCreate(
    DROPS.map((config) => ({
      hostel: HOSTEL,
      gate: config.gate,
      slot: config.slot,
      slot_minutes: slotToMinutes(config.slot),
      restaurant_id: idOf(config.restaurant),
      restaurant_name: RESTAURANTS.find((entry) => entry.key === config.restaurant).name,
      candidate_ids: [idOf(config.restaurant), idOf(config.alt)],
      lock_at: nextLock(config.slot),
      status: "open",
      captain_email: "",
      run_id: 1,
    })),
  );

  const drops = rows(await entities.Drop.list({ sort: "-created_date", limit: 50 }));
  const members = [];
  drops.forEach((drop, index) => {
    const config = DROPS.find((entry) => entry.gate === drop.gate && entry.slot === drop.slot);
    if (!config) return;
    const menu = items.filter((item) => item.restaurant_id === drop.restaurant_id);
    baselineMembers(config, menu, index * 3).forEach((seat) => {
      members.push({ drop_id: drop.id, email: "", is_captain: false, vote_restaurant_id: "", voted_at: "", ...seat });
    });
  });
  await entities.PoolMember.bulkCreate(members);
  return true;
}