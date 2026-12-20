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
   // The editor can render the update before getProp reflects it.
   const expected=value.replaceAll('\r\n','\n');
   for(let attempt=0;attempt<5;attempt++){
    if(attempt>0)await new Promise(resolve=>setTimeout(resolve,200));
    const saved=await widget.getProp('recipe-json');
    const actual=typeof saved==='string'?saved.replaceAll('\r\n','\n'):saved==null?'':undefined;
    if(actual===expected){
     setStatus('Applied. Save the site to keep changes.');
     return;
    }
   }
   setStatus('Recipe sent to Wix. Save the site and reopen Settings to verify.');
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
