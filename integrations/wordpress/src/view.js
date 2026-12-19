/* global KumoRecipeVisualizerWP */
(function(){
 function start(){
  for(const host of document.querySelectorAll('[data-kumo-rv]')){
   if(host.dataset.mounted)return;
   host.dataset.mounted='true';
   try{KumoRecipeVisualizerWP.mount(host,host.dataset.recipe||'',host.dataset.display||'{}',host.dataset.externalArtwork==='true');}
   catch(e){host.textContent='Recipe Visualizer: '+String(e.message||e);}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
