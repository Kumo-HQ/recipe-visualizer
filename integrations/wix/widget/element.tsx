import '@kumo-hq/recipe-visualizer/web-component';

// Wix registers the outer custom element. The shared package registers its own inner tag.
export default class WixRecipeWidget extends HTMLElement {
 static observedAttributes=['recipe-json'];
 private root=this.attachShadow({mode:'open'});
 connectedCallback(){this.render();}
 attributeChangedCallback(){if(this.isConnected)this.render();}
 private render(){
  const raw=this.getAttribute('recipe-json')||'';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const style=document.createElement('style');
  style.textContent=':host{display:block;min-width:0;max-width:100%;font:14px/1.5 system-ui,sans-serif}p{margin:8px;overflow-wrap:anywhere}recipe-visualizer{display:block;min-width:0;max-width:100%}';
  this.root.replaceChildren(style,status);
  if(!raw){status.textContent='Open Settings and paste Combined JSON from Recipe Visualizer Playground.';return;}
  try{
   if(new TextEncoder().encode(raw).length>1024*1024)throw Error('Recipe JSON exceeds 1 MB.');
   const data=JSON.parse(raw);
   if(!data||!data.recipe||typeof data.recipe!=='object'||Array.isArray(data.recipe)||!data.display||typeof data.display!=='object'||Array.isArray(data.display))throw Error('Expected combined recipe and display JSON.');
   const element=document.createElement('recipe-visualizer');
   element.recipe=data.recipe;
   element.display=data.display;
   status.textContent='';
   this.root.append(element);
  }catch(error){status.textContent='Unable to load recipe: '+(error instanceof Error?error.message:String(error));}
 }
}
