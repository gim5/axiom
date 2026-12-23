const key = 'axiom.study.v1';
export function read() {
  try {
    const data = JSON.parse((globalThis.axiomStore || localStorage).getItem(key));
    if (data?.items && typeof data.items === 'object') {
      // The former true/false cards used the same routes as the new triples.
      if (!data.triples19) {
        data.triples19 = true;
        data.legacy19 = {};
        for (const id of Object.keys(data.items)) {
          if (!id.startsWith('19/')) continue;
          data.legacy19[id] = data.items[id];
          delete data.items[id];
        }
        if (data.last?.startsWith('19/')) delete data.last;
      }
      return data;
    }
  } catch {}
  return { items: {}, triples19: true };
}
export function save(data) {
  try { (globalThis.axiomStore || localStorage).setItem(key, JSON.stringify(data)); }
  catch {
    const notice = document.querySelector('#storage-warning');
    if (notice) notice.hidden = false;
  }
}
export function reset() {
  try { (globalThis.axiomStore || localStorage).removeItem(key); } catch { return false; }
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
  if (number === 19) {
    if (part.answer.length === 1 && !/^[123]$/.test(value))
      return { error: 'Запиши номер одного верного утверждения от 1 до 3' };
    if (part.answer.length > 1 && /^[123]$/.test(value))
      return { error: 'Запиши номера всех верных утверждений подряд' };
    if (!/^[123]{1,3}$/.test(value) || new Set(value).size !== value.length)
      return { error: 'Запиши номера от 1 до 3 без повторов, пробелов и запятых' };
    return { correct: [...value].sort().join('') === part.answer };
  }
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
