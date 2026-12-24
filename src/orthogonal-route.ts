/** Bounded orthogonal visibility-grid fallback when the preferred graph routes cross nodes. */
export type RoutePoint = [number, number];
export type RouteRect = {x:number;y:number;w:number;h:number};

export function avoidsNodes(points: readonly (readonly number[])[], obstacles: readonly RouteRect[], padding=2) {
 const overlap=(a:number,b:number,c:number,d:number)=>Math.max(0,Math.min(Math.max(a,b),Math.max(c,d))-Math.max(Math.min(a,b),Math.min(c,d)));
 return points.slice(1).every((b,i)=>{
  const a=points[i];
  if(a[0]!==b[0]&&a[1]!==b[1])return false;
  return !obstacles.some(r=>a[0]===b[0]
   ? a[0]>r.x-padding && a[0]<r.x+r.w+padding && overlap(a[1],b[1],r.y-padding,r.y+r.h+padding)>0
   : a[1]>r.y-padding && a[1]<r.y+r.h+padding && overlap(a[0],b[0],r.x-padding,r.x+r.w+padding)>0);
 });
}


/** For an unobstructed ingredient-to-step corridor, align at the ingredient bus
 * and drop straight into the step's top-centre. Return undefined when lower
 * cards block the corridor; the ordinary router retains obstacle avoidance. */
export function earlyIngredientRoute(from:RouteRect,to:RouteRect,bus:number,obstacles:readonly RouteRect[],width:number):RoutePoint[]|undefined {
 const x=from.x+from.w/2,sy=from.y+from.h,tx=to.x+to.w/2,ty=to.y;
 if(bus<sy+4||bus>ty-4)return undefined;
 const blockers=obstacles.filter(r=>r!==from&&r!==to);
 if(!avoidsNodes([[tx,bus],[tx,ty]],blockers))return undefined;
 const candidates:RoutePoint[][]=[
  [[x,sy],[x,bus],[tx,bus],[tx,ty]],
  ...[from.x-4,from.x+from.w+4].filter(port=>port>=4&&port<=width-4).map((port):RoutePoint[]=>[[x,sy],[x,sy+3],[port,sy+3],[port,bus],[tx,bus],[tx,ty]])
 ];
 for(const candidate of candidates){
  const points=candidate.filter((p,i)=>i===0||p[0]!==candidate[i-1][0]||p[1]!==candidate[i-1][1]);
  if(avoidsNodes(points,blockers))return points;
 }
 return undefined;
}

/** Use an A* grid defined by node margins rather than pixels, keeping route cost bounded. */
export function orthogonalDetour(start:RoutePoint,end:RoutePoint,obstacles:readonly RouteRect[],width:number):RoutePoint[]|undefined{
 const margin=4, minX=4,maxX=width-4;
 const xs=[...new Set([start[0],end[0],minX,maxX,...obstacles.flatMap(r=>[r.x-margin,r.x+r.w+margin])])].filter(x=>x>=minX&&x<=maxX).sort((a,b)=>a-b);
 const ys=[...new Set([start[1],end[1],4,...obstacles.flatMap(r=>[r.y-margin,r.y+r.h+margin])])].filter(y=>y>=0).sort((a,b)=>a-b);
 if(xs.length*ys.length>16000)return undefined;
 const nx=xs.length,ny=ys.length,at=(x:number,y:number)=>y*nx+x;
 const si=at(xs.indexOf(start[0]),ys.indexOf(start[1])),ti=at(xs.indexOf(end[0]),ys.indexOf(end[1]));
 if(si<0||ti<0)return undefined;
 const point=(id:number):RoutePoint=>[xs[id%nx],ys[Math.floor(id/nx)]];
 const blocked=new Uint8Array(nx*ny);
 for(let i=0;i<blocked.length;i++){const [x,y]=point(i);if(obstacles.some(r=>x>r.x-2&&x<r.x+r.w+2&&y>r.y-2&&y<r.y+r.h+2))blocked[i]=1;}
 if(blocked[si]||blocked[ti])return undefined;
 // Each point can be entered horizontally or vertically; turns have an explicit penalty.
 const origin=si*3+2,dist=new Map<number,number>([[origin,0]]),prev=new Map<number,number>();
 const heap:{key:number;cost:number;priority:number}[]=[];
 const push=(v:typeof heap[number])=>{heap.push(v);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].priority<=v.priority)break;heap[i]=heap[p];i=p;}heap[i]=v;};
 const pop=()=>{const first=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(2*i+1<heap.length){let c=2*i+1;if(c+1<heap.length&&heap[c+1].priority<heap[c].priority)c++;if(last.priority<=heap[c].priority)break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;};
 const heuristic=(id:number)=>{const [x,y]=point(id);return Math.abs(x-end[0])+Math.abs(y-end[1]);};
 push({key:origin,cost:0,priority:heuristic(si)});
 const visibility=new Map<string,boolean>();
 while(heap.length){
  const {key,cost}=pop();if(cost!==dist.get(key))continue;
  const id=Math.floor(key/3),dir=key%3;
  if(id===ti){const path:RoutePoint[]=[];let k=key;for(;;){path.push(point(Math.floor(k/3)));const p=prev.get(k);if(p===undefined)break;k=p;}return path.reverse();}
  const x=id%nx,y=Math.floor(id/nx);
  for(const [dx,dy,nextDir] of [[-1,0,0],[1,0,0],[0,-1,1],[0,1,1]]){
   const xx=x+dx,yy=y+dy;if(xx<0||xx>=nx||yy<0||yy>=ny)continue;
   const nid=at(xx,yy);if(blocked[nid])continue;
   const edgeKey=Math.min(id,nid)+':'+Math.max(id,nid);
   let clear=visibility.get(edgeKey);if(clear===undefined){clear=avoidsNodes([point(id),point(nid)],obstacles);visibility.set(edgeKey,clear);}if(!clear)continue;
   const q=point(nid),p=point(id),nextCost=cost+Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+(dir!==2&&dir!==nextDir?90:0);
   const nk=nid*3+nextDir;if(nextCost>=(dist.get(nk)??Infinity))continue;
   dist.set(nk,nextCost);prev.set(nk,key);push({key:nk,cost:nextCost,priority:nextCost+heuristic(nid)});
  }
 }
 return undefined;
}
