import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../bernoulli-series.js',import.meta.url),'utf8')
const extract=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b))
const math=runInNewContext(extract('const choose=','const paint=')+extract('function matches(','// Lesson 3 tracks')+';({words,matches})')
test('Бернулли 3: полный набор исходов, любое перечисление, дроби и числа',()=>{
 const all=math.words(3).join(' ')
 assert.equal(math.words(3).length,8)
 assert.equal(new Set(math.words(3)).size,8)
 assert.equal(math.matches(math.words(3).reverse().join('\n'),all),true)
 assert.equal(math.matches(math.words(3).join(', '),all),true)
 assert.equal(math.matches(math.words(3).slice(1).join(' '),all),false)
 assert.equal(math.matches('УУУ '+math.words(3).slice(1).join(' '),all),false)
 assert.equal(math.matches('16/486','8/243'),true)
 assert.equal(math.matches('0,03125','1/32'),true)
 assert.equal(math.matches('0,25','1/4'),true)
 assert.equal(math.matches('0,5','1/4'),false)
 assert.equal(math.matches('1/0','1/4'),false)
 assert.equal(math.matches('1, 4; 6\n4 1','1 4 6 4 1'),true)
})
test('Бернулли 3: ответ не открывается после первой ошибки; прогноз и прогресс учитываются',()=>{
 const field={value:''},out={},form={},details={open:false},solution={hidden:true,querySelector:()=>details},reveal={hidden:true}
 const block={classList:{add(){}},lastElementChild:solution,querySelector:s=>({
  'input,textarea,select':field,output:out,form,'.third-reveal':reveal
 })[s]}
 const card={append(){}},parent={append(){}}
 let count=0,attempt=0
 const progress={}
 const task=runInNewContext(extract('function task(','function matches(')+';task',{
  document:{createElement:t=>t==='article'?card:block},textBlock:x=>x,fold:()=>'',matches:math.matches,
  thirdProgress:progress,saveThird:(key,raw,status)=>{progress[key]={raw,status};count++},
  clearThird:key=>delete progress[key]
 })
 task(parent,'Проверка',[{label:'Ответ',answer:'1/4',key:'test',hint:'Подсказка',solution:'Решение'}],'',{third:true,onAttempt:()=>attempt++})
 const send=value=>{field.value=value;form.onsubmit({preventDefault(){}})}
 send('');assert.equal(attempt,0);assert.equal(solution.hidden,true);assert.equal(reveal.hidden,true)
 send('0,3');assert.equal(attempt,1);assert.equal(solution.hidden,true);assert.equal(reveal.hidden,true)
 send('0,2');assert.equal(solution.hidden,true);assert.equal(reveal.hidden,false)
 reveal.onclick();assert.equal(solution.hidden,false);assert.equal(details.open,true);assert.equal(count,0)
 send('1/4');assert.equal(out.className,'ok');assert.equal(progress.test.status,'assisted')
 send('0,7');assert.equal(progress.test,undefined)
 // Direct correct answer in a fresh task.
 solution.hidden=true;details.open=false;reveal.hidden=true
 task(parent,'Выбор',[{label:'Ответ',answer:'a',key:'choice',choices:[['a','0 / 2'],['b','2 / 2']],hint:'',solution:''}],'',{third:true})
 send('a');assert.equal(progress.choice.status,'independent');assert.equal(solution.hidden,false)
})
test('Бернулли 3: варианты самостоятельной и проверка численных ответов',()=>{
 const paper=runInNewContext(extract('const thirdPaper=','function unit(')+';thirdPaper')
 const variants=paper.trim().split(/^Вариант [12][ \t]*\r?$/m)
 assert.equal(variants.length,3)
 for(const variant of variants.slice(1))assert.equal(variant.trim().split(/\n\s*\n/).length,3)
 assert.equal(2**6,64)
 assert.equal(2**7,128)
 assert.equal(0.5**4,1/16)
 assert.ok(Math.abs(0.3**2-0.09)<1e-12)
 assert.ok(Math.abs(0.3**2*0.7**2-0.0441)<1e-12)
 assert.ok(Math.abs(0.4**2-0.16)<1e-12)
 assert.ok(Math.abs(0.4**2*0.6**2-0.0576)<1e-12)
 assert.ok(Math.abs((1/3)**2*(2/3)**3-8/243)<1e-12)
})
