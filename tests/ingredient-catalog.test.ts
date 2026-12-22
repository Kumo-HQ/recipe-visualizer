import { describe, expect, it, vi } from 'vitest';
import { loadPublicCatalog } from '../src/catalog-preview';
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

  it('resolves milk, bread and chile powder through the public Catalog', async () => {
    const cases = [
      ['French Toast', 'milk', 'milk'],
      ['French Toast', 'bread', 'bread'],
      ['Basic Indian Tomato Gravy', 'chile', 'chile-powder'],
    ] as const;
    const paths = cases.map(([, , id]) => [id, 'ingredients/' + id + '/images/cute-cel.webp'] as const);
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({
      ingredients: paths.map(([id, path]) => ({id, images: {'cute-cel': path}})),
      techniques: [],
    })));
    try {
      const frenchToast = englishExamples.find(recipe => recipe.title === 'French Toast')!;
      const gravy = englishExamples.find(recipe => recipe.title === 'Basic Indian Tomato Gravy')!;
      await loadPublicCatalog({...frenchToast, ingredients: [...frenchToast.ingredients, ...gravy.ingredients].filter(i => cases.some(([, id]) => id === i.id)), actions: []});
      for (const [title, id, catalogId] of cases) {
        const recipe = englishExamples.find(r => r.title === title)!;
        const ingredient = recipe.ingredients.find(i => i.id === id)!;
        expect(ingredient.catalogId).toBe(catalogId);
        expect(ingredient.image?.source).not.toBe('emoji');
        const resolved = resolveIngredient(ingredient, recipe);
        expect(resolved.image).toBe(CATALOG_ROOT + 'ingredients/' + catalogId + '/images/cute-cel.webp');
        expect(resolved.emoji).toBeUndefined();
      }
    } finally { vi.unstubAllGlobals(); }
  });
});
