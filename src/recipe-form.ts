import {resolveTheme,themePresets,type ThemePreset} from './schema';
import type {Recipe} from './schema';
import {resolveIngredient} from './ingredient-catalog';
import {formatQuantity} from './schema';
import {enhanceSelect} from './frontend/shared/select';
export function mountRecipeForm(host:HTMLElement,recipe:Recipe,onChange:(r:Recipe)=>void){
 const draft=structuredClone(recipe);
 type CatalogEntry={id:string;name:string;translations?:Record<string,string>;images?:Record<string,string>};
 let catalog:{ingredients?:CatalogEntry[];techniques?:CatalogEntry[]}={};
 const root='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/main/';
 const pickers: (()=>void)[]=[];
 function picker(parent:HTMLElement,kind:'ingredients'|'techniques',choose:(entry:CatalogEntry)=>void){const wrap=document.createElement('div');const search=document.createElement('input');search.type='search';search.placeholder='Search '+kind+' catalog';search.setAttribute('aria-label',search.placeholder);const results=document.createElement('div');results.style.cssText='max-height:180px;overflow:auto';wrap.append(search,results);parent.append(wrap);const update=()=>{results.replaceChildren();const q=search.value.trim().toLowerCase();if(!q)return;for(const e of (catalog[kind]??[]).filter(e=>[e.id,e.name,...Object.values(e.translations??{})].some(v=>v.toLowerCase().includes(q))).slice(0,15)){const b=document.createElement('button');b.type='button';b.style.cssText='display:flex;align-items:center;gap:8px;width:100%;text-align:left';const p=e.images?.['cute-cel'];if(p&&p.startsWith(kind+'/')&&!p.includes('..')){const img=document.createElement('img');img.src=root+p;img.alt='';img.style.cssText='width:32px;height:32px;object-fit:contain;flex:none';b.append(img);}b.append(document.createTextNode(e.translations?.[draft.locale??'en']??e.name));b.onclick=()=>{choose(e);emit();draw();};results.append(b);}};search.oninput=update;pickers.push(update);}
 void fetch(root+'index.json').then(r=>r.ok?r.json():{}).then(v=>{catalog=v;pickers.forEach(fn=>fn());}).catch(()=>{});
 const emit=()=>{const sinks=draft.actions.filter(a=>!draft.actions.some(b=>b.after.includes(a.id)));if(sinks.length===1)draft.final=sinks[0].id;onChange(structuredClone(draft));refreshSummaries();};
 function refreshSummaries(){for(const card of Array.from(host.querySelectorAll<HTMLElement>('[data-ingredient-card]'))){const i=draft.ingredients.find(x=>x.id===card.dataset.ingredientCard);if(!i)continue;const d=resolveIngredient(i,draft);const summary=card.querySelector('summary')!;const art=summary.querySelector<HTMLElement>('.rv-ingredient-art')!;art.hidden=!d.image&&!d.emoji;art.replaceChildren();if(d.image){const img=document.createElement('img');img.src=d.image;img.alt='';art.append(img);}else art.textContent=d.emoji??'';summary.querySelector('strong')!.textContent=d.label;summary.querySelector('small')!.textContent=formatQuantity(i.quantity)||'Amount not specified';}for(const card of Array.from(host.querySelectorAll<HTMLElement>('[data-step-card]'))){const a=draft.actions.find(x=>x.id===card.dataset.stepCard);if(a)card.querySelector('summary')!.textContent=a.label+' · '+a.duration+' min'+(a.id===draft.final?' · Final':'');}}
 const node=(tag:string,text?:string)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 function field(parent:HTMLElement,label:string,value:string,change:(v:string)=>void,choices?:string[],type='text'){
 const wrap=node('label',label);wrap.className='rv-form-field';let input:HTMLInputElement|HTMLSelectElement;
 if(choices){const select=document.createElement('select');for(const v of [...new Set([...choices,value])])select.add(new Option(({catalog:'Illustrated icons',emoji:'Emoji',none:'None',generic:'Fixed servings',adjustable:'Adjustable servings',true:'Show',false:'Hide',numeric:'Amount and unit',text:'Free text',linear:'Scale with servings',fixed:'Keep fixed',url:'Custom image',en:'English','zh-Hant':'繁體中文','zh-Hans':'简体中文'} as Record<string,string>)[v]??(v||'Inherit recipe setting'),v));input=select;}else{const el=document.createElement('input');el.type=type;input=el;}
 input.value=value;input.addEventListener(choices?'change':'input',()=>{change(input.value);emit();});wrap.append(input);parent.append(wrap);if(input instanceof HTMLSelectElement){input.setAttribute('aria-label',label);enhanceSelect(input);}return input;
 }
 function button(parent:HTMLElement,label:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{fn();emit();draw();};parent.append(b);}
 function group(title:string){const e=node('section');e.className='rv-form-section';e.append(node('h3',title));host.append(e);return e;}
 function unique(prefix:string,ids:string[]){let n=1;while(ids.includes(prefix+n))n++;return prefix+n;}
 function draw(){const opened=new Set(Array.from(host.querySelectorAll<HTMLDetailsElement>('details[open]')).map(x=>x.dataset.ingredientCard??x.dataset.stepCard??''));host.replaceChildren();pickers.length=0;
 const appearance=group('Visualization theme');field(appearance,'Preset',draft.theme?.preset??'default',v=>{draft.theme=v==='default'?undefined:{preset:v as ThemePreset};},[...themePresets]);for(const key of ['action','ingredient','final','text','border'] as const)field(appearance,key[0].toUpperCase()+key.slice(1),resolveTheme(draft)[key],v=>{draft.theme={...draft.theme,colors:{...draft.theme?.colors,[key]:v}};},undefined,'color');field(appearance,'Step colors (comma separated)',resolveTheme(draft).palette.join(', '),v=>{draft.theme={...draft.theme,colors:{...draft.theme?.colors,palette:v.split(',').map(x=>x.trim())}};});
 const general=group('Recipe settings');field(general,'Title',draft.title,v=>draft.title=v);
 field(general,'Language',draft.locale??'en',v=>draft.locale=v,['en','zh-Hant','zh-Hans']);
 field(general,'Servings',draft.servings?.mode??'generic',v=>{draft.servings=v==='adjustable'?{mode:'adjustable',base:2}:{mode:'generic'};draw();},['generic','adjustable']);
 if(draft.servings?.mode==='adjustable')field(general,'Base servings',String(draft.servings.base),v=>draft.servings={mode:'adjustable',base:Number(v)},undefined,'number');
 field(general,'Icon visibility',draft.iconMode??(draft.showIcons===false?'none':'all'),v=>{draft.iconMode=v as 'all'|'ingredients'|'steps'|'none';},['all','ingredients','steps','none']);
 field(general,'Ingredient images',draft.ingredientImages?.source??'catalog',v=>draft.ingredientImages={...draft.ingredientImages,source:v as 'catalog'|'emoji'|'none'},['catalog','emoji','none']);
 field(general,'Artwork style',draft.ingredientImages?.style??'cute-cel',v=>draft.ingredientImages={...draft.ingredientImages,style:v});
 field(general,'Ingredient details',String(draft.ingredientDetails?.enabled!==false),v=>draft.ingredientDetails={...draft.ingredientDetails,enabled:v==='true'},['true','false']);
 field(general,'Nutrition details',String(draft.ingredientDetails?.showNutrition!==false),v=>draft.ingredientDetails={...draft.ingredientDetails,showNutrition:v==='true'},['true','false']);
 const ingredients=group('Ingredients');
 for(const i of draft.ingredients){const card=node('details');card.className='rv-ingredient-card';card.dataset.ingredientCard=i.id;card.setAttribute('data-ingredient-card',i.id);if(opened.has(i.id))card.setAttribute('open','');const summary=node('summary');const resolved=resolveIngredient(i,draft);const art=node('span');art.className='rv-ingredient-art';if(resolved.image){const img=document.createElement('img');img.src=resolved.image;img.alt='';art.append(img);}else art.textContent=resolved.emoji??'＋';const info=node('span');info.append(node('strong',resolved.label),node('small',formatQuantity(i.quantity)||'Amount not specified'));summary.append(art,info);card.append(summary);ingredients.append(card);const body=node('div');body.className='rv-card-body';card.append(body);
 picker(body,'ingredients',e=>{i.catalogId=e.id;i.label=e.name;});field(body,'Label',i.label,v=>i.label=v);const advanced=node('details');advanced.className='rv-advanced';advanced.append(node('summary','Advanced customization'));body.append(advanced);field(advanced,'Catalog ID',i.catalogId??'',v=>{if(v)i.catalogId=v;else delete i.catalogId;});
 for(const lang of ['en','zh-Hant','zh-Hans'])field(advanced,'Label override · '+lang,i.translations?.[lang]??'',v=>{i.translations={...i.translations};if(v)i.translations[lang]=v;else delete i.translations[lang];});
 const q=i.quantity;const kind=q===undefined?'none':typeof q==='object'&&'amount'in q?'numeric':'text';
 field(body,'Quantity type',kind,v=>{i.quantity=v==='numeric'?{amount:1,unit:'g'}:v==='text'?'To taste':undefined;draw();},['numeric','text','none']);
 if(typeof q==='object'&&'amount'in q){field(body,'Amount',String(q.amount),v=>q.amount=Number(v),undefined,'number');field(body,'Unit',q.unit,v=>q.unit=v);field(advanced,'Scaling',q.scaling??'linear',v=>q.scaling=v as 'linear'|'fixed',['linear','fixed']);}
 else if(q!==undefined)field(body,'Quantity',typeof q==='string'?q:q.text,v=>i.quantity=v);
 field(body,'Image source',i.image?.source??'',v=>{if(v)i.image={...i.image,source:v as 'catalog'|'emoji'|'url'|'none'};else if(i.image)delete i.image.source;draw();},['','catalog','emoji','url','none']);
 if(i.image?.source==='url'||i.image?.source==='emoji')field(body,'Image value',i.image.value??'',v=>{i.image={...i.image,value:v};});
 if(i.image?.source==='catalog')field(advanced,'Style override',i.image.style??'',v=>{if(v)i.image={...i.image,style:v};else if(i.image)delete i.image.style;});
 button(body,'Remove ingredient',()=>{draft.ingredients=draft.ingredients.filter(x=>x!==i);for(const a of draft.actions)a.uses=a.uses.filter(id=>id!==i.id);});
 }
 button(ingredients,'Add ingredient',()=>draft.ingredients.push({id:unique('ingredient-',draft.ingredients.map(i=>i.id)),label:'New ingredient',quantity:{amount:1,unit:'g'}}));
 const steps=group('Cooking steps');
 for(const a of draft.actions){const card=node('details');card.className='rv-step-card';card.dataset.stepCard=a.id;if(opened.has(a.id))card.setAttribute('open','');card.append(node('summary',a.label+' · '+a.duration+' min'));steps.append(card);const body=node('div');body.className='rv-card-body';card.append(body);
 field(body,'Label',a.label,v=>a.label=v);field(body,'Duration (minutes)',String(a.duration),v=>a.duration=Number(v),undefined,'number');field(body,'Note',a.note??'',v=>a.note=v);field(body,'Instructions',a.instructions??'',v=>a.instructions=v);picker(body,'techniques',e=>{a.techniques=[...new Set([...(a.techniques??[]),e.id])];});field(body,'Technique IDs (comma separated)',(a.techniques??[]).join(', '),v=>{a.techniques=[...new Set(v.split(',').map(x=>x.trim()).filter(Boolean))];});
 field(body,'Step image source',a.image?.source??'catalog',v=>{a.image={...a.image,source:v as 'catalog'|'emoji'|'url'|'none'};draw();},['catalog','emoji','url','none']);
 if(a.image?.source==='url'||a.image?.source==='emoji')field(body,'Step image value',a.image.value??'',v=>{a.image={...a.image,value:v};});
 const checks=(label:string,items:{id:string;label:string}[],selected:string[],change:(ids:string[])=>void)=>{const section=node('div');section.append(node('strong',label));for(const item of items){const l=node('label');l.className='rv-form-check';const c=document.createElement('input');c.type='checkbox';c.checked=selected.includes(item.id);c.onchange=()=>{const ids=Array.from(section.querySelectorAll<HTMLInputElement>('input:checked')).map(x=>x.value);change(ids);emit();};c.value=item.id;l.append(c,document.createTextNode(item.label));section.append(l);}body.append(section);};
 checks('Uses ingredients',draft.ingredients,a.uses,v=>a.uses=v);checks('After steps',draft.actions.filter(x=>x!==a),a.after,v=>a.after=v);
 button(body,'Remove step',()=>{draft.actions=draft.actions.filter(x=>x!==a);for(const x of draft.actions)x.after=x.after.filter(id=>id!==a.id);if(draft.final===a.id)draft.final=draft.actions.at(-1)?.id??'';});
 }
 button(steps,'Add step',()=>{const id=unique('step-',draft.actions.map(a=>a.id));draft.actions.push({id,label:'New step',duration:5,uses:[],after:draft.final?[draft.final]:[]});draft.final=id;});
 host.append(ingredients);refreshSummaries();
 }
 draw();
}
