// The workbook includes exact fractions, square roots and lists of side lengths.
// Accept only arithmetic tokens. In particular a comma is always a decimal mark.
export function readNumber(raw) {
  const text = raw.trim().toLowerCase().replaceAll('sqrt','√').replaceAll('корень','√')
    .replaceAll(',','.').replaceAll('−','-').replaceAll('·','*').replaceAll('×','*')
    .replaceAll(':','/').replaceAll('÷','/');
  if (!text || text.length>120 || /\d\s+\d/u.test(text)) return NaN;
  const tokens = text.replace(/\s+/gu,'').match(/\d+(?:\.\d+)?|./gu) || [];
  let pos = 0;
  function atom() {
    const t = tokens[pos++];
    if (t==='(') {
      const n = sum();
      return tokens[pos++]===')' ? n : NaN;
    }
    if (t==='√') return Math.sqrt(atom());
    if (t==='π') return Math.PI;
    if (t==='-') return -atom();
    if (t==='+') return atom();
    return Number(t);
  }
  function product() {
    let n=atom();
    while(pos<tokens.length) {
      const op=tokens[pos];
      if (op==='*' || op==='/') pos++;
      else if (!['√','(','π'].includes(op)) break;
      const rhs=atom();
      if (op==='/' && !rhs) return NaN;
      n=op==='/'?n/rhs:n*rhs;
    }
    return n;
  }
  function sum() {
    let n=product();
    while(tokens[pos]==='+'||tokens[pos]==='-'){
      const op=tokens[pos++];
      const rhs=product();
      n+=op==='+'?rhs:-rhs;
    }
    return n;
  }
  const value=sum();
  return pos===tokens.length && Number.isFinite(value) ? value : NaN;
}

export function checkAnswer(text,expected,unordered=false) {
  if (!text.trim()) return 'empty';
  const values=text.split(';').map(readNumber);
  if (!values.every(Number.isFinite)) return 'syntax';
  if (values.length!==expected.length) return 'count';
  const sorted=list=>unordered?[...list].sort((a,b)=>a-b):list;
  const key=sorted(expected);
  return sorted(values).every((n,i)=>Math.abs(n-key[i])<=1e-8) ? 'correct' : 'wrong';
}
