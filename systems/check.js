// Keep exact values up to the final display. Never evaluate text as code.
function fraction(n, d = 1n) {
  if (!d) return null;
  if (d < 0n) { n = -n; d = -d; }
  let a = n < 0n ? -n : n, b = d;
  while (b) [a, b] = [b, a % b];
  return {n: n / a, d: d / a};
}
export function number(raw) {
  const s = String(raw ?? '').trim().replaceAll('−', '-').replace(',', '.');
  if (s.length > 64) return null;
  const f = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(s);
  if (f) return fraction(BigInt(f[1]), BigInt(f[2]));
  if (!/^[+-]?(?:\d+|\d*\.\d+)$/.test(s)) return null;
  const [whole, part = ''] = s.split('.');
  return fraction(BigInt(whole + part), 10n ** BigInt(part.length));
}
const key = r => r.n + '/' + r.d;
export const equal = (s, t) => !!number(s) && !!number(t) && key(number(s)) === key(number(t));
const display = r => (r.d === 1n ? String(r.n) : key(r)).replace('-', '−');
const mul = (a,b) => fraction(a.n*b.n, a.d*b.d);
const add = (a,b) => fraction(a.n*b.d + b.n*a.d, a.d*b.d);
const times = (a,k) => mul(a,number(k));
const square = a => mul(a,a);
const inverse = a => fraction(a.d,a.n);
const difference = (a,b) => add(a,times(b,-1));

export function pastePair(text) {
  const m = /^\s*\(\s*([^();]+?)\s*;\s*([^();]+?)\s*\)\s*$/.exec(text);
  return m && number(m[1]) && number(m[2]) ? m.slice(1) : null;
}

// A spec records the original equalities as well as an independently supplied set.
export function equations(spec, x, y) {
  const {type, a, b} = spec;
  switch(type) {
    case 'line': return [[y,square(x)], [y,add(times(x,a),number(b))]];
    case 'tangent': return [[y,add(square(x),number(1))],[y,add(times(x,4),number(-3))]];
    case 'sum': return [[add(x,y),number(a)], [mul(x,y),number(b)]];
    case 'squares': return [[add(square(x),square(y)),number(a)],[difference(square(x),square(y)),number(b)]];
    case 'product': return [[add(square(x),square(y)),number(a)],[mul(x,y),number(b)]];
    case 'fixed': return [[square(x),number(a)],[square(y),number(b)]];
    case 'recipSum': return [[add(inverse(x),inverse(y)),number('5/6')],[add(x,y),number(5)]];
    case 'recipLinear': return [
      [add(times(inverse(x),2),times(inverse(y),3)),number(7)],
      [difference(times(inverse(x),3),times(inverse(y),2)),number(4)]];
    case 'recip': return [[add(inverse(x),inverse(y)),number(5)],[difference(inverse(x),inverse(y)),number(1)]];
    default: throw Error('Нет уравнений для ' + type);
  }
}
export const error = (text,field,kind='wrong',other) => ({text,field,kind,other});
export const ok = text => ({text,kind:'ok'});
export const empty = (text,field) => error(text,field,'empty');
export function readRows(rows, none=false) {
  if (none) return {points:[]};
  const points = [];
  for (const [i,row] of rows.entries()) {
    if (!row.some(v=>v.trim())) continue;
    const point = [];
    for (const j of [0,1]) {
      const field = 'p'+i+'-'+j;
      if (!row[j].trim()) return empty('Заполни обе координаты пары.',field);
      const value = number(row[j]);
      if (!value) return error('Введи число или дробь с ненулевым знаменателем.',field,'syntax');
      point.push(value);
    }
    points.push({i,point});
  }
  return points.length ? {points} : empty('Заполни обе координаты пары или выбери «Нет решений».','p0-0');
}
export function checkPairs(spec, rows, none=false) {
  const input = readRows(rows,none);
  if (!input.points) return input;
  const {points} = input;
  if (none && spec.pairs.length) return error('Проверь, действительно ли ни одна пара не подходит.');
  if (spec.type.startsWith('recip')) {
    for (const {i,point} of points) {
      const j = point.findIndex(v=>v.n===0n);
      if (j>=0) return error('При этом значении знаменатель равен нулю. Проверь ОДЗ.','p'+i+'-'+j,'domain');
    }
  }
  for (const {i,point:[x,y]} of points) {
    const row = 'p'+i+'-0';
    if (spec.substitution && [x,y].every((v,k)=>key(v)===key(number(spec.substitution[k]))))
      return error('Ты нашёл новые переменные. Чему равны x и y?',row,'substitution');
    const tests = equations(spec,x,y);
    const bad = tests.map(([lhs,rhs])=>key(lhs)!==key(rhs));
    if (bad.some(Boolean)) {
      const index = bad[0] ? 0 : 1;
      const prefix = bad[0] && bad[1] ? 'Оба равенства нарушены. Начни с первого.' :
        bad[0] ? 'Второе равенство верно. Проверь первое.' : 'Первое равенство верно. Проверь второе.';
      return error(prefix+' '+tests[index].map(display).join(' ≠ '),row,'equation');
    }
  }
  const seen = new Map();
  for (const {i,point} of points) {
    const id = point.map(key).join(';');
    if (seen.has(id)) return error('Эта пара уже записана. Удали повтор.','p'+i+'-0','duplicate','p'+seen.get(id)+'-0');
    seen.set(id,i);
  }
  if (spec.pairs.some(pair=>!seen.has(pair.map(v=>key(number(v))).join(';')))) {
    const extra = spec.type==='product' ? ' Проверь обе возможные суммы.' :
      spec.type==='squares' ? ' Измени знак одной координаты.' : '';
    return error('Все введённые пары подходят. Есть ещё решения.'+extra,null,'partial');
  }
  return ok('Найдены все решения.');
}
