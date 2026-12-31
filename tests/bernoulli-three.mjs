import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../bernoulli-series.js',import.meta.url),'utf8')
const extract=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b))
const math=runInNewContext(extract('const choose=','const paint=')+extract('function matches(','recap.innerHTML=')+';({words,matches})')
test('Серии Бернулли: полный набор исходов, любое перечисление, дроби и числа',()=>{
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
test('Бернулли 3: подсказка без ответа, повторная попытка и сохранение ввода',()=>{
 const winter=readFileSync(new URL('../winter27.js',import.meta.url),'utf8')
 const start=winter.indexOf(" forms.forEach((f,i)=>{\n  const out=f.querySelector('output')".replace(/\n/g,winter.includes('\r\n')?'\r\n':'\n'))
 const end=winter.indexOf(' const checked=state.checked',start)
 assert.ok(start>=0&&end>start)
 const field={value:'',setAttribute(){},removeAttribute(){}},out={dataset:{hint:'Подсказка'},style:{}}
 const form={dataset:{answer:'0.16'},querySelector:s=>({input:field,output:out,label:{}})[s]}
 let saved,checked
 runInNewContext(winter.slice(start,end),{
   forms:[form],keepAnswers:()=>{saved=field.value},rememberChecks:()=>{checked=!!out.textContent}
 })
 const send=value=>{field.value=value;form.oninput();form.onsubmit({preventDefault(){}})}
 send('');assert.match(out.textContent,/Введите ответ/)
 send('0,3');assert.equal(saved,'0,3');assert.equal(checked,true)
 assert.match(out.textContent,/Подсказка/);assert.doesNotMatch(out.textContent,/0[.,]16/)
 send('0,096');assert.match(out.textContent,/Третий исход/)
 send('4/25');assert.match(out.textContent,/Верно/)
 send('16%');assert.match(out.textContent,/Верно/)
 field.value='';form.oninput();assert.equal(checked,false)
})
test('Бернулли 3: самостоятельная открывается только из локального файла',()=>{
 const classwork=readFileSync(new URL('../classwork.js',import.meta.url),'utf8')
 assert.match(classwork,/input type="file"/)
 assert.doesNotMatch(source,/thirdPaper|Вариант [12]/)
 assert.doesNotMatch(classwork,/data-builtin|builtIn/)
 assert.ok(Math.abs((1/3)**2*(2/3)**3-8/243)<1e-12)
})
