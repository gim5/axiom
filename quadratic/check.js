// Compare sets exactly, including single points. No rounding at rational roots.
function fraction(n, d = 1n) {
  if (!d) throw new SyntaxError();
  return d < 0n ? [-n, -d] : [n, d];
}
function compare([n, d], [m, q]) {
  const delta = n*q - m*d;
  return delta > 0n ? 1 : delta < 0n ? -1 : 0;
}
function number(s) {
  if (/^[+-]?\d+\/[+-]?\d+$/.test(s)) return fraction(...s.split('/').map(BigInt));
  if (!/^[+-]?(?:\d+[.,]?\d*|[.,]\d+)$/.test(s)) throw new SyntaxError();
  const digits = s.split(/[.,]/)[1] || '';
  return fraction(BigInt(s.replace(/[.,]/, '')), 10n ** BigInt(digits.length));
}

const relations = {
  '<': value => value < 0, '>': value => value > 0,
  '≤': value => value <= 0, '≥': value => value >= 0,
  '=': value => value === 0, '≠': value => value !== 0
};

function parse(text, cuts) {
  if (text.length > 180 || /\d\s+\d/u.test(text)) throw new SyntaxError();
  const normalized = text.toLowerCase().replace(/\s/g, '').replace(/[−–—]/g, '-')
    .replace(/х/g, 'x').replace(/ℝ/g, 'r').replace(/^x∈/, '')
    .replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠')
    .replace(/infinity|inf|оо|oo/g, '∞').replace(/или|[u∪]/g, '∪');
  if (['нетрешений','нетрешения','решенийнет','∅','ø','{}','пустоемножество'].includes(normalized)) return () => false;
  if (['r','всечисла','вседействительныечисла','любойx'].includes(normalized)) return () => true;
  function boundary(s) {
    const value = number(s);
    cuts.push(value);
    return value;
  }
  function part(s) {
    const except = /^r[\\∖]\{(.+)\}$/.exec(s);
    if (except) {
      const excluded = boundary(except[1]);
      return x => compare(x,excluded) !== 0;
    }
    const interval = /^(\[|\()([^;]+);([^;]+)(\]|\))$/.exec(s)
      || /^(\[|\()([^,;]+),([^,;]+)(\]|\))$/.exec(s);
    if (interval) {
      const [, left, a, b, right] = interval;
      const lo = a === '-∞' ? null : boundary(a);
      const hi = /^\+?∞$/.test(b) ? null : boundary(b);
      if ((!lo && left === '[') || (!hi && right === ']') ||
          (lo && hi && compare(lo,hi) > 0)) throw new SyntaxError();
      return x => (!lo || compare(x,lo) >= (left === '[' ? 0 : 1)) &&
                  (!hi || compare(x,hi) <= (right === ']' ? 0 : -1));
    }
    const chain = /^([^x<>≤≥=≠]+)([<>≤≥])x([<>≤≥])([^x<>≤≥=≠]+)$/.exec(s);
    if (chain) {
      const [, a, first, second, b] = chain;
      if ('<≤'.includes(first) !== '<≤'.includes(second)) throw new SyntaxError();
      const lo = boundary(a), hi = boundary(b);
      return x => relations[first](compare(lo,x)) && relations[second](compare(x,hi));
    }
    const simple = /^(.+?)([<>≤≥=≠])(.+)$/.exec(s);
    if (simple) {
      const [, a, op, b] = simple;
      if (a !== 'x' && b !== 'x') throw new SyntaxError();
      const value = boundary(a === 'x' ? b : a);
      return x => relations[op](a === 'x' ? compare(x,value) : compare(value,x));
    }
    const value = boundary(s.replace(/^\{(.+)\}$/, '$1'));
    return x => compare(x,value) === 0;
  }
  const sets = normalized.split('∪').map(part);
  return x => sets.some(contains => contains(x));
}

// All examples here have rational zeros. Scale decimal coefficients to integers.
function zeros({a,b,c,roots}) {
  if (roots) return roots.map(n => fraction(BigInt(n)));
  const d = b*b - 4*a*c;
  if (d < 0) return [];
  const z = Math.sqrt(d);
  if (!Number.isInteger(z)) throw new Error('Expected rational roots');
  return [-b-z, -b+z].map(n => fraction(BigInt(n),BigInt(2*a)));
}

export function check(problem, text) {
  const result = diagnose(problem, text);
  return result === 'boundary' ? 'wrong' : result;
}

export function diagnose(problem, text, hints=false) {
  if (!text.trim()) return 'empty';
  const roots = zeros(problem);
  const poles = (problem.poles || []).map(n => fraction(BigInt(n)));
  const boundaries = [...roots, ...poles];
  const cuts = [...boundaries];
  let contains;
  try { contains = parse(text,cuts); }
  catch (error) {
    if (error instanceof SyntaxError) return 'syntax';
    throw error;
  }
  function agrees(x) {
    const [n,d] = x;
    // At a pole the expression is undefined. Else division and multiplication
    // by the same nonzero factor have the same effect on the sign.
    if (poles.some(p => compare(p,x) === 0)) return !contains(x);
    const value = problem.roots
      ? boundaries.reduce((y,[r]) => y*(n-r*d),1n)
      : BigInt(problem.a)*n*n + BigInt(problem.b)*n*d + BigInt(problem.c)*d*d;
    return contains(x) === relations[problem.op](value);
  }
  // Both predicates are constant between consecutive zeros and input boundaries.
  cuts.sort(compare);
  if (!cuts.length) return agrees(fraction(0n)) ? 'correct' : 'wrong';
  const samples = [...cuts];
  const [first,fd] = cuts[0], [last,ld] = cuts.at(-1);
  samples.push(fraction(first-fd,fd),fraction(last+ld,ld));
  for (let i=1; i<cuts.length; i++) {
    const [n,d] = cuts[i-1], [m,q] = cuts[i];
    samples.push(fraction(n*q+m*d,2n*d*q));
  }
  const errors = samples.filter(x => !agrees(x));
  if (!errors.length) return 'correct';
  if (hints && problem.roots) {
    if (poles.some(contains)) return 'pole';
    const onlyEdges = errors.every(x=>boundaries.some(r=>compare(r,x)===0));
    if (onlyEdges && errors.some(x=>!contains(x) && roots.filter(r=>compare(r,x)===0).length===2)) {
      return 'isolated';
    }
    if (!onlyEdges && !agrees(fraction(last+ld,ld))) return 'right';
    // Compare the submitted signs on either side of an even root or pole.
    for (const point of boundaries) {
      if (boundaries.filter(r=>compare(r,point)===0).length%2) continue;
      const left = samples.filter(x=>compare(x,point)<0).sort(compare).at(-1);
      const right = samples.filter(x=>compare(x,point)>0).sort(compare)[0];
      if (contains(left)!==contains(right)) return 'parity';
    }
  }
  // Only the inclusion of critical points differs from the solution.
  return errors.every(x => boundaries.some(root => compare(root,x) === 0)) ? 'boundary' : 'wrong';
}
