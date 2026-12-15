import {afterEach,describe,expect,it,vi} from 'vitest';
import {resolveStepArt} from '../src/technique-catalog';
import {MAIN_ROOT} from '../src/catalog-source';
import type {Action} from '../src/schema';
const action:Action={id:'cook',label:'Cook noodles',duration:5,uses:[],after:[],techniques:['boil','drain']};
afterEach(()=>vi.unstubAllGlobals());
describe('technique artwork without metadata requests',()=>{
 it('resolves canonical catalog artwork without any fetch call',async()=>{
  const fetchMock=vi.fn().mockRejectedValue(new Error('Blocked JSON request'));
  vi.stubGlobal('fetch',fetchMock);
  expect(await resolveStepArt(action)).toEqual([
   {label:'boil',url:MAIN_ROOT+'techniques/boil/images/cute-cel.webp',fallbackEmoji:'🍲'},
   {label:'drain',url:MAIN_ROOT+'techniques/drain/images/cute-cel.webp',fallbackEmoji:'🥣'}
  ]);
  expect(fetchMock).not.toHaveBeenCalled();
 });
 it('preserves source overrides and opt-out',async()=>{
  expect(await resolveStepArt({...action,image:{source:'emoji',value:'🍜'}})).toEqual([{emoji:'🍜',label:action.label}]);
  expect(await resolveStepArt({...action,image:{source:'none'}})).toEqual([]);
  expect((await resolveStepArt({...action,image:{fallback:'none'}}))[0].fallbackEmoji).toBeUndefined();
 });
 it('rejects invalid ids and never constructs path traversal URLs',async()=>{
  expect(await resolveStepArt({...action,techniques:['../bad']})).toEqual([]);
  expect(await resolveStepArt({...action,image:{style:'../bad'}})).toEqual([{emoji:'🍲',label:'boil'},{emoji:'🥣',label:'drain'}]);
 });
});
