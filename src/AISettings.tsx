import React,{useState} from 'react'
import {api} from './forms.tsx'
export function AISettings({ai,change}){
 const [provider,P]=useState(ai.provider),[model,M]=useState(ai.model),[key,K]=useState('')
 const cloud=['Gemini','OpenAI'].includes(provider)
 async function apply(){
  try{const next=await api('ai',{provider,model,key});K('');change(next)}catch(e){alert(e.message)}
 }
 return <section className="panel"><h2>AI vision</h2>
 <p>Active provider · {ai.provider==='Off'?'Local OCR and barcode only':ai.provider+' / '+ai.model}. Each new editor starts with local recognition.</p>
 <div className="form"><label>Optional AI provider<select value={provider} onChange={e=>{P(e.target.value);K('');M(e.target.value===ai.provider?ai.model:'')}}>{['Off','Ollama','OpenAI','Gemini'].map(p=><option key={p}>{p}</option>)}</select></label>
 {provider!=='Off'&&<label>Vision model ID<input value={model} onChange={e=>M(e.target.value.trim())}/></label>}
 {cloud&&<label className="wide">API key<input type="password" autoComplete="new-password" placeholder={provider===ai.provider&&ai.configured?'Leave blank to retain saved key':'Required'} value={key} onChange={e=>K(e.target.value)}/></label>}</div>
 {cloud&&<p>Cloud requests can incur charges. Only the photo you approve is sent. Crop sensitive details first. Secrets are encrypted on this server.</p>}
 {provider==='Ollama'&&<p>Use an installed local vision model with cloud disabled. The PC must accept Docker connections to Ollama on port 11434.</p>}
 <p>Switching providers replaces the saved credential. Saving Off removes it. To use AI, choose the configured provider under Recognition, then Identify.</p>
 <button className="green" onClick={apply}>Save AI settings</button></section>
}
