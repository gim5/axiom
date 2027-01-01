// SVG units are shared by the question, its drawing board and the exported PNG.
const ink='#282641', purple='#6633b8', teal='#087c73';
const center=120, radius=100;
const point=(angle,r=radius)=>{
  const t=angle*Math.PI/180;
  return [center+r*Math.cos(t),center-r*Math.sin(t)].map(v=>+v.toFixed(3)).join(' ');
};
const polygon=(sides,angle,color=ink,r=radius)=>{
  const points=Array.from({length:sides},(_,i)=>point(angle+360*i/sides,r));
  return '<polygon stroke="'+color+'" points="'+points.join(' ')+'"/>';
};
const circle=(r=radius,fill='none')=>'<circle cx="120" cy="120" r="'+r+'" stroke="'+purple+'" fill="'+fill+'"/>';
const arc=(degrees,r)=>'M'+point(0,r)+' A'+r+' '+r+' 0 0 0 '+point(degrees,r);
function sector(degrees){
  const inner=degrees===90?'M120 102h18v18':arc(degrees,22);
  return circle()+'<path d="M220 120 H120 L'+point(degrees)+'" stroke="'+ink+'"/>'+
    '<path d="'+inner+'" stroke="'+teal+'"/>'+
    '<path d="'+arc(degrees,radius)+'" stroke="'+teal+'" stroke-width="6"/>';
}
const square=polygon(4,45);
const triangle=polygon(3,90);
const squareRadius=radius/Math.SQRT2;
const rightTriangle='<path d="M40 180 H200 V60 Z M187 180 V167 H200" stroke="'+ink+'"/>';
const diagrams=[
  circle()+square,
  sector(120),
  sector(36),
  sector(90),
  circle()+'<path d="M120 120 H220" stroke="'+ink+'"/><circle cx="120" cy="120" r="4" fill="'+ink+'"/>',
  circle()+square+circle(squareRadius),
  circle()+triangle+circle(radius/2),
  polygon(12,15,purple),
  circle()+polygon(6,0),
  circle()+square+polygon(3,90,teal),
  triangle+circle(radius/2),
  circle()+triangle,
  square+circle(squareRadius),
  circle()+rightTriangle,
  triangle+polygon(4,45,teal,squareRadius)+circle(radius/2),
  circle()+square+'<path d="M'+point(45)+' A100 100 0 0 0 '+point(135)+'" stroke="'+teal+'" stroke-width="6"/>'
];

export function illustration(index,label){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 240 240');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',label);
  svg.innerHTML='<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+diagrams[index]+'</g>';
  return svg;
}
