/* Angles are JSON data. p/q is always a reduced multiple of π, even after
   moving by an exact step. A free pointer angle has no inferred p/q. */
(() => {
  'use strict';
  const RAD = Math.PI / 180;
  const fail = msg => { throw new Error(msg || 'Проверьте запись угла'); };
  const clean = n => n === 0 ? 0 : n; // keep −0 out of the model
  const checked = n => {
    if (!Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER)
      fail('Слишком большой угол');
    return clean(n);
  };
  const abs = n => n < 0n ? -n : n;
  function reduceFraction(p, q) {
    if (!q) fail('Делить на ноль нельзя');
    if (q < 0n) { p = -p; q = -q; }
    let a = abs(p), b = q;
    while (b) [a, b] = [b, a % b];
    return [p/a, q/a];
  }
  function rational(p, q) {
    [p,q] = reduceFraction(p,q);
    return {deg:checked(Number(180n * p) / Number(q)), p:String(p), q:String(q)};
  }
  function decimal(str, maxPower = 60) {
    const [digits, exponent = '0'] = str.toLowerCase().split('e');
    if (Math.abs(Number(exponent)) > maxPower) fail('Проверьте порядок числа');
    const [whole, fraction = ''] = digits.split('.');
    const scale = fraction.length - Number(exponent);
    const n = BigInt(whole + fraction);
    return scale >= 0 ? [n, 10n ** BigInt(scale)] : [n * 10n ** BigInt(-scale), 1n];
  }
  function fromDeg(num, exact = true) {
    const deg = checked(num);
    if (!exact) return {deg};
    const [p, q] = decimal(String(deg));
    return rational(p, q * 180n);
  }
  const number = '(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:e[+-]?[0-9]+)?';
  const piFirst = new RegExp('^([+-]?)(?:(' + number + ')[*]?)?π(?:/([+-]?' + number + '))?$');
  const ratio = new RegExp('^([+-]?)(' + number + ')(?:/([+-]?' + number + '))?([*]?π)?$');
  function parse(str, unit = 'deg') {
    let source = String(str).trim().toLowerCase();
    if (!source) fail('Введите угол');
    if (source.length > 100 || /[0-9]\s+[0-9]/.test(source)) fail();
    source = source.replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.')
      .replace(/pi|пи/g,'π').replace(/[·⋅×]/g, '*');
    const suffix = source.match(/(°|град|deg|рад|rad)$/)?.[0];
    if (suffix) {
      unit = /^(рад|rad)$/.test(suffix) ? 'rad' : 'deg';
      source = source.slice(0, -suffix.length);
    }
    const match = source.match(piFirst) || source.match(ratio);
    if (!match) fail();
    const hasPi = source.includes('π');
    if (hasPi && suffix && unit === 'deg') fail('Для π выберите радианы');
    const [a,b] = decimal(match[2] || '1');
    const [c,d] = decimal(match[3] || '1');
    if (!c) fail('Делить на ноль нельзя');
    const p = (match[1] === '-' ? -a : a) * d, q = b * c;
    if (hasPi || !p) return rational(p, q);
    if (unit === 'deg') return rational(p, 180n * q);
    const rad = Number(p) / Number(q);
    return {deg:checked(rad / RAD), rad};
  }
  function add(angle, deltaDeg) {
    if (deltaDeg === 0) return angle;
    if (angle.p == null) return fromDeg(angle.deg + deltaDeg, false);
    const delta = fromDeg(deltaDeg);
    const [p,q,r,s] = [angle.p, angle.q, delta.p, delta.q].map(BigInt);
    return rational(p * s + r * q, q * s);
  }

  // Reduce before evaluating trig functions. Near an axis the distance to
  // that axis is more accurate than subtracting rounded sines or cosines.
  // 360−ε can round up to 360 for a minuscule negative input. Keep the
  // geometric position half-open even in that case, without changing diff.
  const last = 360 - 2 ** -44;
  const inside = n => Math.min(last, Math.max(-last, n));
  function reduced(angle) {
    if (angle.p != null) {
      const q = BigInt(angle.q), d = BigInt(angle.p) * 180n, cycle = 360n * q;
      const r = d % cycle, pos = r < 0n ? r + cycle : r;
      const axis = (pos + 45n*q) / (90n*q);
      return {
        turns: clean(Number(d / cycle)), rest: inside(Number(r) / Number(q)),
        pos: inside(Number(pos) / Number(q)), axis: Number(axis) % 4,
        diff: Number(pos - 90n*q*axis) / Number(q)
      };
    }
    const rest = clean(angle.deg % 360), axis = Math.round(rest / 90);
    return {
      turns: clean(Math.trunc(angle.deg / 360)), rest,
      pos:rest < 0 ? inside(rest + 360) : rest, axis:(axis+4)%4,
      diff:rest - axis * 90
    };
  }
  function split(angle) {
    const {turns,rest,pos,axis,diff} = reduced(angle);
    const quadrant = angle.rad != null ? quadrantOf(values(angle)) :
      diff === 0 ? 0 : (axis + (diff < 0 ? 3 : 0)) % 4 + 1;
    return {turns,rest,pos,quadrant};
  }
  function quadrantOf({sin,cos}) {
    return !sin || !cos ? 0 : (sin > 0 ? (cos > 0 ? 1 : 2) : (cos < 0 ? 3 : 4));
  }
  const halfRoot2 = Math.SQRT1_2, halfRoot3 = Math.sqrt(3) / 2;
  function values(angle) {
    let sin, cos;
    if (angle.rad != null) {
      sin = Math.sin(angle.rad);
      cos = Math.cos(angle.rad);
    } else {
      const {axis,diff} = reduced(angle);
      const n = Math.abs(diff);
      const s = n === 30 ? Math.sign(diff) / 2 : n === 45 ? Math.sign(diff) * halfRoot2 : Math.sin(diff * RAD);
      const c = n === 30 ? halfRoot3 : n === 45 ? halfRoot2 : Math.cos(diff * RAD);
      [sin,cos] = [[s,c], [c,-s], [-s,-c], [-c,s]][axis];
    }
    return {sin:clean(sin), cos:clean(cos),
      tg:cos === 0 ? null : clean(sin/cos),
      ctg:sin === 0 ? null : clean(cos/sin)};
  }
  const marks = [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360];
  function snap(deg, locked = null) {
    if (locked != null && Math.abs(locked - deg) <= 5) return locked;
    const base = Math.floor(deg / 360) * 360;
    const near = marks.find(a => Math.abs(base + a - deg) <= 3);
    return near == null ? null : clean(base + near);
  }
  function delta(fromDeg, toDeg) {
    const d = (toDeg - fromDeg) % 360;
    return clean(d > 180 ? d - 360 : d < -180 ? d + 360 : d);
  }

  const local = n => String(n).replace(/-/g,'−').replace('.',',');
  const frac = (a,b) => '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';
  function approximate(n, digits = 4) {
    const m = Math.abs(n);
    if (!m) return '0';
    if (m < 0.0001 || m >= 1000000) {
      const [a,b] = n.toExponential(3).split('e');
      return local(Number(a)) + '⋅10<sup>' + local(Number(b)) + '</sup>';
    }
    return local(Number(m < 0.1 ? n.toPrecision(4) : n.toFixed(Math.min(digits, Math.max(0, 6 - Math.floor(Math.log10(m)))))));
  }
  function multiple(angle, html) {
    const p = BigInt(angle.p), q = BigInt(angle.q);
    if (!p) return '0';
    const numerator = (abs(p) === 1n ? '' : String(abs(p))) + 'π';
    return (p < 0n ? '−' : '') + (q === 1n ? numerator : html ? frac(numerator,q) : numerator + '/' + q);
  }
  function degrees(angle, html) {
    const [p,q] = reduceFraction(180n * BigInt(angle.p), BigInt(angle.q));
    if (q === 1n) return local(p);
    const [n,d] = decimal(String(angle.deg), 324);
    if (n*q === d*p && !String(angle.deg).includes('e')) return local(Number(angle.deg));
    if (!html) return local(p) + '/' + q;
    return (p < 0n ? '−' : '') + frac(abs(p), q);
  }
  function format(angle, unit = 'deg') {
    if (unit === 'rad') {
      if (angle.p != null) return multiple(angle, true);
      if (Number.isFinite(angle.rad) && String(angle.rad).length <= 9 && !String(angle.rad).includes('e')) return local(angle.rad);
      return '≈ ' + approximate(angle.deg * RAD);
    }
    if (angle.p != null) return degrees(angle,true) + '°';
    return '≈ ' + approximate(angle.deg, 2) + '°';
  }
  function edit(angle, unit = 'deg') {
    if (unit === 'rad') return angle.p != null ? multiple(angle, false) : local(angle.rad ?? angle.deg * RAD);
    return angle.p != null ? degrees(angle,false) : local(angle.deg);
  }
  const exact = {
    sin:['0',frac(1,2),frac('√2',2),frac('√3',2),'1'],
    cos:['1',frac('√3',2),frac('√2',2),frac(1,2),'0'],
    tg:['0',frac('√3',3),'1','√3',null],
    ctg:[null,'√3','1',frac('√3',3),'0']
  };
  function value(angle, key, approx = false) {
    const number = values(angle)[key];
    if (number === null) return 'не определён';
    // Test membership using the exact coefficient, never a rounded degree.
    const tableCandidate = angle.p != null ? 180n % BigInt(angle.q) === 0n :
      angle.rad == null && angle.deg % 90 === 0;
    if (tableCandidate) {
      const {axis, diff} = reduced(angle);
      const ref = axis % 2 ? 90 - Math.abs(diff) : Math.abs(diff);
      const i = [0,30,45,60,90].indexOf(ref);
      if (i !== -1) {
        const term = exact[key][i];
        if (!approx) return '= ' + (number < 0 ? '−' : '') + term;
        if (!term.includes('√')) return '= ' + local(number);
      }
    }
    return '≈ ' + approximate(number);
  }

  globalThis.Trig = Object.freeze({parse,fromDeg,add,format,edit,values,value,split,snap,delta});
})();
