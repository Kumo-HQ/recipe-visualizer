/* global wp, KumoRecipeVisualizerWP */
(function(){
 const {createElement:h,useEffect,useRef,useState}=wp.element;
 const {registerBlockType}=wp.blocks;
 const {useBlockProps}=wp.blockEditor;
 const {Button,TextareaControl,ToggleControl,Notice}=wp.components;
 const {__}=wp.i18n;
 function Edit({attributes,setAttributes}){
  const blockProps=useBlockProps();
  const {recipeJSON='',displayJSON='{}',externalArtwork=false}=attributes;
  const [recipe,setRecipe]=useState(recipeJSON),[display,setDisplay]=useState(displayJSON);
  const [error,setError]=useState(''),[message,setMessage]=useState('');
  const preview=useRef(null);
  useEffect(()=>{setRecipe(recipeJSON);setDisplay(displayJSON);},[recipeJSON,displayJSON]);
  useEffect(()=>{
   const host=preview.current;
   if(!host||!recipeJSON)return;
   try{return KumoRecipeVisualizerWP.mount(host,recipeJSON,displayJSON,externalArtwork);}
   catch(e){host.textContent=String(e.message||e);}
  },[recipeJSON,displayJSON,externalArtwork]);
  function apply(recipeInput,displayInput){
   try{
    const data=KumoRecipeVisualizerWP.validateDocuments(recipeInput,displayInput);
    const r=JSON.stringify(data.recipe,null,2),d=JSON.stringify(data.display,null,2);
    setAttributes({recipeJSON:r,displayJSON:d});
    setRecipe(r);setDisplay(d);setError('');setMessage(__('Recipe saved to block. Update the post to publish.','recipe-visualizer'));
   }catch(e){setError(String(e.message||e));setMessage('');}
  }
  async function upload(event){
   const file=event.target.files?.[0];event.target.value='';
   if(!file)return;
   if(file.size>1024*1024){setError(__('Recipe JSON exceeds 1 MB.','recipe-visualizer'));return;}
   try{apply(await file.text(),display);}catch(e){setError(String(e.message||e));}
  }
  return h('div',blockProps,
   h('div',{className:'kumo-rv-editor'},
    h('label',null,__('Import combined or recipe JSON','recipe-visualizer'),h('input',{type:'file',accept:'.json,application/json',onChange:upload})),
    h(TextareaControl,{label:__('Recipe JSON','recipe-visualizer'),value:recipe,rows:6,onChange:setRecipe}),
    h(TextareaControl,{label:__('Display JSON','recipe-visualizer'),value:display,rows:4,onChange:setDisplay}),
    h(Button,{variant:'primary',onClick:()=>apply(recipe,display)},__('Apply JSON','recipe-visualizer')),
    error&&h(Notice,{status:'error',isDismissible:false},error),
    message&&h(Notice,{status:'success',isDismissible:true,onRemove:()=>setMessage('')},message),
    h(ToggleControl,{label:__('Allow external catalog and artwork requests','recipe-visualizer'),help:__('Off by default. Enabling this sends visitors’ browser requests to the public GitHub/jsDelivr cooking catalog and any custom artwork hosts in the recipe.','recipe-visualizer'),checked:externalArtwork,onChange:value=>setAttributes({externalArtwork:value})})
   ),
   h('div',{className:'kumo-rv-preview',ref:preview})
  );
 }
 registerBlockType('kumo-hq/recipe-visualizer',{
  apiVersion:3,title:__('Recipe Visualizer','recipe-visualizer'),category:'widgets',icon:'food',
  attributes:{recipeJSON:{type:'string',default:''},displayJSON:{type:'string',default:'{}'},externalArtwork:{type:'boolean',default:false}},
  edit:Edit,save:()=>null
 });
})();
