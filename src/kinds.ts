export const hardware=x=>['console','handheld','handheld console','home console'].includes(String(x.category||'').toLowerCase())
export const accessory=x=>['accessory','accessories','controller','peripheral','gamepad'].includes(String(x.category||'').toLowerCase())
