export interface ServingStepperOptions {value?:number;min?:number;max?:number;step?:number;onChange?:(value:number)=>void}
export function servingStepper(options:ServingStepperOptions={}){
 const {min=0.1,max=Infinity,step=1,onChange}=options;
 if(!Number.isFinite(min)||min<=0||max<min||!Number.isFinite(step)||step<=0)throw Error('Invalid serving stepper bounds');
 const element=document.createElement('div');element.className='rv-serving-stepper';element.setAttribute('role','group');element.setAttribute('aria-label','Servings');
 const label=document.createElement('span');label.textContent='Servings';label.className='rv-serving-label';
 const down=document.createElement('button'),up=document.createElement('button'),number=document.createElement('output');
 down.type=up.type='button';down.textContent='−';up.textContent='+';down.setAttribute('aria-label','Decrease servings');up.setAttribute('aria-label','Increase servings');number.setAttribute('aria-live','polite');
 const controls=document.createElement('div');controls.className='rv-serving-controls';controls.append(down,number,up);element.append(label,controls);
 Object.assign(element.style,{display:'inline-flex',flexDirection:'column',gap:'5px',font:'inherit',fontSize:'12px'});
 Object.assign(controls.style,{display:'flex',alignItems:'center',border:'1px solid var(--rv-stepper-border, #94a3b8)',borderRadius:'10px',overflow:'hidden',background:'var(--rv-stepper-bg, transparent)'});
 for(const b of [down,up])Object.assign(b.style,{font:'inherit',fontSize:'20px',width:'36px',height:'36px',margin:'0',padding:'0',border:'0',background:'transparent',color:'inherit',cursor:'pointer'});
 Object.assign(number.style,{minWidth:'36px',textAlign:'center',fontSize:'17px',fontWeight:'700',fontVariantNumeric:'tabular-nums',color:'var(--rv-stepper-value, currentColor)'});
 let value=1;
 function setValue(next:number,emit=false){if(!Number.isFinite(next))throw Error('Invalid serving size');const previous=value;value=Math.min(max,Math.max(min,Number(next.toPrecision(12))));number.value=String(value);down.disabled=value<=min;up.disabled=value>=max;down.style.opacity=down.disabled?'.35':'1';up.style.opacity=up.disabled?'.35':'1';if(emit&&value!==previous)onChange?.(value);}
 down.onclick=()=>setValue(value-step,true);up.onclick=()=>setValue(value+step,true);setValue(options.value??1);
 return {element,get value(){return value},setValue};
}
