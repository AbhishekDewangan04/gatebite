import { useEffect, useState } from "react";

export const DIETS = [
  { value: "", label: "No preference" },
  { value: "veg", label: "Vegetarian" },
  { value: "egg", label: "Egg" },
  { value: "jain", label: "Jain" },
];

const EVENT = "gatebite-diet";

export function readDiet() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("gatebite-diet") || "";
}

export function writeDiet(value) {
  window.localStorage.setItem("gatebite-diet", value || "");
  window.dispatchEvent(new Event(EVENT));
}

export function useDiet() {
  const [diet, setDiet] = useState("");
  useEffect(() => {
    setDiet(readDiet());
    const handler = () => setDiet(readDiet());
    window.addEventListener(EVENT, handler);
    return () => window.removeEventListener(EVENT, handler);
  }, []);
  return [diet, (value) => writeDiet(value)];
}

export function matchesDiet(item, diet) {
  if (!diet) return true;
  if (diet === "veg") return item.diet === "veg";
  if (diet === "egg") return item.diet === "veg" || item.diet === "egg";
  if (diet === "jain") return Boolean(item.jain);
  return true;
}

export function dietLabel(value) {
  return (DIETS.find((entry) => entry.value === value) || DIETS[0]).label;
}