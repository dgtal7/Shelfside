import {recognize} from './vision.ts'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const data=execFileSync('convert',['-size','800x160','xc:white','-font','DejaVu-Sans','-pointsize','70','-gravity','center','-annotate','0','TEST GAME','jpg:-']).toString('base64')
const result=await recognize({data,provider:'Local'})
assert.match(result.text,/TEST GAME/i)
console.log('Offline OCR passed',result.confidence)
