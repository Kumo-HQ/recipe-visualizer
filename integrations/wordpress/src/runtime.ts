import {createRecipeController,mountRecipeControls,mountRecipeView} from '../../../src/library';
import {parseDocuments,runtimeDocuments} from './document';
import '../../../src/table.css';

export function validateDocuments(recipeText:string,displayText?:string){return parseDocuments(recipeText,displayText);}
export function mount(host:HTMLElement,recipeText:string,displayText:string,externalArtwork=false){
 host.replaceChildren();
 const {recipe,display}=parseDocuments(recipeText,displayText);
 const doc=runtimeDocuments(recipe,display,externalArtwork);
 const controller=createRecipeController(doc.recipe,doc.display);
 host.dataset.kumoRvScheme=display.colorScheme??'auto';
 const toolbar=document.createElement('div');toolbar.className='kumo-rv-toolbar';
 const view=document.createElement('div');view.className='kumo-rv-view';
 if(display.controls?.title!==false){const title=document.createElement('h3');title.textContent=recipe.title;host.append(title);}
 host.append(toolbar,view);
 const stopControls=mountRecipeControls(toolbar,controller);
 try{
  const stopView=mountRecipeView(view,controller,{loadCatalog:externalArtwork});
  return ()=>{stopControls();stopView();host.replaceChildren();};
 }catch(error){stopControls();host.replaceChildren();throw error;}
}
