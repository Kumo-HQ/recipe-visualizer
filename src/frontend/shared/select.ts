import './select.css';

interface SelectOptions {
 /** Optional visual preview, used in both the trigger and each option. */
 preview?:(option:HTMLOptionElement,selected:boolean)=>HTMLElement;
 label?:string;
}
export function enhanceSelect(select:HTMLSelectElement,options:SelectOptions={}){
 const wrapper=document.createElement('div');wrapper.className='rv-select';select.before(wrapper);wrapper.append(select);select.hidden=true;
 const label=options.label??select.getAttribute('aria-label')??(select.id==='examples'?'Example recipe':select.labels?.[0]?.firstChild?.textContent?.trim()||'Select option');
 const trigger=document.createElement('button');trigger.type='button';trigger.className='rv-select-trigger';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-label',label);
 const menu=document.createElement('div');menu.className='rv-select-menu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',label);menu.hidden=true;wrapper.append(trigger,menu);
 function content(host:HTMLElement,option:HTMLOptionElement|undefined,selected:boolean){
  const name=document.createElement('span');name.className='rv-select-label';name.textContent=option?.text??'Choose';host.replaceChildren(name);
  if(option&&options.preview){const preview=options.preview(option,selected);preview.classList.add('rv-select-preview');preview.setAttribute('aria-hidden','true');host.append(preview);}
 }
 const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');};
 let renderedOptions:HTMLOptionElement[]=[];
 const sync=()=>{
  const current=Array.from(select.options);
  // Catalog-backed selects may add or rename options after mounting.
  if(current.length!==renderedOptions.length||current.some((option,i)=>option!==renderedOptions[i])){
   renderedOptions=current;
   menu.replaceChildren(...current.map(option=>{
    const b=document.createElement('button');b.type='button';b.setAttribute('role','option');
    b.onclick=()=>{if(b.disabled)return;select.selectedIndex=option.index;sync();close();trigger.focus();select.dispatchEvent(new Event('change',{bubbles:true}));};
    return b;
   }));
  }
  const selected=select.selectedOptions[0];content(trigger,selected,true);trigger.disabled=select.disabled;
  if(options.preview)trigger.setAttribute('aria-label',label+(selected?': '+selected.text:''));
  Array.from(menu.children).forEach((b,i)=>{
   const option=current[i];content(b as HTMLElement,option,false);b.setAttribute('aria-selected',String(i===select.selectedIndex));(b as HTMLButtonElement).disabled=select.disabled||option.disabled;
  });
  if(select.disabled)close();
 };
 const enabled=()=>Array.from(menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
 const open=()=>{if(trigger.disabled)return;menu.hidden=false;trigger.setAttribute('aria-expanded','true');const buttons=enabled();(buttons.find(b=>b.getAttribute('aria-selected')==='true')??buttons[0])?.focus({preventScroll:true});};
 trigger.onclick=()=>{if(!menu.hidden){close();return;}open();};
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();close();trigger.focus();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(menu.hidden){open();return;}const items=enabled();if(!items.length)return;const i=items.indexOf(document.activeElement as HTMLButtonElement);items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();}});
 document.addEventListener('pointerdown',e=>{if(!wrapper.contains(e.target as Node))close();});wrapper.addEventListener('focusout',e=>{if(e.relatedTarget instanceof Node&&!wrapper.contains(e.relatedTarget))close();});select.addEventListener('change',sync);
 new MutationObserver(sync).observe(select,{attributes:true,attributeFilter:['disabled','label','selected','value'],childList:true,characterData:true,subtree:true});
 sync();return {element:wrapper,trigger,refresh:sync};
}
