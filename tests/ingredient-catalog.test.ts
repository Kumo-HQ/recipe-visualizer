import { describe, expect, it } from 'vitest';
import { englishExamples } from '../src/example';
import { CATALOG_ROOT, resolveIngredient } from '../src/ingredient-catalog';

describe('example ingredient artwork', () => {
  it('uses catalog artwork for all 15 newly illustrated ingredients', () => {
    const newCatalogIds = [
      'black-pepper', 'parsley', 'ghee', 'cumin-powder', 'coriander-powder',
      'turmeric', 'flour', 'dried-mushroom', 'thyme', 'basil', 'rosemary',
      'chicken-broth', 'frozen-peas', 'celery', 'lemon',
    ];
    const found = new Set<string>();
    for (const recipe of englishExamples) {
      for (const ingredient of recipe.ingredients) {
        const id = ingredient.catalogId ?? ingredient.id;
        if (!newCatalogIds.includes(id)) continue;
        const resolved = resolveIngredient(ingredient, recipe);
        expect(resolved.image).toBe(CATALOG_ROOT + 'ingredients/' + id + '/images/cute-cel.webp');
        expect(resolved.emoji).toBeUndefined();
        found.add(id);
      }
    }
    expect([...found].sort()).toEqual([...newCatalogIds].sort());
  });

  it('keeps emoji for artwork not present in this batch', () => {
    for (const id of ['milk', 'bread', 'chile']) {
      const recipe = englishExamples.find(r => r.ingredients.some(i => i.id === id))!;
      const ingredient = recipe.ingredients.find(i => i.id === id)!;
      const resolved = resolveIngredient(ingredient, recipe);
      expect(resolved.image).toBeUndefined();
      expect(resolved.emoji).toBeTruthy();
    }
  });
});
