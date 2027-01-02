// Plan coordinates in metres, origin at the top left. Rectangles are x, y, width, depth.
export const names={home:'жилой дом',garage:'гараж',bath:'баня',shed:'сарай',garden:'огород',
  glass:'теплица',apples:'яблони',pines:'ели',grill:'мангал',flowers:'цветник',gazebo:'беседка'};
function item(kind,x,y,w,h,turn=0,extra=[]){
  return {kind,rects:[[x,y,w,h],...extra],turn,label:[x+w/2,y+h/2]};
}
function plants(kind,points,label){
  return {kind,points,label,rects:[]};
}
const pribor={
  title:'Прибор',gate:[0,12,0,16],tile:.5,
  items:[item('shed',0,0,6,4),item('garage',0,16,10,4,2),item('grill',15.5,18,2.5,1.5,2),
    item('flowers',10,6,6,4,0,[[12,10,4,2]]),item('gazebo',20,16,6,4,2),
    item('home',18,2,10,8,0,[[21,10,4,2]]),plants('pines',[[9,2],[15,2]],[12,2])],
  walks:[[0,4,18,1],[0,5,1,7],[7,5,1,7],[17,5,1,8],[10,13,11,1]],
  courts:[[0,12,10,4],[21,12,4,4]]
};
pribor.items[2].label=[13.5,18];
pribor.items[3].label=[14,9];
export const avdeevo={
  title:'Авдеево',gate:[14,20,18,20],tile:1,
  items:[item('glass',2,2,6,2),item('garden',0,0,14,6),item('home',16,2,10,6,0,[[16,8,4,2]]),
    item('shed',2,8,4,6,-1),plants('apples',[[23,10],[23,14]],[20,12]),item('bath',26,10,4,8,1),
    item('garage',0,16,8,4,-1)],
  walks:[[10,6,1,10],[6,12,4,1],[11,12,6,1],[17,10,1,6]],courts:[[8,16,16,4]]
};
avdeevo.items[1].label=[11,2.4];
const sosnovka={
  title:'Сосновка',gate:[30,8,30,12],tile:1,
  items:[item('shed',24,0,6,4),item('garage',22,14,8,6,2),plants('apples',[[9,18],[12,15],[18,17]],[15,17]),
    item('bath',0,14,6,6,2),item('glass',2,2,6,2),item('garden',0,0,10,12),item('home',12,2,10,6,0,[[12,8,4,2]])],
  walks:[[4,12,22,1],[4,13,1,1],[13,10,1,2]],courts:[[26,4,4,10]]
};
sosnovka.items[5].label=[3,8];
// The image for variant 10 has an extra square in front of the bathhouse.
const corner={...sosnovka,walks:[...sosnovka.walks,[3,13,1,1]]};
export const sites=[avdeevo,pribor,sosnovka];
export const siteFor=block=>({
  '43faf7a904.webp':pribor,'52c42441d5.webp':pribor,'ad320e2857.webp':avdeevo,
  '047c9a9d08.webp':sosnovka,'207b7cf1a1.webp':corner
})[block.condition[0].image];
export const find=(site,kind)=>site.items.find(o=>o.kind===kind);
export const number=(site,kind)=>site.items.findIndex(o=>o.kind===kind)+1;
export const area=rects=>rects.reduce((sum,[,,w,h])=>sum+w*h,0);
export const inside=([x,y,w,h],u,v)=>u>=x&&u<=x+w&&v>=y&&v<=y+h;
export const contains=(o,x,y)=>o.rects.some(r=>inside(r,x,y))||o.points?.some(([u,v])=>Math.hypot(u-x,v-y)<1.55);
export function corners(site,kind){
  if(kind==='gate')return [site.gate.slice(0,2),site.gate.slice(2)];
  return find(site,kind).rects.flatMap(([x,y,w,h])=>[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]);
}
// Project onto both edges of each pair of rectangles. A closest point may
// lie inside an edge, e.g. the shed opposite the house in Sosnovka.
export function nearest(site,a,b){
  const [x,y,u,v]=site.gate;
  const rects=k=>k==='gate'?[[x,y,u-x,v-y]]:find(site,k).rects;
  function gap(a,b,c,d){
    if(b<c)return [b,c];
    if(d<a)return [a,d];
    const mid=(Math.max(a,c)+Math.min(b,d))/2;
    return [mid,mid];
  }
  let best=Infinity,ends;
  for(const [x,y,w,h] of rects(a))for(const [u,v,l,m] of rects(b)){
    const [x1,x2]=gap(x,x+w,u,u+l),[y1,y2]=gap(y,y+h,v,v+m);
    const length=Math.hypot(x1-x2,y1-y2);
    if(length<best){best=length;ends=[[x1,y1],[x2,y2]]}
  }
  return ends;
}
