export type GraphFit='contain'|'native';
/** Fit the full SVG viewBox into a host with a defined width and height. */
export function fitGraph(svg:SVGSVGElement,mode:GraphFit='contain'){
 if(mode==='contain'){
 svg.setAttribute('preserveAspectRatio','xMidYMid meet');
 Object.assign(svg.style,{width:'100%',height:'100%',minWidth:'0',minHeight:'0',maxWidth:'100%',maxHeight:'100%',display:'block'});
 }else{
 Object.assign(svg.style,{width:'',height:'',minWidth:'',minHeight:'',maxWidth:'',maxHeight:''});
 }
 return svg;
}
