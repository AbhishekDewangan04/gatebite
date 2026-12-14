const LOCKED = ["locked", "placed", "delivered"];

export function mcpMarks(drop, order) {
  const run = Number(drop?.run_id) || 1;
  const relevant = order && (!drop || (Number(order.run_id) || 1) === run) ? order : null;
  const locked = drop ? LOCKED.includes(drop.status) : Boolean(order);
  const opened = Boolean(drop?.captain_email) || locked;
  const openedAt = drop?.created_date || relevant?.placed_at || null;
  const known = Boolean(drop?.restaurant_name) || Boolean(relevant);
  const placedAt =
    relevant?.placed_at ||
    (drop && (drop.status === "placed" || drop.status === "delivered") ? drop.updated_date || openedAt : null);
  const trackAt = relevant
    ? Number(relevant.tracking_step) > 0
      ? relevant.updated_date
      : null
    : drop?.status === "delivered"
      ? drop.updated_date
      : null;
  return {
    addresses: opened ? openedAt : null,
    search: opened && known ? openedAt : null,
    menu: opened && known ? openedAt : null,
    cart: locked ? (drop ? drop.updated_date || openedAt : relevant?.placed_at || null) : null,
    place: placedAt,
    track: trackAt,
  };
}