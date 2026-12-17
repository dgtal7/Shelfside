// First release under each regional name. Keep platform values independent of the display year.
// Base inventory checked against local LaunchBox Platforms.xml, with regional and hardware additions.
const systems={
 Nintendo:'1977 Color TV-Game|1980 Nintendo Game & Watch|1983 Famicom|1985 NES|1986 Nintendo Famicom Disk System|1989 Nintendo Game Boy|1990 Super Famicom|1991 SNES|1995 Nintendo Satellaview|1995 Nintendo Virtual Boy|1996 Nintendo 64|1998 Nintendo Game Boy Color|1999 Nintendo 64DD|2001 Nintendo Game Boy Advance|2001 Nintendo GameCube|2001 Nintendo Pokémon Mini|2003 Game Boy Advance SP|2004 Nintendo DS|2005 Game Boy Micro|2006 Nintendo DS Lite|2006 Nintendo Wii|2008 Nintendo DSi|2009 Nintendo DSi XL|2011 Nintendo 3DS|2012 Nintendo 3DS XL|2012 Nintendo Wii U|2013 Nintendo 2DS|2014 New Nintendo 3DS|2014 New Nintendo 3DS XL|2016 NES Classic Edition|2017 Nintendo Switch|2017 New Nintendo 2DS XL|2017 SNES Classic Edition|2019 Nintendo Switch Lite|2021 Nintendo Switch OLED|2025 Nintendo Switch 2',
 Sega:'1983 Sega SG-1000|1983 Sega SC-3000|1984 Sega SG-1000 II|1985 Sega Mark III|1986 Sega Master System|1988 Sega Mega Drive|1989 Sega Genesis|1990 Sega Game Gear|1991 Sega Mega-CD|1992 Sega CD|1993 Sega Pico|1994 Sega 32X|1994 Sega Saturn|1994 Sega CD 32X|1995 Sega Nomad|1998 Sega Dreamcast VMU|1998 Sega Dreamcast|2019 Mega Drive Mini|2020 Game Gear Micro|2022 Mega Drive Mini 2',
 Sony:'1994 Sony PlayStation|1999 Sony PocketStation|2000 PS one|2000 Sony PlayStation 2|2004 Sony PSP|2006 Sony PlayStation 3|2009 PSP Go|2009 Sony PSP Minis|2011 Sony PlayStation Vita|2013 PlayStation TV|2013 Sony PlayStation 4|2016 PlayStation 4 Pro|2018 PlayStation Classic|2020 Sony PlayStation 5|2023 PlayStation Portal|2024 PlayStation 5 Pro',
 Microsoft:'2001 Microsoft Xbox|2005 Microsoft Xbox 360|2013 Microsoft Xbox One|2016 Xbox One S|2017 Xbox One X|2020 Xbox Series X|2020 Xbox Series S',
 Atari:'1975 Home Pong|1977 Atari 2600|1982 Atari 5200|1986 Atari 7800|1987 Atari XEGS|1989 Atari Lynx|1993 Atari Jaguar|1995 Atari Jaguar CD|2021 Atari VCS|2023 Atari 2600+|2024 Atari 7800+',
 NEC:'1987 PC Engine|1988 PC Engine CD-ROM²|1989 NEC TurboGrafx-16|1989 NEC TurboGrafx-CD|1989 PC Engine SuperGrafx|1990 PC Engine GT|1991 TurboExpress|1991 PC Engine Duo|1992 TurboDuo|1994 NEC PC-FX|2020 PC Engine Mini',
 SNK:'1990 SNK Neo Geo MVS|1990 SNK Neo Geo AES|1994 SNK Neo Geo CD|1995 Neo Geo CDZ|1998 SNK Neo Geo Pocket|1999 SNK Neo Geo Pocket Color|2012 Neo Geo X|2018 Neo Geo Mini',
 Bandai:'1979 Bandai Super Vision 8000|1994 Playdia|1996 Pippin Atmark|1999 WonderSwan|2000 WonderSwan Color|2002 SwanCrystal',
 '3DO / Panasonic':'1993 3DO Interactive Multiplayer|2001 Panasonic Q',
 Amstrad:'1990 Amstrad GX4000',Analogue:'2017 Analogue Nt mini|2018 Super Nt|2019 Mega Sg|2021 Analogue Pocket',
 APF:'1978 APF MP-1000|1979 APF Imagination Machine',Arduboy:'2016 Arduboy',ASUS:'2023 ROG Ally|2024 ROG Ally X',
 Bally:'1977 Bally Astrocade',Blaze:'2020 Evercade|2021 Evercade VS|2022 Evercade EXP',
 Casio:'1983 Casio PV-1000|1995 Casio Loopy',Coleco:'1976 Telstar|1982 ColecoVision',Commodore:'1991 Commodore CDTV|1993 Commodore Amiga CD32',
 'Creatonic / Welback':'1993 Mega Duck',Emerson:'1982 Emerson Arcadia 2001',Entex:'1982 Entex Adventure Vision',
 Epoch:'1981 Cassette Vision|1984 Epoch Super Cassette Vision|1984 Epoch Game Pocket Computer',
 Fairchild:'1976 Fairchild Channel F',Fujitsu:'1993 Fujitsu FM Towns Marty',Funtech:'1995 Funtech Super Acan',
 GamePark:'2001 GamePark GP32|2005 GP2X|2009 GP2X Wiz|2010 Caanoo',GCE:'1982 GCE Vectrex',Hartung:'1990 Hartung Game Master',
 Interton:'1978 Interton VC 4000',Lenovo:'2023 Legion Go',Magnavox:'1972 Magnavox Odyssey|1978 Magnavox Odyssey 2',
 Mattel:'1979 Mattel Intellivision|2006 Mattel HyperScan',Meta:'2019 Oculus Quest|2020 Quest 2|2022 Quest Pro|2023 Quest 3|2024 Quest 3S',
 Nokia:'2003 Nokia N-Gage|2004 N-Gage QD',NVIDIA:'2013 Shield Portable|2015 Shield TV',Ouya:'2013 Ouya',
 Panic:'2022 Playdate',Philips:'1978 Videopac G7000|1983 Philips Videopac+|1991 Philips CD-i',
 Pioneer:'1993 Pioneer LaserActive',RCA:'1977 RCA Studio II',Sharp:'1986 Twin Famicom',SSD:'2004 XaviXPORT',
 Tapwave:'2003 Tapwave Zodiac',Tiger:'1997 Tiger Game.com',Tsukuda:'1983 Othello Multivision',Uzebox:'2008 Uzebox',
 Valve:'2022 Steam Deck|2023 Steam Deck OLED','VM Labs':'2000 Nuon',VTech:'1982 VTech CreatiVision|1988 VTech Socrates|2004 VTech V.Smile',
 Watara:'1992 Watara Supervision','Worlds of Wonder':'1987 WoW Action Max',ZAPiT:'2005 Game Wave Family Entertainment System'
}
const aliases={NES:'Nintendo Entertainment System',SNES:'Super Nintendo Entertainment System',Famicom:'Family Computer','Sony PlayStation':'PS1 PSX','Sony PlayStation Vita':'PS Vita','Nintendo Game Boy Advance':'GBA','Nintendo Game Boy Color':'GBC','Nintendo GameCube':'GCN','Nintendo 64':'N64','Nintendo Famicom Disk System':'FDS','Sega Mega Drive':'MD','Sega Dreamcast':'DC'}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9\u0080-\uffff]/g,'')
export const consoles=Object.entries(systems).flatMap(([maker,rows])=>rows.split('|').map(row=>{
 const name=row.slice(5),year=Number(row.slice(0,4))
 const alias=aliases[name]||name.replace('Sony PlayStation ','PS')
 return {maker,name,year,alias}
}).sort((a,b)=>a.year-b.year))
export function platformList(custom:string[]=[]){
 const rows=[...consoles]
 const seen=new Set(rows.map(r=>norm(r.name)))
 function append(maker,names){
  for(const name of names)if(name?.trim()&&!seen.has(norm(name))){
   seen.add(norm(name));rows.push({maker,name,year:0,alias:''})
  }
 }
 append('Computer & mobile',['PC','Windows','Mac','Linux','MS-DOS','Android','iOS','MSX','MSX2','Amiga','Commodore 64','Sharp X68000','NEC PC-9801','ZX Spectrum'])
 append('Other',['Arcade','Pinball','PICO-8','WASM-4'])
 append('Custom',custom)
 return rows
}
export function matchesPlatform(row,query){
 return query.trim().split(/\s+/).every(part=>[row.name,row.maker,row.alias,String(row.year)].some(v=>norm(v).includes(norm(part))))
}
export function categoryLabel(x){
 if(['Digital game','Digital'].includes(x.category))return 'Digital'
 if(['Game','Physical','Video game'].includes(x.category))return x.medium==='Digital'?'Digital':'Physical'
 return x.category
}
export function withCategory(x,label){
 const medium=x.medium==='Digital'?'':x.medium
 if(label==='Digital')return {...x,category:'Digital game',medium:'Digital'}
 return {...x,category:label==='Physical'?'Game':label,medium}
}
