import assert from 'node:assert/strict'
import {ask,seal,unseal} from './ai.ts'
import {randomBytes} from 'node:crypto'
const k=randomBytes(32),encrypted=seal({key:'test-only'},k)
assert.equal(unseal(encrypted,k).key,'test-only')
assert.throws(()=>unseal(encrypted,randomBytes(32)))
for(const provider of ['OpenAI','Ollama','Gemini']){
 const settings={provider,key:'test-only',model:'unit-test'}
 const text='{"items":[{"title":"Fixture title 1"}]}'
 let calls=0
 const stub=async (url,opts)=>{
  calls++
  assert.ok(!url.includes(settings.key)&&!opts.body.includes(settings.key))
  return {ok:true,json:async()=>({response:text,candidates:[{content:{parts:[{text}]}}],output:[{content:[{type:'output_text',text}]}]})}
 }
 await assert.rejects(ask({provider},settings,stub))
 assert.equal(calls,0)
 assert.equal((await ask({provider,consent:provider,data:'test'},settings,stub))[0].title,'Fixture title 1')
 assert.equal(calls,1)
}
