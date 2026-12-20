import React,{useEffect,useState} from 'react';
import {widget} from '@wix/editor';
import {validateRecipe,validateDisplay} from '@kumo-hq/recipe-visualizer';

export default function Panel(){
 const [value,setValue]=useState('');
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(true);
 useEffect(()=>{
  let active=true;
  widget.getProp('recipe-json').then(raw=>{if(active){setValue(typeof raw==='string'?raw:'');setBusy(false);}},()=>{if(active){setStatus('Could not read widget settings. Reopen Settings to retry.');}});
  return ()=>{active=false;};
 },[]);
 async function save(){
  setBusy(true);setStatus('');
  try{
   if(new TextEncoder().encode(value).length>1024*1024)throw Error('Recipe JSON exceeds 1 MB.');
   if(value.trim()){
    const data=JSON.parse(value);
    if(!data||!data.recipe||!data.display)throw Error('Expected combined recipe and display JSON.');
    validateRecipe(data.recipe);validateDisplay(data.display);
   }
   await widget.setProp('recipe-json',value);
   if((await widget.getProp('recipe-json')||'')!==value)throw Error('Wix did not confirm the saved settings.');
   setStatus('Saved');
  }catch(error){setStatus(error instanceof Error?error.message:String(error));}
  finally{setBusy(false);}
 }
 return <div style={{display:'grid',gap:12,padding:16}}>
  <a href="https://kumo-hq.github.io/recipe-visualizer/playground/" target="_blank" rel="noreferrer">Open Recipe Visualizer Playground</a>
  <label htmlFor="recipe-json">Paste Combined JSON (recipe and display)</label>
  <textarea id="recipe-json" rows={10} value={value} disabled={busy} onChange={event=>setValue(event.target.value)} style={{width:'100%',boxSizing:'border-box'}}/>
  <button type="button" disabled={busy} onClick={()=>{void save();}}>Apply recipe</button>
  <p role="status">{status}</p>
 </div>;
}
