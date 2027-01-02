// Inline formulas in the vetted course text. Never interpret learner entries as markup.
export const escape = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

function typeset(s) {
  return s.replace(/([_^])(?:\{([^}]+)\}|(\d+|[a-z]))/gi, (_,op,long,short) => {
    const tag=op==='_'?'sub':'sup';
    return '<'+tag+'>'+(long||short)+'</'+tag+'>';
  }).replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g,'<span class="frac"><span>$1</span><span>$2</span></span>')
    .replace(/(?<![a-z</])([abcdnkpqstxyDPS]+)(?![a-z>])/g,'<i>$1</i>');
}
export const m = s => '<span class="math">'+typeset(String(s))+'</span>';
export const prose = s => s.replace(/\$([^$]+)\$/g,(_,formula)=>m(formula));
export const fmt = (n,places=10)=>n.toLocaleString('ru-RU',{maximumFractionDigits:places});
export const range = n => Array.from({length:n},(_,i)=>i+1);
export const clamp = (x,min,max)=>Math.min(max,Math.max(min,x));
export function parseNumber(raw) {
  const clean=raw.trim().replaceAll('−','-').replaceAll(',','.');
  if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*[+-]?\d+)?$/.test(clean))return null;
  const [a,b='1']=clean.split('/');
  const value=Number(a)/Number(b);
  return Number.isFinite(value)?value:null;
}
export function check(raw,expected) {
  if(!raw.trim())return 'empty';
  if(typeof expected==='string')return raw.trim().toLowerCase()===expected?'ok':'wrong';
  const value=parseNumber(raw);
  if(value===null)return 'syntax';
  return Math.abs(value-expected)<1e-10?'ok':'wrong';
}
export const hallRow = (a,d,n)=>a+(n-1)*d;
export const hallSum = (a,d,n)=>n*(a+hallRow(a,d,n))/2;
export const thickness = folds=>0.1*2**folds;
export function grains(n) {
  const term=1n<<BigInt(n-1);
  return {term,total:2n*term-1n};
}
export function distance(n,q,D=8) {
  const left=D*q**n;
  return {last:n?D*(1-q)*q**(n-1):null,covered:D-left,left};
}
// The slow track has constant speed on each one-second interval.
// The second position is a function of time, including the endpoint.
export function race(t) {
  const whole=Math.floor(t), part=t-whole;
  return {slow:8-(8-4*part)*2**(-whole),fast:Math.min(4*t,8)};
}
