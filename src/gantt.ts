import {displaySchedule,overnightLabel} from './core';
import {setArtworkSource} from './catalog-source';
import {resolveStepArt} from './technique-catalog';
import type {ComputedRecipe} from './core';
import {formatQuantity,iconsEnabled,resolveTheme} from './schema';
import {resolveIngredient} from './ingredient-catalog';
import {markNode,bindInteraction,createInteraction} from './interaction';
import type {Interaction,InteractionOptions} from './interaction';
import {mountDetails} from './responsive-graph';
export type GanttLayout='inline'|'overview'|'lanes';

const CHIP_HEIGHT=34,CHIP_GAP=4;
export function packGanttChips(width:number,widths:number[]){
 let x=0,y=0;
 const chips=widths.map(value=>{
  const w=Math.min(width,Math.max(70,value));
  if(x>0&&x+w>width){x=0;y+=CHIP_HEIGHT+CHIP_GAP;}
  const chip={x,y,w,h:CHIP_HEIGHT};x+=w+CHIP_GAP;return chip;
 });
 return {chips,height:chips.length?y+CHIP_HEIGHT:0};
}
// Approximate SVG text width conservatively, including CJK labels.
const textWidth=(s:string)=>Array.from(s).reduce((w,c)=>w+(/[\u0000-\u00ff]/.test(c)?7:12),0);
function fitText(s:string,max:number){if(textWidth(s)<=max)return s;let value='';for(const c of s){if(textWidth(value+c+'…')>max)break;value+=c;}return value+'…';}

