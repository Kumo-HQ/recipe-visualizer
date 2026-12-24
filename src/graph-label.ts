/** Conservative Unicode-aware label fitting for SVG cards, including detached
 * renderers. Preserve whole graphemes; reserve the complete ellipsis width. */
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):undefined;
const graphemes=(value:string)=>segmenter?Array.from(segmenter.segment(value),part=>part.segment):Array.from(value);
function widthOf(value:string,size:number){
 return graphemes(value).reduce((width,g)=>{
  if(/^\s$/u.test(g))return width+size*.36;
  if(/^[ilI1.,:;!'|]$/u.test(g))return width+size*.34;
  if(/^[MW@%&]$/u.test(g))return width+size*.94;
  if(/^[\x20-\x7e]$/u.test(g))return width+size*.65;
  if(/^\p{Mark}+$/u.test(g))return width;
  // Wide CJK, emoji and non-Latin clusters may occupy a full em.
  return width+size;
 },0);
}
export function fitGraphLabel(value:string,width:number,size:number){
 if(widthOf(value,size)<=width)return value;
 const ellipsis='…',reserved=widthOf(ellipsis,size);
 if(width<reserved)return '';
 let out='',used=reserved;
 for(const segment of graphemes(value)){
  const advance=widthOf(segment,size);if(used+advance>width)break;
  used+=advance;out+=segment;
 }
 return out.trimEnd()+ellipsis;
}
/** Wrap at word boundaries when possible, at grapheme boundaries for CJK and
 * overlong single words; ellipsize the last available line rather than spill. */
export function wrapGraphLabel(value:string,width:number,size:number,maxLines:number){
 const parts=graphemes(value);const lines:string[]=[];let remaining=parts.join('');
 while(remaining&&lines.length<maxLines){
  if(widthOf(remaining,size)<=width){lines.push(remaining);break;}
  if(lines.length===maxLines-1){lines.push(fitGraphLabel(remaining,width,size));break;}
  let line='',used=0,lastSpace=-1,count=0;
  for(const segment of graphemes(remaining)){
   const next=widthOf(segment,size);if(used+next>width)break;
   if(/^\s$/u.test(segment))lastSpace=count;
   line+=segment;used+=next;count++;
  }
  if(!count){lines.push(fitGraphLabel(remaining,width,size));break;}
  const clusters=graphemes(remaining),cut=lastSpace>0?lastSpace:count;
  lines.push(clusters.slice(0,cut).join('').trimEnd());
  remaining=clusters.slice(cut).join('').trimStart();
 }
 return lines.length?lines:[''];
}
