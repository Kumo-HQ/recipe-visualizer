import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecipeController, embedIconControls } from '../src/library';

const recipe = { title: 'Example', ingredients: [], actions: [], final: 'serve' };

afterEach(() => vi.unstubAllGlobals());

describe('embed icon controls', () => {
  it.each(['', 'iconControls=false', 'iconControls=1', 'icons=steps'])(
    'does not create a toolbar without explicit opt-in (%s)',
    query => {
      const createElement = vi.fn();
      vi.stubGlobal('document', { createElement });
      const controller = createRecipeController(recipe);
      expect(embedIconControls(controller)).toBeNull();
      expect(embedIconControls(controller, new URLSearchParams(query))).toBeNull();
      expect(createElement).not.toHaveBeenCalled();
      expect(controller.state.icons).toBe('all');
    },
  );

  it('mounts the four buttons when explicitly enabled and keeps the selected icon mode', () => {
    const nodes = Array.from({ length: 5 }, () => ({
      className: '',
      textContent: '',
      style: {},
      setAttribute: vi.fn(),
      append: vi.fn(),
    }));
    const [element, ...buttons] = nodes;
    const createElement = vi.fn(() => nodes.shift());
    vi.stubGlobal('document', { createElement });
    const controller = createRecipeController(recipe, { icons: 'steps' });
    const control = embedIconControls(controller, new URLSearchParams('iconControls=true'));
    expect(control?.element).toBe(element);
    expect(buttons.map(button => button.textContent)).toEqual(['All', 'Ingredients', 'Steps', 'None']);
    expect(buttons[2].setAttribute).toHaveBeenCalledWith('aria-pressed', 'true');
    control?.dispose();
  });
});
