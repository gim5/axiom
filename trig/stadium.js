/* The runner follows the centre of lane 3. All positions are relative to O. */
(()=>{
'use strict';
function field(id){
 const key='stadium-'+id;
 const url=name=>'url(#'+key+'-'+name+')';
 const rings=[150.6,160.2,169.8,179.4].map(r=>`<circle r="${r}"/>`).join('');
 const ends=[0,180].map(angle=>`
  <g transform="rotate(${angle})">
   <path d="M-42-102v33h84v-33M-19-102v12h38v-12M-16-69a19 19 0 0 0 32 0"/>
   <path d="M-66-97a5 5 0 0 0 5-5m122 0a5 5 0 0 0 5 5"/>
   <circle cy="-79" r="1.3" fill="white" stroke="none"/>
   <path d="M-8-102v-5H8v5" fill="#fff" fill-opacity=".26" stroke-width="1.7"/>
  </g>`).join('');
 const stands=[194,199,204].map((r,i)=>{
  const length=r*Math.PI/12;
  return `<circle r="${r}" stroke="${['#98acc5','#aebfd3','#c5d0e3'][i]}" stroke-width="4" stroke-dasharray="${length-5} 5" stroke-dashoffset="-2.5"/>
   <circle r="${r}" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-dasharray="1 ${length/12-1}"/>`;
 }).join('');
 return `<defs>
  <pattern id="${key}-mow" width="32" height="32" x="-16" y="-16" patternUnits="userSpaceOnUse">
   <path d="M0 0H32V16H0Z" fill="#d2ffa4" opacity=".115"/>
  </pattern>
  <linearGradient id="${key}-grass" x2=".35" y2="1">
   <stop stop-color="#4fbb80"/><stop offset="1" stop-color="#20916e"/>
  </linearGradient>
  <linearGradient id="${key}-clay" x2=".45" y2="1">
   <stop stop-color="#ed906b"/><stop offset=".58" stop-color="#de6e52"/><stop offset="1" stop-color="#c95443"/>
  </linearGradient>
  <radialGradient id="${key}-edge">
   <stop offset=".85" stop-color="#143a44" stop-opacity="0"/>
   <stop offset="1" stop-color="#143a44" stop-opacity=".2"/>
  </radialGradient>
 </defs>
 <g fill="none">
  <circle r="208.5" fill="#e1e9f4"/>
  ${stands}
  <circle r="190.6" stroke="#7186a4" stroke-width="1.8"/>
  <circle r="189" fill="${url('clay')}" stroke="#fff" stroke-width="1.5"/>
  <circle r="165" stroke="#973331" stroke-opacity=".22" stroke-width="9.6"/>
  <g stroke="#fff" stroke-opacity=".8" stroke-width=".92">${rings}</g>
  <path d="M141 0H189" stroke="#fff" stroke-width="3"/>
  <circle r="141" fill="${url('grass')}" stroke="white" stroke-width="2"/>
  <circle r="139.8" fill="${url('mow')}"/>
  <circle r="139.8" fill="${url('edge')}"/>
  <g stroke="white" opacity=".62" stroke-width="1.25">
   <rect x="-66" y="-102" width="132" height="204"/>
   <path d="M-66 0H66"/>
   <circle r="19"/>
   <circle r="1.5" fill="white" stroke="none"/>
   ${ends}
  </g>
 </g>`;
}

// Shoulders and pelvis counter-rotate. Feet and hands on the same side
// swing in opposite directions, with the heel lifting on the recovery.
function runner(id,phase){
 const swing=Math.sin(phase*2*Math.PI), rise=Math.cos(phase*2*Math.PI);
 let legs='',arms='';
 for(const side of [-1,1]){
  const t=side*swing, shoulder=1.6*t, knee=4-10*t;
  const foot=7-9*t+3*side*rise, hand=-5+10*t+1.5*side*rise;
  const x=4.5*side, width=side*(11+1.5*rise*side);
  legs+=`<g transform="translate(${x} 0)">
   <path d="M0 5L${-side} ${knee}L${side} ${foot}" stroke="#ad6040" stroke-width="4.3"/>
   <path d="M0 5L${-side} ${knee}" stroke="#1b2b4a" stroke-width="6.3"/>
   <path d="M${side} ${foot+1}l${-side} -4" stroke="#fff" stroke-width="4.5"/>
   <path d="M${side} ${foot+1}l${-side} -2" stroke="#c6ecff" stroke-width="2.8"/>
  </g>`;
  arms+=`<path d="M${8*side} ${shoulder}L${width} ${shoulder+4*t+2}L${width+side} ${hand}" stroke="#88432e" stroke-width="5.6"/>
  <path d="M${8*side} ${shoulder-.6}L${width} ${shoulder+4*t+1.4}L${width+side} ${hand}" stroke="#ffb57d" stroke-width="4.4"/>
  <circle cx="${width+side}" cy="${hand}" r="2.5" fill="#ffd1a0"/>`;
 }
 return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
  <ellipse cx="1" cy="3" rx="14" ry="13" fill="#351421" opacity=".24"/>
  ${legs}
  <g transform="rotate(${-9*swing})">
   <rect x="-7" y="3" width="14" height="8" rx="3.5" fill="#152342"/>
  </g>
  ${arms}
  <g transform="rotate(${11*swing})">
   <path d="M-8-5Q0-8 8-5L8 1 6 8Q0 10-6 8L-8 1Z" fill="#224db7" stroke="#142c61" stroke-width="1.2"/>
   <path d="M-7-4Q0-7 7-4L5 6Q0 8-5 6Z" fill="#377bff"/>
   <path d="M-7-4L-6 2M7-4 6 2" stroke="#ffdf4a" stroke-width="2"/>
   <rect x="-3.6" y="2" rx=".8" width="7.2" height="4.5" fill="white"/>
  </g>
  <g transform="translate(${.7*swing} ${-4-.7*Math.abs(swing)})">
   <ellipse rx="6" ry="6.4" cy=".6" fill="#193659" opacity=".4"/>
   <ellipse rx="6" ry="5.3" cy="-1" fill="#fcb17d"/>
   <ellipse rx="5.2" ry="5.7" fill="#302035"/>
   <path d="M-4-1Q-1-6 3-3" stroke="#674850" stroke-width="1.6"/>
  </g>
 </g>`;
}
globalThis.TrigStadium={field,runner};
})();
