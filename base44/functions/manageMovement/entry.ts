import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { allocated, balances, isDate, loadLedger } from '../../shared/ledger.ts';

const MAX_AMOUNT = 1_000_000_000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((error) => ([401, 403].includes(error.status) ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Connexion requise.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    if (typeof body.id !== 'string' || !['update', 'delete'].includes(body.action)) {
      return Response.json({ error: 'Requête invalide.' }, { status: 400 });
    }
    const ledger = await loadLedger(base44, user.id);
    const current = ledger.movements.find((item) => item.id === body.id);
    if (!current) return Response.json({ error: 'Transaction introuvable.' }, { status: 404 });

    const serviceMovements = base44.asServiceRole.entities.Movement;
    if (body.action === 'delete') {
      const remaining = ledger.movements.filter((item) => item.id !== current.id);
      if (balances(remaining).available < 0 || ledger.goals.some((goal) => allocated(remaining, goal.id) < 0)) {
        return Response.json({ error: 'Suppression refusée : elle rendrait le solde ou une épargne négatif.' }, { status: 409 });
      }
      await serviceMovements.delete(current.id);
      return Response.json({ ok: true });
    }

    const patch = body.movement;
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      return Response.json({ error: 'Transaction invalide.' }, { status: 400 });
    }
    const amount = Number(patch.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT || !isDate(patch.date)) {
      return Response.json({ error: 'Montant ou date invalide.' }, { status: 400 });
    }
    const label = typeof patch.label === 'string' ? patch.label.trim().slice(0, 120) : current.label;
    if (!label) return Response.json({ error: 'Le libellé est obligatoire.' }, { status: 400 });
    const categoryId = Object.hasOwn(patch, 'categoryId') ? (patch.categoryId || undefined) : current.categoryId;
    const category = categoryId ? ledger.categories.find((item) => item.id === categoryId) : null;
    if (categoryId && !category) {
      return Response.json({ error: 'Catégorie introuvable.' }, { status: 400 });
    }
    if (category && category.kind !== current.type) {
      return Response.json({ error: 'Cette catégorie ne correspond pas au type de transaction.' }, { status: 400 });
    }

    const updated = { ...current, label, amount, date: patch.date, ...(categoryId ? { categoryId } : {}) };
    if (current.type === 'income' || current.type === 'expense') {
      if (!categoryId) return Response.json({ error: 'Choisissez une catégorie.' }, { status: 400 });
    }
    const nextMovements = ledger.movements.map((item) => item.id === current.id ? updated : item);
    if (balances(nextMovements).available < 0 || ledger.goals.some((goal) => allocated(nextMovements, goal.id) < 0)) {
      return Response.json({ error: 'Modification refusée : elle rendrait le solde ou une épargne négatif.' }, { status: 409 });
    }

    const saved = await serviceMovements.update(current.id, {
      label, amount, date: patch.date,
      ...(categoryId ? { categoryId } : {}),
    });
    return Response.json({ movement: saved });
  } catch (error) {
    console.error('manageMovement', error.message);
    return Response.json({ error: 'La transaction n’a pas pu être enregistrée.' }, { status: 500 });
  }
}
