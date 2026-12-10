import './select.css';
export function enhanceSelect(select:HTMLSelectElement){
 const wrapper=document.createElement('div');wrapper.className='rv-select';select.before(wrapper);wrapper.append(select);select.hidden=true;
 const trigger=document.createElement('button');trigger.type='button';trigger.className='rv-select-trigger';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-label',select.id==='examples'?'Example recipe':'Interaction mode');
 const menu=document.createElement('div');menu.className='rv-select-menu';menu.setAttribute('role','listbox');menu.hidden=true;wrapper.append(trigger,menu);
 const sync=()=>{trigger.textContent=select.selectedOptions[0]?.text??'Choose';Array.from(menu.children).forEach((b,i)=>b.setAttribute('aria-selected',String(i===select.selectedIndex)));};
 const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');};
 Array.from(select.options).forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.textContent=option.text;b.onclick=()=>{select.selectedIndex=i;sync();close();trigger.focus();select.dispatchEvent(new Event('change',{bubbles:true}));};menu.append(b);});
 trigger.onclick=()=>{if(!menu.hidden){close();return;}menu.hidden=false;trigger.setAttribute('aria-expanded','true');(menu.children[select.selectedIndex] as HTMLElement)?.focus({preventScroll:true});};
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(menu.hidden){trigger.click();return;}const items=Array.from(menu.children) as HTMLElement[];const i=items.indexOf(document.activeElement as HTMLElement);items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();}});
 document.addEventListener('pointerdown',e=>{if(!wrapper.contains(e.target as Node))close();});wrapper.addEventListener('focusout',e=>{if(e.relatedTarget instanceof Node&&!wrapper.contains(e.relatedTarget))close();});select.addEventListener('change',sync);sync();
}
