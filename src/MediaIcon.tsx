import React from 'react'

// A single 80px sprite for cards without cover art.
export function MediaIcon(){
 return <svg className="mediaIcon" viewBox="0 0 80 80" shapeRendering="crispEdges" aria-hidden="true">
  <path fill="#100e29" opacity=".42" d="M10 62h61v3h-5v2H15v-2h-5z"/>
  <g fill="var(--gold,#ffdc78)">
   <path d="M15 10h2v3h3v2h-3v3h-2v-3h-3v-2h3zM72 42h2v2h2v2h-2v2h-2v-2h-2v-2h2zM8 54h2v2H8z"/>
  </g>
  <path fill="#fff" d="M26 10h2v2h-2zM5 23h2v2H5zM73 20h2v2h-2zM16 60h2v2h-2z"/>
  {/* Cartridge with a miniature sunset label and exposed contacts */}
  <path fill="#100e29" d="M36 8h32v3h4v37h-4v3H36v-3h-3V11h3z"/>
  <path fill="#8485ac" d="M37 10h30v3h3v33H35V13h2z"/>
  <path fill="#454669" d="M37 12h30v2h2v31H37z"/>
  <path fill="#b0b5d5" d="M39 10h25v1H39zM36 14h1v27h-1z"/>
  <path fill="#23213e" d="M39 16h30v23H39zM40 42h26v6H40zM43 12h18v2H43z"/>
  <path fill="#8b6ff0" d="M41 18h26v19H41z"/>
  <path fill="#fd7095" d="M41 22h26v15H41z"/>
  <path fill="#ffae6c" d="M41 28h26v9H41z"/>
  <path fill="#fff093" d="M54 21h6v2h2v2h1v5H51v-5h1v-2h2z"/>
  <path fill="#583489" d="M41 26h5v2h3v2h4v2h8v-2h3v-3h3v10H41z"/>
  <path fill="#231b4a" d="M41 30h4v2h5v2h13v-2h4v5H41z"/>
  <path fill="#65edee" d="M51 33h8v1h-8zM55 35h7v1h-7z"/>
  {[42,46,50,54,58,62].map(x=><rect key={x} x={x} y="43" width="3" height="4" fill="#ffd672"/>)}
  {/* Iridescent disc */}
  <path fill="#100e29" d="M20 18h12v2h5v3h4v4h3v5h2v12h-2v5h-3v4h-4v3h-5v2H20v-2h-5v-3h-4v-4H8v-5H6V32h2v-5h3v-4h4v-3h5z"/>
  <path fill="#afa0ef" d="M21 20h10v2h5v3h3v3h3v5h2v10h-2v5h-3v3h-3v3h-5v2H21v-2h-5v-3h-3v-3h-3v-5H8V33h2v-5h3v-3h3v-3h5z"/>
  <path fill="#77efef" d="M21 20h9l-4 18-16 5H8V33h2v-5h3v-3h3v-3h5zM26 38l16-5h2v10h-2v5h-3v3h-3z"/>
  <path fill="#fff" d="M16 22h5v-2h6l-1 18-13-10v-3h3zM26 38l16 5v5h-3v3h-3v3z"/>
  <path fill="#fff399" d="M16 25h3l7 13-13-10h3zM26 38l13 10v3h-3z"/>
  <path fill="#f89edb" d="M31 22h5v3h3l-13 13zM10 43l16-5-10 13h-3v-3h-3z"/>
  <path fill="#655498" d="M22 30h8v2h2v2h2v8h-2v2h-2v2h-8v-2h-2v-2h-2v-8h2v-2h2z"/>
  <path fill="#fafaff" d="M23 32h6v2h3v8h-3v2h-6v-2h-3v-8h3z"/>
  <path fill="#17172f" d="M24 34h4v1h2v6h-2v1h-4v-1h-2v-6h2z"/>
  {/* Controller */}
  <path fill="#100e29" d="M31 41h31v2h4v4h2v6h2v11h-2v3h-3v2h-7v-2h-3v-3h-3v-2H40v2h-3v3h-3v2h-7v-2h-3v-3h-2V53h2v-6h2v-4h5z"/>
  <path fill="#9697c5" d="M31 43h30v2h4v4h1v5h2v9h-2v2h-2v2h-5v-2h-3v-3h-3v-2H39v2h-3v3h-3v2h-5v-2h-2v-2h-2v-9h2v-5h1v-4h4z"/>
  <path fill="#eeeafd" d="M31 43h30v2h3v4h2v12h-2v2h-5v-2h-3v-3H36v3h-3v2h-5v-2h-2V49h2v-4h3z"/>
  <path fill="white" d="M31 43h30v2H31z"/>
  <path fill="#272341" d="M32 48h4v4h4v4h-4v4h-4v-4h-4v-4h4zM42 54h3v2h-3zM47 54h3v2h-3zM53 53h5v5h-5zM59 48h5v5h-5z"/>
  <path fill="#f73d70" d="M59 47h5v4h-5z"/>
  <path fill="#389dea" d="M53 52h5v4h-5z"/>
  <path fill="#fff" d="M60 48h2v1h-2zM54 53h2v1h-2z"/>
 </svg>
}
