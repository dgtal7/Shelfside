import {game} from './covers.ts'
import {consoles} from './platforms.ts'
import {hardware,accessory} from './kinds.ts'
export {hardware,accessory}
export const section=x=>hardware(x)?'Hardware':accessory(x)?'Accessories':game(x)?'Inventory':'Other'
export const headings={Inventory:'Games',Hardware:'Consoles & Handhelds',Accessories:'Accessories',Other:'Other collectibles',All:'All inventory'}
export const accessoryTypes=['Controller','Arcade stick','Steering wheel','Memory card','Expansion pack','Cable','Adapter','Power supply','Charger','Dock','Battery pack','Headset','Remote','Camera','Keyboard','Mouse','Carrying case','Stand','Other']
export const accessoryChecks=['Connector','Cable continuity','Power','Pairing','Buttons','D-pad','Analog sticks','Triggers','Vibration','Audio','Charging','Read / write']
export const accessoryParts=['Box','Manual','Cable','Adapter','Receiver','Dongle','Batteries','Battery cover','Wrist strap','Case','Mount']
export const unitParts=['Box','Manual','Controller','Power supply','Power cable','AV cable','HDMI cable','Memory card','Charger','Battery','Stylus','Dock','Carrying case','Packaging inserts']
export const unitChecks=['Power','Video output','Audio','Controller ports','Disc drive','Cartridge slot','Memory slots','Internal storage','Display','Buttons','Charging','Battery','Wireless']
export function updateSystem(x,platform){
 const maker=name=>consoles.find(c=>c.name===name)?.maker||''
 return {...x,platform,title:!x.title||x.title===x.platform?platform:x.title,
  maker:!x.maker||x.maker===maker(x.platform)?maker(platform):x.maker}
}
export function changeType(x,category){
 const next={...x,category}
 if(hardware(next))return {...next,medium:'Hardware'}
 if(accessory(next))return {...next,medium:'Accessory',accessoryType:category==='Controller'?'Controller':x.accessoryType||''}
 if(['Hardware','Accessory'].includes(next.medium))next.medium=''
 return next
}
