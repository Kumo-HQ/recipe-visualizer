import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {start, viewerLink} from './src/app.mjs';
const valid='https://kumo-hq.github.io/recipe-visualizer/embed/?src=https%3A%2F%2Fexample.com%2Frecipe.json';
function fixture() {
  function el(){return {hidden:true,didFocus:false,events:{}, addEventListener(key,cb){this.events[key]=cb;}, setAttribute(k,v){this[k]=v;}, replaceChildren(...children){this.children=children;}, focus(){this.didFocus=true;}};}
  const map=Object.fromEntries(['status','configuration','url','save','cancel','recipe'].map(k=>['#'+k,el()]));
  return {map, doc:{querySelector:k=>map[k], createElement:name=>({...el(),name})}};
}
test('URL validation fixes frame origin and path and requires external public HTTPS JSON',()=>{
  assert.equal(viewerLink(valid),valid);
  for(const bad of [valid.replace('github.io','github.io.evil.example'),valid.replace('/embed/','/playground/'),valid.replace('https%3A','http%3A'),valid+'#recipe=abcd',valid+'&displaySrc=javascript:alert(1)',valid+'&long='+'a'.repeat(8192)]) assert.equal(viewerLink(bad),null);
});
test('view inserts a restricted frame and links to the validated viewer',async()=>{
  const {map,doc}=fixture();
  await start(doc,{getContext:async()=>({extension:{config:{recipeUrl:valid}}})},{open:async()=>{}});
  const [frame,link]=map['#recipe'].children;
  assert.equal(frame.src,valid);
  assert.equal(frame.referrerPolicy,'no-referrer');
  assert.match(frame.sandbox,/allow-scripts/);
  assert.equal(link.href,valid);
});
test('config loads existing value; rejects bad links and saves only validated URL',async()=>{
  const {map,doc}=fixture();let saved,closed=false;
  await start(doc,{getContext:async()=>({extension:{config:{recipeUrl:valid},macro:{isConfiguring:true}}}),submit:async p=>{saved=p;},close:async()=>{closed=true;}},{});
  assert.equal(map['#configuration'].hidden,false);
  const submit=map['#configuration'].events.submit;
  map['#url'].value='https://example.com';
  await submit({preventDefault(){}});
  assert.equal(saved,undefined);
  assert.equal(map['#url'].didFocus,true);
  map['#url'].value=valid;
  await submit({preventDefault(){}});
  assert.deepEqual(saved,{config:{recipeUrl:valid}});
  map['#cancel'].events.click();
  assert.equal(closed,true);
});
