const key = 'axiom.study.v1';
export function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data?.items && typeof data.items === 'object') return data;
  } catch {}
  return { items: {} };
}
export function save(data) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch {
    const notice = document.querySelector('#storage-warning');
    if (notice) notice.hidden = false;
  }
}
export function reset() {
  try { localStorage.removeItem(key); } catch { return false; }
  return true;
}
export function valid(path) {
  return /^(?:1-5\/[a-z]+|[6-9]|1\d|2[0-5])\/[1-9]\d{0,4}$/.test(path);
}
export function resume() {
  const { last, title } = read();
  const link = document.querySelector('#resume');
  if (!link) return;
  link.hidden = !valid(last);
  if (link.hidden) return;
  link.href = 'bank.html#/oge/' + last;
  link.querySelector('span').textContent = title;
  link.hidden = false;
}
export function normalize(text) {
  return text.toLowerCase().replace(/ё/g,'е').replace(/№/g,'').trim()
    .replace(/дроб(?:и|ей|ями|ях|ь|ью)/gu,'дроб');
}

export function evaluate(number, part, raw, strict = false) {
  const value = raw.trim().replace('−', '-').replace(',', '.');
  if (!value) return { error: 'Сначала введи ответ' };
  if (number === 19) return { correct: value === String(part.ok) };
  if (number === 11) {
    const digits = value.replace(/\s/g, '');
    if (!/^\d+$/.test(digits)) return { error: 'Запиши номера подряд без запятых' };
    return { correct: digits === part.key.join('') };
  }
  if (part.label === 'а:б') {
    const pair = /^([1-9]\d*)\s*[:/]\s*([1-9]\d*)$/.exec(value);
    if (!pair) return { error: 'Введи отношение в виде а:б' };
    const [a,b] = part.answer.split(':').map(BigInt);
    return { correct: BigInt(pair[1])*b === BigInt(pair[2])*a };
  }
  if (number === 13 || part.options) {
    if (!/^[1-9]\d*$/.test(value)) return { error: 'Введи номер варианта ответа' };
  }
  const fraction = /^([+-]?\d+)\s*\/\s*(\d+)$/.exec(value);
  if (fraction) {
    if (!BigInt(fraction[2])) return { error: 'Знаменатель не может быть нулём' };
    if (strict) return { error: 'На ОГЭ запиши целое число или десятичную дробь' };
    const [whole, decimal = ''] = String(part.answer).split('.');
    return { correct: BigInt(fraction[1])*10n**BigInt(decimal.length) ===
      BigInt(whole + decimal)*BigInt(fraction[2]), fraction: true };
  }
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) return { error: 'Введи число без единиц измерения' };
  const clean = value.replace(/^\+/, '').replace(/^(-?)0+(?=\d)/, '$1')
    .replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace(/^-0$/, '0');
  return { correct: clean === String(part.answer) };
}
