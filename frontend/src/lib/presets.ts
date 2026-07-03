import type { IconType } from "react-icons";
import {
  LuTarget,
  LuDumbbell,
  LuBookOpen,
  LuGlassWater,
  LuBrain,
  LuCode,
  LuMoon,
  LuSun,
  LuHeart,
  LuMusic,
  LuLeaf,
  LuPencil,
  LuApple,
  LuCoffee,
  LuBike,
  LuLanguages,
  LuFootprints,
  LuPiggyBank,
} from "react-icons/lu";

export interface Accent {
  name: string;
  hex: string;
  soft: string;
  glow: string;
}

export const ACCENTS: Record<string, Accent> = {
  amber: { name: "Amber", hex: "#d97706", soft: "#fef3c7", glow: "rgba(217,119,6,0.45)" },
  orange: { name: "Orange", hex: "#ea580c", soft: "#ffedd5", glow: "rgba(234,88,12,0.45)" },
  emerald: { name: "Emerald", hex: "#059669", soft: "#d1fae5", glow: "rgba(5,150,105,0.40)" },
  teal: { name: "Teal", hex: "#0d9488", soft: "#ccfbf1", glow: "rgba(13,148,136,0.40)" },
  sky: { name: "Sky", hex: "#0284c7", soft: "#e0f2fe", glow: "rgba(2,132,199,0.40)" },
  indigo: { name: "Indigo", hex: "#4f46e5", soft: "#e0e7ff", glow: "rgba(79,70,229,0.40)" },
  violet: { name: "Violet", hex: "#7c3aed", soft: "#ede9fe", glow: "rgba(124,58,237,0.40)" },
  rose: { name: "Rose", hex: "#e11d48", soft: "#ffe4e6", glow: "rgba(225,29,72,0.40)" },
};

export const ACCENT_KEYS = Object.keys(ACCENTS);

export function accentOf(key: string): Accent {
  return ACCENTS[key] ?? ACCENTS.amber!;
}

export const ICONS: Record<string, IconType> = {
  target: LuTarget,
  dumbbell: LuDumbbell,
  book: LuBookOpen,
  water: LuGlassWater,
  meditate: LuBrain,
  code: LuCode,
  sleep: LuMoon,
  morning: LuSun,
  heart: LuHeart,
  music: LuMusic,
  nature: LuLeaf,
  write: LuPencil,
  food: LuApple,
  coffee: LuCoffee,
  cycle: LuBike,
  language: LuLanguages,
  walk: LuFootprints,
  save: LuPiggyBank,
};

export const ICON_KEYS = Object.keys(ICONS);

export function iconOf(key: string): IconType {
  return ICONS[key] ?? LuTarget;
}
