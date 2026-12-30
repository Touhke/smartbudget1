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

export const budgetProgressColor = ({ ratio, alert, exceeded }) => {
  if (exceeded || ratio > 1) return '#C7473A';
  if (alert) return '#E96820';
  if (ratio >= 0.5) return '#D0A323';
  return '#2F7D5B';
};

export const goalProgressColor = (pct) => {
  if (pct >= 75) return '#2F7D5B';
  if (pct >= 50) return '#D0A323';
  if (pct >= 25) return '#E96820';
  return '#C7473A';
};

export const categoryIcon = (key) => CATEGORY_ICONS[key] || Tag;
export const goalIcon = (key) => GOAL_ICONS[key] || Target;