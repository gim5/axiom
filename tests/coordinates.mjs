import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

const source=readFileSync(new URL('../coordinates.html',import.meta.url),'utf8')
const lessons=[...source.matchAll(/<article [^>]*id="lesson-(\d+)"[^>]*>([\s\S]*?)<\/article>/g)]

test('Декартовы координаты. Ключи этапов в каждом уроке различны',()=>{
  assert.equal(lessons.length,12)
  for(const [,number,body] of lessons){
    const cards=[...body.matchAll(/<section\b([^>]*)>/g)].map(([,attrs])=>attrs.match(/data-card="([^"]+)"/)?.[1])
    assert.ok(cards.length && cards.every(Boolean),'Урок '+number)
    assert.equal(new Set(cards).size,cards.length,'Урок '+number)
  }
})

test('У каждого примера № 296, 297, 327 и 328 есть отдельная строка ответа',()=>{
  for(const [id,count] of [[296,2],[297,2],[327,4],[328,4]]){
    const task=source.split('data-card="ex'+id+'"')[1].split('</section>')[0]
    const [questions,answers]=task.split('<summary>Ответы</summary>')
    const items=markup=>[...markup.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1])
    assert.equal(items(questions).length,count)
    const values=items(answers)
    assert.equal(values.length,count)
    if(id===296)assert.deepEqual(values,['(4; 3)','(−1,5; 3)'])
    if(id===297)assert.deepEqual(values,['B (1; 6)','B (2; −3)'])
  }
})
