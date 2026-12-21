import {describe,expect,it} from 'vitest';
import {webComponentSourceSnippet} from './web-component-html';

describe('Web Component exports',()=>{
 it('generates short HTML with independent hosted recipe and display JSON',()=>{
  const html=webComponentSourceSnippet({url:'https://github.com/example/recipes/blob/main/lasagna.json'},{url:'https://example.com/view.json?v=1&lang=en'});
  expect(html).toContain('recipe-src="https://raw.githubusercontent.com/example/recipes/main/lasagna.json"');
  expect(html).toContain('display-src="https://example.com/view.json?v=1&amp;lang=en"');
  expect(html).not.toContain('data-recipe');
  expect(html).not.toContain('data-display');
  expect(html.length).toBeLessThan(3000);
 });
 it('keeps display settings inline when the recipe is remote',()=>{
  const html=webComponentSourceSnippet({url:'https://example.com/recipes/big.json'},{display:{view:'table'}});
  expect(html).toContain('recipe-src="https://example.com/recipes/big.json"');
  expect(html).toContain('data-display');
  expect(html).toContain('"view": "table"');
  expect(html).not.toContain('data-recipe');
 });
 it('rejects unsafe or credentialed recipe and display URLs',()=>{
  expect(()=>webComponentSourceSnippet({url:'javascript:alert(1)'},{display:{}})).toThrow('public HTTPS');
  expect(()=>webComponentSourceSnippet({url:'https://example.com/recipe.json'},{url:'https://user:pass@example.com/display.json'})).toThrow('public HTTPS');
 });
});
