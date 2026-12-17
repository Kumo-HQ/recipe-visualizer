import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecipeController, embedIconControls, viewSwitcher } from '../src/library';

const recipe = { title: 'Example', ingredients: [], actions: [], final: 'serve' };

afterEach(() => vi.unstubAllGlobals());

it('orders the shared view buttons Graph, Gantt, Table without changing the initial view', () => {
  const nodes=Array.from({length:4},()=>({textContent:'',type:'',style:{},setAttribute:vi.fn(),append:vi.fn(),onclick:()=>{}}));
  const [, ...buttons]=nodes;
  vi.stubGlobal('document',{createElement:vi.fn(()=>nodes.shift())});
  const c=createRecipeController(recipe,{view:'table'});
  const controls=viewSwitcher(c);
  expect(buttons.map(b=>b.textContent)).toEqual(['Graph','Gantt','Table']);
  expect(buttons[2].setAttribute).toHaveBeenCalledWith('aria-pressed','true');
  buttons[0].onclick();
  expect(c.state).toMatchObject({view:'graph',graphLayout:'timeline'});
  controls.dispose();
});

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
