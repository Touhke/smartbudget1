import {
  Car,
  HeartPulse,
  Home,
  Laptop,
  Plane,
  Repeat,
  ShoppingBag,
  Sparkles,
  Tag,
  Target,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  logement: Home,
  alimentation: UtensilsCrossed,
  transport: Car,
  shopping: ShoppingBag,
  abonnements: Repeat,
  loisirs: Sparkles,
  sante: HeartPulse,
  salaire: Wallet,
  autre: Tag,
};

export const GOAL_ICONS = {
  voyage: Plane,
  ordinateur: Laptop,
  voiture: Car,
  maison: Home,
  objectif: Target,
};

export const categoryIcon = (key) => CATEGORY_ICONS[key] || Tag;
export const goalIcon = (key) => GOAL_ICONS[key] || Target;