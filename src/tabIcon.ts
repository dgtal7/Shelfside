// Draw at tab scale. Only known shapes and six-digit colors enter the SVG.
const marks={
 Turbo:['#082163','#50efed','#ffe340','M9 1h5l-4 5h4L4 15l2-6H2z','M10 2h2L7 7H5z'],
 Orchard:['#291d48','#ff6650','#ffda55','M3 5h4v1h2V5h4v1h2v6h-1v2h-2v1H9v-1H7v1H4v-1H2v-2H1V7h2z','M7 2h2v3H7zM10 1h4v2h-4zM4 7h2v3H4z'],
 Keep:['#270f31','#ff8098','#ffd595','M1 3h2v2h1V3h2v5h4V3h2v2h1V3h2v12h-5v-4H6v4H1z','M7 1h2v5H7zM3 8h1v2H3zM12 8h1v2h-1z'],
 Arcade:['#17152f','#58f3db','#ffd56d','M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zM6 6v4h4V6z','M4 4h3v1H5v2H3V5h1zM9 11h2V9h2v2h-1v1H9z']
}
export function tabIcon(design,logo='/icon.svg'){
 if(logo!=='/icon.svg'||design.skin==='Classic')return logo
 const id=Object.hasOwn(marks,design.world)?design.world:'Arcade'
 const [bg,primary,secondary,shape,detail]=marks[id]
 const color=(value,fallback)=>/^#[a-f0-9]{6}$/i.test(value)?value:fallback
 const a=color(design.primary,primary),b=color(design.secondary,secondary)
 const [ink,highlight]=id==='Turbo'?[b,a]:[a,b]
 const [r,g,blue]=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16))
 const tile=r*.299+g*.587+blue*.114<112?'#fff9ec':bg
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="32" height="32"><rect width="16" height="16" rx="3" fill="${tile}"/><g shape-rendering="crispEdges"><path fill="${ink}" fill-rule="evenodd" d="${shape}"/><path fill="${highlight}" d="${detail}"/></g></svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}
