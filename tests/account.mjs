import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../account.js',import.meta.url),'utf8');
test('Login retries a failed preflight once and respects a rejected login', async () => {
  const calls = [], elements = {};
  const find = id => elements[id] ??= {};
  const dialog = {addEventListener(){},setAttribute(){},querySelector:find,open:true};
  const context = {crypto,TextEncoder,AbortController,setTimeout,clearTimeout,URL,
    sessionStorage:{getItem:()=>null},document:{querySelector:()=>({append(){}}),
      createElement:t=>t==='dialog'?dialog:{},body:{append(){}}},
    addEventListener:(e,f)=>{if(e==='DOMContentLoaded') f();},
    fetch:async (url,opts)=>{
      calls.push([String(url),opts]);
      if(calls.length===1) throw new TypeError('network');
      return new Response('null');
    }};
  vm.runInNewContext(source,context);
  find('input').value='ТЕСТ';
  const submit=()=>find('form').onsubmit({preventDefault(){}});
  await submit();
  assert.equal(calls.length,2);
  assert.match(calls[1][0],/\/functions\/v1\/axiom-rpc$/);
  assert.equal(calls[1][1].body,calls[0][1].body);
  assert.deepEqual(Object.entries(calls[1][1].headers),[['Content-Type','text/plain']]);
  assert.match(find('[role=status]').textContent,/Проверь логин/);
  await submit();
  assert.equal(calls.length,3);
});
