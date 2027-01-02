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
  if (exceeded || ratio > 1) return 'hsl(var(--negative))';
  if (ratio >= 0.8 || alert) return 'hsl(var(--warning))';
  return 'hsl(var(--positive))';
};

export const goalProgressColor = (pct) => {
  const progress = Math.max(0, Math.min(100, Number(pct) || 0));
  if (progress < 25) return 'hsl(var(--negative))';
  if (progress < 50) return 'hsl(var(--warning))';
  if (progress < 75) return 'hsl(var(--caution))';
  return 'hsl(var(--positive))';
};

export const categoryIcon = (key) => CATEGORY_ICONS[key] || Tag;
export const goalIcon = (key) => GOAL_ICONS[key] || Target;