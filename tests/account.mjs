import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../account.js',import.meta.url),'utf8');

function page(fetch, storage = new Map()) {
  const elements = {}, events = {};
  const find = id => elements[id] ??= {};
  const dialog = {addEventListener(){},setAttribute(){},querySelector:find,open:true,append(){}};
  const context = {
    document:{querySelector:()=>({append(){}}),createElement:t=>t==='dialog'?dialog:{},body:{append(){}}},
    sessionStorage:{getItem:k=>storage.get(k) ?? null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    location:{hostname:'bazis5.ru',reload(){context.reloads++;}},reloads:0,
    addEventListener:(e,f)=>{events[e]=f;},fetch,AbortController,
    setTimeout:(f,n)=>setTimeout(f,n).unref(),clearTimeout
  };
  context.window = context;
  vm.runInNewContext(source,context);
  events.DOMContentLoaded();
  return {context,find,storage,async login(){
    find('input').value=' тест01 ';
    await find('form').onsubmit({preventDefault(){}});
  }};
}
const response = data => Response.json(data);
const login = () => Response.json({status:'ok'},{headers:{'X-Bazis-Tab':'tab1'}});
const saved = new Map([
  ['bazis.it.session.v1','tab1'],
  ['bazis.it.tab.v1',JSON.stringify({ticket:'tab1',owner:'one',until:Date.now()+60000,checks:[],changed:{},state:{}})],
  ['bazis.math.v1',JSON.stringify({token:'tab1',until:Date.now()+60000,state:{},revision:3})]
]);

test('Один запрос на попытку входа, ошибки сети, неверный логин и ограничение частоты',async()=>{
  const results=[null,401,429];
  const calls=[];
  const {find,login:submit,storage}=page(async(url,opts)=>{
    calls.push([url,opts]);
    const status=results.shift();
    if (!status) throw Error('offline');
    return new Response(null,{status});
  });
  for (const pattern of [/связаться/,/Проверь логин/,/минуту/]) {
    await submit();
    assert.match(find('[role=status]').textContent,pattern);
  }
  assert.equal(calls.length,3);
  assert.equal(storage.size,0);
  for (const [url,opts] of calls) {
    assert.equal(url,'/api/auth/login');
    assert.equal(opts.credentials,'same-origin');
    assert.deepEqual(JSON.parse(opts.body),{login:'ТЕСТ01'});
  }
});

test('Вход привязывает обе части сайта к одной вкладке, черновик другого ученика изолирован',async()=>{
  const storage=new Map([['bazis.pending.other','{}']]);
  const {context,login:submit}=page(async(url,opts)=>{
    if (url==='/api/auth/login') return login();
    assert.equal(url,'/api/student/work');
    assert.equal(opts.headers['X-Bazis-Tab'],'tab1');
    return response({owner:'one',state:{}});
  },storage);
  await submit();
  assert.equal(context.reloads,1);
  assert.equal(storage.get('bazis.it.session.v1'),'tab1');
  assert.equal(JSON.parse(storage.get('bazis.it.tab.v1')).owner,'one');
  assert.equal(storage.get('bazis.pending.other'),'{}');
});

test('При истечении входа остаётся только черновик владельца. Он отправляется при повторном входе',async()=>{
  const storage=new Map(saved);
  const a=page(async(url,opts)=>opts.method==='GET'?response({revision:3,state:{}}):new Response(null,{status:401}),storage);
  a.context.axiomStore.setItem('axiom.study.v1','ответ');
  await a.find('.ax-retry').onclick();
  assert.equal(a.context.reloads,1);
  assert.equal(storage.has('bazis.it.session.v1'),false);
  assert.equal(storage.has('bazis.math.v1'),false);
  assert.equal(storage.has('bazis.math.pending.one'),true);
  for (const [k,v] of saved) if (k!=='bazis.math.v1') storage.set(k,v);
  const writes=[];
  const b=page(async(url,opts)=>{
    writes.push([url,JSON.parse(opts.body)]);
    return response({revision:4});
  },storage);
  await b.find('.ax-retry').onclick();
  assert.deepEqual(writes,[['/api/student/math',{revision:3,state:{'axiom.study.v1':'ответ'}}]]);
  assert.equal(JSON.parse(storage.get('bazis.math.v1')).dirty,false);
  assert.equal(storage.has('bazis.math.pending.one'),false);
});

test('Поздний ответ чтения не затирает более свежую запись',async()=>{
  let finish;
  const read=new Promise(resolve=>{finish=resolve;});
  const {context,find,storage}=page(async(url,opts)=>opts.method==='GET'?read:response({revision:4}),new Map(saved));
  context.axiomStore.setItem('axiom.study.v1','новая версия');
  await find('.ax-retry').onclick();
  finish(response({revision:3,state:{}}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(context.reloads,0);
  assert.equal(JSON.parse(storage.get('bazis.math.v1')).revision,4);
});

test('Гостевая ссылка не запускает клиент кабинета, обычная сохраняет тему при переходе',()=>{
  function open(path,referrer=''){
    const location=new URL(path,'https://gim5.github.io');
    let destination;
    location.replace=url=>{destination=url};
    const context={location,URL,document:{referrer,addEventListener(){}},addEventListener(){},
      history:{state:null,replaceState(_,title,url){location.href=url.href}}};
    vm.runInNewContext(source,context);
    assert.equal(context.axiomStore,undefined);
    return {destination,location};
  }
  assert.equal(open('/axiom/lessons.html?grade=9#algebra').destination,
    'https://bazis5.ru/math/lessons.html?grade=9#algebra');
  assert.equal(open('/axiom/?guest=1').destination,undefined);
  assert.equal(open('/axiom/lessons.html#algebra','https://gim5.github.io/axiom/?guest=1').location.search,'?guest=1');
  assert.equal(open('/axiom/','https://other.invalid/axiom/?guest=1').destination,'https://bazis5.ru/math/');
});
