import {it,expect} from 'vitest';
import {createInteraction} from '../src/interaction';
it('pins, previews and unpins back to hover',()=>{const c=createInteraction();const a={kind:'ingredient',id:'a'} as const,b={kind:'ingredient',id:'b'} as const;c.preview(a);expect(c.selection).toEqual(a);c.toggle(a);c.preview(b);expect(c.selection).toEqual(a);c.preview(a);c.toggle(a);expect(c.pinned).toBeNull();expect(c.selection).toEqual(a);c.preview(null);expect(c.selection).toBeNull();});
