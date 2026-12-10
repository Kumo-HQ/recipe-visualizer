import type {Recipe,Ingredient,Action} from './schema';
export function mountRecipeForm(host:HTMLElement,recipe:Recipe,onChange:(r:Recipe)=>void){
 const draft=structuredClone(recipe);
 const emit=()=>onChange(structuredClone(draft));
 const node=(tag:string,text?:string)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 function field(parent:HTMLElement,label:string,value:string,change:(v:string)=>void,choices?:string[],type='text'){
 const wrap=node('label',label);wrap.className='rv-form-field';let input:HTMLInputElement|HTMLSelectElement;
 if(choices){const select=document.createElement('select');for(const v of [...new Set([...choices,value])])select.add(new Option(v||'Default',v));input=select;}else{const el=document.createElement('input');el.type=type;input=el;}
 input.value=value;input.addEventListener('change',()=>{change(input.value);emit();});wrap.append(input);parent.append(wrap);return input;
 }
 function button(parent:HTMLElement,label:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{fn();emit();draw();};parent.append(b);}
 function group(title:string){const e=node('fieldset');e.append(node('legend',title));host.append(e);return e;}
 function unique(prefix:string,ids:string[]){let n=1;while(ids.includes(prefix+n))n++;return prefix+n;}
 function draw(){host.replaceChildren();
 const general=group('Recipe settings');field(general,'Title',draft.title,v=>draft.title=v);
 field(general,'Language',draft.locale??'en',v=>draft.locale=v,['en','zh-Hant','zh-Hans']);
 field(general,'Servings',draft.servings?.mode??'generic',v=>{draft.servings=v==='adjustable'?{mode:'adjustable',base:2}:{mode:'generic'};draw();},['generic','adjustable']);
 if(draft.servings?.mode==='adjustable')field(general,'Base servings',String(draft.servings.base),v=>draft.servings={mode:'adjustable',base:Number(v)},undefined,'number');
 field(general,'Ingredient images',draft.ingredientImages?.source??'catalog',v=>draft.ingredientImages={...draft.ingredientImages,source:v as 'catalog'|'emoji'|'none'},['catalog','emoji','none']);
 field(general,'Artwork style',draft.ingredientImages?.style??'cute-cel',v=>draft.ingredientImages={...draft.ingredientImages,style:v});
 field(general,'Ingredient details',String(draft.ingredientDetails?.enabled!==false),v=>draft.ingredientDetails={...draft.ingredientDetails,enabled:v==='true'},['true','false']);
 field(general,'Nutrition details',String(draft.ingredientDetails?.showNutrition!==false),v=>draft.ingredientDetails={...draft.ingredientDetails,showNutrition:v==='true'},['true','false']);
 const ingredients=group('Ingredients');
 for(const i of draft.ingredients){const card=node('fieldset');card.append(node('legend',i.label||i.id));ingredients.append(card);
 field(card,'Label',i.label,v=>i.label=v);field(card,'Catalog ID',i.catalogId??'',v=>{if(v)i.catalogId=v;else delete i.catalogId;});
 for(const lang of ['en','zh-Hant','zh-Hans'])field(card,'Label override · '+lang,i.translations?.[lang]??'',v=>{i.translations={...i.translations};if(v)i.translations[lang]=v;else delete i.translations[lang];});
 const q=i.quantity;const kind=q===undefined?'none':typeof q==='object'&&'amount'in q?'numeric':'text';
 field(card,'Quantity type',kind,v=>{i.quantity=v==='numeric'?{amount:1,unit:'g'}:v==='text'?'To taste':undefined;draw();},['numeric','text','none']);
 if(typeof q==='object'&&'amount'in q){field(card,'Amount',String(q.amount),v=>q.amount=Number(v),undefined,'number');field(card,'Unit',q.unit,v=>q.unit=v);field(card,'Scaling',q.scaling??'linear',v=>q.scaling=v as 'linear'|'fixed',['linear','fixed']);}
 else if(q!==undefined)field(card,'Quantity',typeof q==='string'?q:q.text,v=>i.quantity=v);
 field(card,'Image source',i.image?.source??'',v=>{if(v)i.image={...i.image,source:v as 'catalog'|'emoji'|'url'|'none'};else if(i.image)delete i.image.source;draw();},['','catalog','emoji','url','none']);
 if(i.image?.source==='url'||i.image?.source==='emoji')field(card,'Image value',i.image.value??'',v=>{i.image={...i.image,value:v};});
 if(i.image?.source==='catalog')field(card,'Style override',i.image.style??'',v=>{if(v)i.image={...i.image,style:v};else if(i.image)delete i.image.style;});
 button(card,'Remove ingredient',()=>{draft.ingredients=draft.ingredients.filter(x=>x!==i);for(const a of draft.actions)a.uses=a.uses.filter(id=>id!==i.id);});
 }
 button(ingredients,'Add ingredient',()=>draft.ingredients.push({id:unique('ingredient-',draft.ingredients.map(i=>i.id)),label:'New ingredient',quantity:{amount:1,unit:'g'}}));
 const steps=group('Cooking steps');
 for(const a of draft.actions){const card=node('fieldset');card.append(node('legend',a.label||a.id));steps.append(card);
 field(card,'Label',a.label,v=>a.label=v);field(card,'Duration (minutes)',String(a.duration),v=>a.duration=Number(v),undefined,'number');field(card,'Note',a.note??'',v=>a.note=v);
 const checks=(label:string,items:{id:string;label:string}[],selected:string[],change:(ids:string[])=>void)=>{const section=node('div');section.append(node('strong',label));for(const item of items){const l=node('label');l.className='rv-form-check';const c=document.createElement('input');c.type='checkbox';c.checked=selected.includes(item.id);c.onchange=()=>{const ids=Array.from(section.querySelectorAll<HTMLInputElement>('input:checked')).map(x=>x.value);change(ids);emit();};c.value=item.id;l.append(c,document.createTextNode(item.label));section.append(l);}card.append(section);};
 checks('Uses ingredients',draft.ingredients,a.uses,v=>a.uses=v);checks('After steps',draft.actions.filter(x=>x!==a),a.after,v=>a.after=v);
 button(card,'Remove step',()=>{draft.actions=draft.actions.filter(x=>x!==a);for(const x of draft.actions)x.after=x.after.filter(id=>id!==a.id);if(draft.final===a.id)draft.final=draft.actions.at(-1)?.id??'';});
 }
 button(steps,'Add step',()=>{const id=unique('step-',draft.actions.map(a=>a.id));draft.actions.push({id,label:'New step',duration:5,uses:[],after:draft.final?[draft.final]:[]});draft.final=id;});
 const final=group('Final step');field(final,'Final action',draft.final,v=>draft.final=v,draft.actions.map(a=>a.id));
 }
 draw();
}
