import { getProductsByCategory } from "../api/product";

const toSlug = (name) => String(name ?? "").toLowerCase().trim().replace(/\s+/g, "-");

// A category's own subcategories plus any subcategory used by its products (deduped by id).
// The backend does not link subcategories to categories, so products are the source of truth.
export async function getCategorySubcategories(category) {
  const merged = new Map();

  (Array.isArray(category?.subcategories) ? category.subcategories : []).forEach((s) => {
    if (s?.id) merged.set(s.id, { id: s.id, name: s.name, slug: s.slug ?? toSlug(s.name) });
  });

  const res = await getProductsByCategory(category.id, { limit: 100 });
  const products = res?.data?.products ?? [];

  products.forEach((p) => {
    const s = p.subcategory;
    if (s?.id && !merged.has(s.id)) {
      merged.set(s.id, { id: s.id, name: s.name, slug: toSlug(s.name) });
    }
  });

  return [...merged.values()];
}