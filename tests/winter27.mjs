import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../winter27.js',import.meta.url),'utf8')
const line=name=>source.split('\n').find(l=>l.trimStart().startsWith('const '+name+' =')||l.trimStart().startsWith('const '+name+'='))
const model=runInNewContext(['box','gift','all','k','mass','wins'].map(line).join('\n')+'\n;({gift,all,mass,wins})')
test('Печать отображается только на коробке с успехом, независимо от позиции',()=>{
 for(const series of model.all(5)) for(const result of series){
  assert.equal(model.gift(result).includes('class="stamp"'),result==='У')
 }
 assert.notEqual(model.gift('У'),model.gift('Н'))
 assert.match(source,/\+gift\(c\)\+c/)
})
test('Четыре условия лотереи: верные исходы и вероятности при p = 1/4',()=>{
 const words=model.all(3)
 const counts=[1,4,3,7],probabilities=[9,16,27,37]
 for(let rule=0;rule<4;rule++){
  const matching=words.filter(w=>model.wins(rule,w))
  assert.equal(matching.length,counts[rule])
  assert.equal(matching.reduce((sum,w)=>sum+model.mass(w,.25),0),probabilities[rule]/64)
  assert.equal(model.wins(rule,'УН'),false)
  assert.equal(model.wins(rule,'ННН'),false)
 }
 assert.equal(model.wins(3,'УУУ'),true)
 assert.equal(model.wins(2,'УУУ'),false)
})
