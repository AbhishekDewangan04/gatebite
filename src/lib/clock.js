import { useEffect, useState } from "react";

export function useNow(interval = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}

export function useCountdown(startSeconds) {
  const [left, setLeft] = useState(startSeconds);
  useEffect(() => {
    const timer = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  return left;
}

export function useLoopCountdown(startSeconds, resetSeconds) {
  const [left, setLeft] = useState(startSeconds);
  useEffect(() => {
    const timer = setInterval(() => setLeft((v) => (v <= 0 ? resetSeconds : v - 1)), 1000);
    return () => clearInterval(timer);
  }, [resetSeconds]);
  return left;
}

export function clock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function minutesLeft(timestamp, now) {
  if (!timestamp) return 0;
  return Math.max(0, Math.round((new Date(timestamp).getTime() - now) / 60000));
}

export function slotToMinutes(slot) {
  const match = String(slot || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 0;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const suffix = (match[3] || "").toUpperCase();
  if (suffix === "PM" && hour < 12) hour += 12;
  if (suffix === "AM" && hour === 12) hour = 0;
  return hour * 60 + minute;
}