export function mountGantt(host:HTMLElement,m:ComputedRecipe,layout:GanttLayout='inline',interaction:Interaction=createInteraction(),options:InteractionOptions={}){
 const {actions:projected,hasBreaks}=displaySchedule(m),order=new Map(m.actions.map((a,i)=>[a.id,i]));
 const theme=resolveTheme(m.recipe),actions=[...projected].sort((a,b)=>a.start-b.start||order.get(a.id)!-order.get(b.id)!),ingredients=m.scaledIngredients.filter(i=>m.ingredientOrder.includes(i.id));
 const compact=(host.clientWidth||host.ownerDocument.defaultView?.innerWidth||800)<600;
 const total=Math.max(0,...actions.map(a=>a.end)),step=Math.max(1,Math.ceil(total/10)),scale=Math.max(5,Math.min(compact?18:36,(compact?360:650)/Math.max(total,1))),left=compact?190:220,w=Math.max(compact?300:420,total*scale+36),top=36,laneHeight=52,lanes=layout==='lanes'?ingredients.length:0;
 const showIngredients=iconsEnabled(m.recipe,'ingredient'),showActions=iconsEnabled(m.recipe,'action');
 const resolved=new Map(ingredients.map(i=>[i.id,{...resolveIngredient(i,m.recipe),quantity:formatQuantity(i.quantity)}]));
 const chipWidth=(i:typeof ingredients[number])=>{const d=resolved.get(i.id)!;return Math.max(textWidth(d.label),textWidth(d.quantity))+16+(showIngredients&&(d.image||d.emoji)?22:0);};
 let cursor=top+lanes*laneHeight;
 const rows=actions.map(a=>{
  const items=layout==='inline'?ingredients.filter(i=>a.direct.includes(i.id)):[];
  const packed=packGanttChips(left-12,items.map(chipWidth));
  const row={top:cursor,center:cursor+25,height:Math.max(56,48+packed.height+6),items,packed};cursor+=row.height;return row;
 });
 const h=cursor,chartWidth=left+w;
 const root=document.createElement('div');root.className='rv-gantt';root.style.cssText='overflow:auto;max-width:100%;position:relative';host.replaceChildren(root);
 const ingredient=(i:typeof ingredients[number])=>{const d=resolved.get(i.id)!,el=document.createElement('span');el.style.cssText='display:inline-flex;align-items:center;box-sizing:border-box;min-height:42px;max-width:100%;gap:7px;padding:6px 8px;border:1px solid '+theme.border+';border-radius:6px;background:'+theme.ingredient+';color:'+theme.text+';font-size:12px';if(showIngredients){if(d.image){const img=document.createElement('img');img.alt='';img.style.cssText='width:28px;height:28px;flex:0 0 28px;object-fit:contain';el.append(img);setArtworkSource(img,d.image,()=>{if(d.fallbackEmoji)img.replaceWith(document.createTextNode(d.fallbackEmoji));else img.remove();});}else if(d.emoji)el.append(d.emoji);}const name=document.createElement('span');name.textContent=d.label;name.style.overflowWrap='anywhere';el.append(name);if(d.quantity){const amount=document.createElement('span');amount.textContent=d.quantity;amount.style.cssText='border-left:1px solid '+theme.border+';padding-left:7px;margin-left:2px;white-space:nowrap';el.append(amount);}markNode(el,'ingredient',i.id,[i.id],d.label);return el;};
 if(layout==='overview'){const cards=document.createElement('div');cards.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px';ingredients.forEach(i=>cards.append(ingredient(i)));root.append(cards);}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('width',String(chartWidth));svg.setAttribute('height',String(h));svg.setAttribute('viewBox','0 0 '+chartWidth+' '+h);
 // Native width keeps labels legible on phones. The host scrolls horizontally instead of shrinking the chart.
 svg.style.cssText='display:block;width:100%;min-width:'+chartWidth+'px;height:auto;max-width:none;flex-shrink:0';root.append(svg);
 function shape<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>,parent:SVGElement=svg){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent.append(e);return e;}
 function label(x:number,y:number,value:string,parent:SVGElement=svg,fill='currentColor',size=12){const t=shape('text',{x,y,fill,'font-size':size},parent);t.textContent=value;return t;}
 function title(parent:SVGElement,value:string){shape('title',{},parent).textContent=value;}
 function artwork(parent:SVGElement,x:number,y:number,size:number,url?:string,emoji?:string,fallback?:string){
  const showEmoji=(value:string)=>label(x+1,y+size-2,value,parent,'currentColor',size-2);
  if(url){const img=shape('image',{x,y,width:size,height:size,preserveAspectRatio:'xMidYMid meet'},parent);setArtworkSource(img,url,()=>{img.remove();if(fallback&&parent.isConnected)showEmoji(fallback);});}
  else if(emoji)showEmoji(emoji);
 }
 function cardAt(i:typeof ingredients[number],xx:number,yy:number,ww:number,hh:number){
  const d=resolved.get(i.id)!,g=shape('g',{'data-gantt-chip':'true'});markNode(g,'ingredient',i.id,[i.id],d.label+(d.quantity?' '+d.quantity:''));title(g,d.label+(d.quantity?' · '+d.quantity:''));
  shape('rect',{x:xx,y:yy,width:ww,height:hh,rx:5,fill:theme.ingredient,stroke:theme.border},g);
  const hasArt=showIngredients&&!!(d.image||d.emoji),size=hh===CHIP_HEIGHT?18:26;
  if(hasArt)artwork(g,xx+5,yy+(hh-size)/2,size,d.image,d.emoji,d.fallbackEmoji);
  const tx=xx+7+(hasArt?size+5:0),available=xx+ww-tx-6;
  label(tx,yy+(d.quantity?14:hh/2+4),fitText(d.label,available),g,theme.text,11);
  if(d.quantity)label(tx,yy+hh-6,fitText(d.quantity,available),g,theme.text,11);
 }
 const x=(t:number)=>left+12+t*scale,y=(i:number)=>rows[i].center;
 if(hasBreaks)label(left+12,20,'Overnight breaks are not to scale',svg,'currentColor',11);
 if(!hasBreaks)for(let t=0;t<=total;t+=step){shape('line',{x1:x(t),x2:x(t),y1:top-8,y2:h,stroke:'currentColor',opacity:.12});label(x(t),20,t+'m');}
 for(let i=0;i<lanes;i++)shape('line',{x1:0,x2:chartWidth,y1:top+i*laneHeight,y2:top+i*laneHeight,stroke:'currentColor',opacity:.12});
 for(const row of rows)shape('line',{x1:0,x2:chartWidth,y1:row.top,y2:row.top,stroke:'currentColor',opacity:.12});
 if(layout==='lanes')ingredients.forEach((i,j)=>{const yy=top+j*laneHeight+laneHeight/2;cardAt(i,4,yy-21,left-12,42);actions.forEach((a,k)=>{if(!a.direct.includes(i.id))return;const p=shape('path',{d:'M'+x(a.start)+' '+yy+' V'+y(k),stroke:theme.palette[k%theme.palette.length],fill:'none','stroke-dasharray':'4 3'});p.setAttribute('data-recipe-edge',a.id);p.setAttribute('data-recipe-ingredients',JSON.stringify([i.id]));shape('circle',{cx:x(a.start),cy:yy,r:5,fill:theme.palette[k%theme.palette.length]});});});
 actions.forEach((a,i)=>a.after.forEach(id=>{const j=actions.findIndex(p=>p.id===id);if(j<0)return;const p=shape('path',{d:'M'+x(actions[j].end)+' '+y(j)+' H'+(x(a.start)-5)+' V'+y(i)+' H'+x(a.start),stroke:theme.palette[j%theme.palette.length],fill:'none','stroke-width':1.5});p.setAttribute('data-recipe-edge',a.id);p.setAttribute('data-recipe-from',id);p.setAttribute('data-recipe-ingredients',JSON.stringify(actions[j].ingredients));}));
 actions.forEach((a,i)=>{
  const row=rows[i],g=shape('g',{});markNode(g,'action',a.id,a.ingredients,a.label);title(g,a.label);
  const artX=showActions?42:5;
  // A row is one interactive action. Fill the gap between its label and bar so
  // hover/click works anywhere on the row, including narrow and zero-minute bars.
  // Ingredient chips start at row.top+48 and remain independently interactive.
  shape('rect',{x:0,y:row.top,width:chartWidth,height:44,fill:'transparent','pointer-events':'all'},g);
  label(artX,y(i)-7,fitText(a.rest?.label??a.label,left-artX-8),g);
  if(showActions)void resolveStepArt(a).then(items=>{if(!root.isConnected)return;const shown=items.slice(0,2);const size=shown.length===2?16:30;shown.forEach((item,j)=>artwork(g,4+j*(size+2),y(i)-size/2,size,item.url,item.emoji,item.fallbackEmoji));}).catch(()=>{});
  if(a.rest){g.setAttribute('data-recipe-rest','overnight');label(artX,y(i)+9,overnightLabel(a),g);}
  else if(a.duration>0)label(artX,y(i)+9,a.duration+' min',g);
  const color=theme.palette[order.get(a.id)!%theme.palette.length];
  if(a.span===0)shape('path',{d:'M'+x(a.start)+' '+(y(i)-9)+' l9 9 -9 9 -9 -9 z',fill:color},g);
  else{shape('rect',{x:x(a.start),y:y(i)-13,width:a.span*scale,height:26,rx:4,fill:a.rest&&!a.duration?'none':color,...(a.rest?{stroke:color,'stroke-width':2,'stroke-dasharray':a.duration?'none':'5 3'}:{})},g);if(!a.rest&&a.span*scale>35)label(x(a.start)+5,y(i)+4,a.duration+'m',g,'#fff');}
  row.items.forEach((v,j)=>{const c=row.packed.chips[j];cardAt(v,4+c.x,row.top+48+c.y,c.w,c.h);});
 });
 const unbind=bindInteraction(root,interaction,{dimOpacity:.55,...options,highlightScale:1,actions:m.actions});const details=mountDetails(host,m,interaction,options);
 const clearBackground=(event:MouseEvent)=>{if(event.target instanceof Element&&!event.target.closest('[data-recipe-kind]'))interaction.select(null);};
 root.addEventListener('click',clearBackground);
 return ()=>{root.removeEventListener('click',clearBackground);unbind();details.dispose();root.remove();};
}
