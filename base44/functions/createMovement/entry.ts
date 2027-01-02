import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { allocated, balances, isDate, loadLedger } from '../../shared/ledger.ts';

const TYPES = new Set(['income', 'expense', 'savings_in', 'savings_out']);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((error) => ([401, 403].includes(error.status) ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Connexion requise.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) {
      return Response.json({ error: 'Le montant doit être supérieur à zéro.' }, { status: 400 });
    }
    if (!TYPES.has(body.type) || !isDate(body.date) || typeof body.label !== 'string' || !body.label.trim()) {
      return Response.json({ error: 'Les informations de la transaction sont invalides.' }, { status: 400 });
    }

    const ledger = await loadLedger(base44, user.id);
    const goal = body.goalId ? ledger.goals.find((item) => item.id === body.goalId) : null;
    if (body.goalId && !goal) return Response.json({ error: 'Objectif introuvable.' }, { status: 400 });
    const category = body.categoryId ? ledger.categories.find((item) => item.id === body.categoryId) : null;
    if (body.categoryId && !category) {
      return Response.json({ error: 'Catégorie introuvable.' }, { status: 400 });
    }
    if (['income', 'expense'].includes(body.type) && !body.categoryId) {
      return Response.json({ error: 'Choisissez une catégorie.' }, { status: 400 });
    }
    if (category && category.kind !== body.type) {
      return Response.json({ error: 'Cette catégorie ne correspond pas au type de transaction.' }, { status: 400 });
    }
    if (['savings_in', 'savings_out'].includes(body.type) && !goal) {
      return Response.json({ error: 'Choisissez un objectif d’épargne.' }, { status: 400 });
    }

    const state = balances(ledger.movements);
    if ((body.type === 'savings_in' || (body.type === 'expense' && body.source !== 'savings')) && amount > state.available) {
      return Response.json({ error: `Solde disponible insuffisant : ${state.available} DA disponibles.` }, { status: 409 });
    }
    if (body.type === 'savings_out' && amount > allocated(ledger.movements, goal.id)) {
      return Response.json({ error: 'Le montant dépasse l’épargne affectée à cet objectif.' }, { status: 409 });
    }
    if (body.type === 'expense' && body.source === 'savings' && (!goal || amount > allocated(ledger.movements, goal.id))) {
      return Response.json({ error: 'Épargne affectée insuffisante sur cet objectif.' }, { status: 409 });
    }

    const movement = await base44.asServiceRole.entities.Movement.create({
      label: body.label.trim().slice(0, 120), amount, type: body.type,
      source: body.source === 'savings' ? 'savings' : 'account', date: body.date,
      created_by_id: user.id,
      ...(body.categoryId ? { categoryId: body.categoryId } : {}),
      ...(body.goalId ? { goalId: body.goalId } : {}),
    });
    return Response.json({ movement });
  } catch (error) {
    console.error('createMovement', error.message);
    return Response.json({ error: 'La transaction n’a pas pu être enregistrée.' }, { status: 500 });
  }
}
