import {expect,it} from 'vitest';
import {fitGraphLabel,wrapGraphLabel} from '../src/graph-label';
it('fits Chinese ingredient labels by visible width instead of code-unit count',()=>{
 const label='生粉（種類未註明，可用粟粉作參考）';
 const fitted=fitGraphLabel(label,120,13);
 expect(fitted).toBe('生粉（種類未註明…');
 expect(fitGraphLabel('烏冬',120,13)).toBe('烏冬');
});
it('keeps Unicode grapheme clusters intact and truncates only the end',()=>{
 expect(fitGraphLabel('👩🏽‍🍳料理',26,13)).toBe('👩🏽‍🍳…');
 expect(fitGraphLabel('e\u0301e\u0301e\u0301',26,13)).toBe('e\u0301…');
 expect(wrapGraphLabel('生粉種類未註明可用粟粉作參考',56,12,2)).toEqual(['生粉種類','未註明…']);
});
it('wraps English at word boundaries and retains the full overnight label',()=>{
 expect(wrapGraphLabel('Coat chicken with flour',95,12,3)).toEqual(['Coat chicken','with flour']);
 expect(fitGraphLabel('Overnight · ≥ 8 h',120,11)).toBe('Overnight · ≥ 8 h');
});
