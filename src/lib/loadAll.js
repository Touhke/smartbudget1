// Charge toutes les pages d'une entité : les soldes dépendent de l'historique complet.
export async function loadAll(entity, query, sort) {
  const items = [];
  let cursor;
  do {
    const page = await entity.filter(query, { sort, limit: 500, ...(cursor ? { cursor } : {}) });
    items.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return items;
}