'use strict';
// 首頁插畫，全部是手寫 SVG：山水、帥帳、兵書、棋局、金印。不使用人物。
const ART_DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022 .05" numOctaves="4" seed="8"/><feDisplacementMap in="SourceGraphic" scale="26"/></filter>
<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".03 .2" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
<filter id="soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fb0b3"/><stop offset="1" stop-color="#e9efe6" stop-opacity="0"/></linearGradient>
<linearGradient id="midm" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4f7f7c"/><stop offset=".9" stop-color="#dfe9df" stop-opacity="0"/></linearGradient>
<linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#24564c"/><stop offset="1" stop-color="#9dbcae" stop-opacity=".1"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7e3a1"/><stop offset=".45" stop-color="#cf9f3a"/><stop offset=".7" stop-color="#f0d081"/><stop offset="1" stop-color="#93681a"/></linearGradient>
<linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6ead0"/><stop offset="1" stop-color="#c9a970"/></linearGradient>
<linearGradient id="roof" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#1c4a3d"/><stop offset=".45" stop-color="#3b7a66"/><stop offset="1" stop-color="#12352b"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7a4a26"/><stop offset="1" stop-color="#3f2411"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy=".72" r=".75"><stop stop-color="#ffdf94"/><stop offset=".45" stop-color="#c4803a"/><stop offset="1" stop-color="#3a1f12"/></radialGradient>
</defs></svg>`;
const peak=(x,w,y,b)=>`M${x-w} ${b}C${x-w*.62} ${b-10} ${x-w*.5} ${y+w*.62} ${x-w*.26} ${y+w*.3}C${x-w*.17} ${y+w*.08} ${x-w*.08} ${y} ${x} ${y}C${x+w*.12} ${y+2} ${x+w*.15} ${y+w*.24} ${x+w*.32} ${y+w*.4}C${x+w*.52} ${y+w*.62} ${x+w*.66} ${b-10} ${x+w} ${b}Z`;
// 遠景：貼滿首屏，留白給標題
const LANDSCAPE=`<svg class="land" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<circle cx="640" cy="120" r="46" fill="#e8c874" opacity=".55"/>
<g fill="url(#far)" filter="url(#ink)"><path d="${peak(80,170,130,520)}"/><path d="${peak(330,150,210,520)}"/><path d="${peak(560,170,170,540)}"/><path d="${peak(800,190,90,540)}"/><path d="${peak(980,150,150,540)}"/></g>
<ellipse cx="400" cy="400" rx="420" ry="34" fill="#fbfaf0" filter="url(#soft)" opacity=".9"/>
<g fill="url(#midm)" filter="url(#ink)"><path d="${peak(0,150,250,640)}"/><path d="${peak(215,120,350,640)}"/><path d="${peak(700,150,270,640)}"/><path d="${peak(900,170,220,640)}"/></g>
<ellipse cx="620" cy="510" rx="460" ry="30" fill="#fbfaf0" filter="url(#soft)" opacity=".85"/>
<g fill="url(#near)" filter="url(#ink)"><path d="${peak(110,190,430,720)}"/><path d="${peak(940,180,390,720)}"/></g>
<path d="M170 210q9-9 17 0 8-9 17 0M214 190q7-7 13 0 6-7 13 0M240 222q6-6 11 0 5-6 11 0" fill="none" stroke="#36544f" stroke-width="2.4" stroke-linecap="round"/></svg>`;
// 近景：帥帳、旗、棋局、竹簡、金印
const camp=ch=>{const g=[];for(let i=0;i<7;i++){const u=i/6;g.push(`M${176+u*76} 187L${162+u*104} 205`)}for(let i=0;i<5;i++){const u=i/4,y=187+u*18;g.push(`M${176-u*14} ${y}H${252+u*14}`)}
 const stone=(x,y,c)=>`<ellipse cx="${x}" cy="${y}" rx="4.3" ry="2.7" fill="${c}"/><ellipse cx="${x-1}" cy="${y-.9}" rx="1.5" ry=".7" fill="#fff" opacity="${c==='#1b1b1b'?.35:.9}"/>`;
 const roll=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="34" height="8" rx="4" fill="#d9c186" stroke="#6b4c1b" stroke-width=".8"/><path d="M7 .4v7.2M27 .4v7.2" stroke="#a4342a" stroke-width="2.2"/><path d="M11 1v6M15 1v6M19 1v6M23 1v6" stroke="#8d6d34" stroke-width=".7"/><ellipse cx="33" cy="4" rx="2" ry="3.4" fill="#8d6d34"/></g>`;
 return `<svg class="camp" viewBox="0 0 400 250" role="img" aria-label="山水間的帥帳，帳前案上有棋局、竹簡和金印">
<ellipse cx="205" cy="196" rx="190" ry="14" fill="#143a30" opacity=".35" filter="url(#soft)"/>
<path d="M-1400 244Q-300 224 0 214 80 188 190 198T400 190Q800 196 1700 240V252H-1400z" class="ground"/><path d="M-1400 244Q-300 224 0 214 80 188 190 198T400 190Q800 196 1700 240" fill="none" stroke="url(#gold)" stroke-width="2"/>
<path d="M96 108L62 190M334 108L368 188" stroke="#6b4c1b" stroke-width="1.6"/>
<path d="M104 108L90 198H340L326 108z" fill="url(#cloth)"/><path d="M126 112L116 198M146 112L140 198M284 112L290 198M306 112L315 198" stroke="#a98646" stroke-width="1" opacity=".7"/>
<path d="M172 112L156 198H274L258 112z" fill="url(#lamp)"/>
<g opacity=".8"><rect x="186" y="126" width="58" height="40" fill="#f0dcae" stroke="#5a3517" stroke-width="2.4"/><path d="M190 158l11-15 8 9 12-19 18 25M192 163q12-6 24 0t24-1" fill="none" stroke="#5a3517" stroke-width="1.4"/><path d="M215 166v12M190 178h50" stroke="#5a3517" stroke-width="2"/></g>
<path d="M172 112Q178 150 152 172L150 198H132Q150 160 146 112z" fill="url(#cloth)" stroke="#a98646"/><path d="M258 112Q252 150 278 172L280 198H298Q280 160 284 112z" fill="url(#cloth)" stroke="#a98646"/>
<path d="M151 170l11 5M279 170l-11 5" stroke="#a4342a" stroke-width="4" stroke-linecap="round"/>
<path d="M215 30C196 66 142 94 84 108Q215 122 346 108C288 94 234 66 215 30z" fill="url(#roof)"/>
<path d="M215 30C206 70 172 98 138 113M215 30C212 70 204 100 192 116M215 30C218 70 226 100 238 116M215 30C224 70 258 98 292 113" fill="none" stroke="#d8b45b" stroke-width="1.3" opacity=".85"/>
<path d="M84 108Q215 122 346 108l-3 9q-9 9-18 2-9 10-19 2-9 10-20 1-10 10-20 1-10 10-20 1-10 10-20 0-10 10-20 0-10 9-20-1-10 9-20-1-10 8-20-2-9 8-18-1-10 7-17-3z" fill="#a4342a" stroke="url(#gold)" stroke-width="1.6"/>
<path d="M215 30V12" stroke="#6b4c1b" stroke-width="2"/><path d="M216 12q16-5 30 3-14 1-30 9z" fill="#a4342a"/><circle cx="215" cy="30" r="5" fill="url(#gold)"/>
<g><path d="M44 58V214" stroke="#54351a" stroke-width="4"/><path d="M22 66H70" stroke="#54351a" stroke-width="3.4" stroke-linecap="round"/><circle cx="44" cy="56" r="4.4" fill="url(#gold)"/><path d="M25 68H67V150q-6 6-11 0-5 7-10 0-5 7-10 0-5 6-11 0z" fill="#f4e6c4" stroke="url(#gold)" stroke-width="2.6"/><text x="46" y="118" text-anchor="middle" font-size="31" class="bn">${ch}</text></g>
<g fill="#1a4638"><path d="M366 214q4-50-5-86" fill="none" stroke="#4a2f1a" stroke-width="6"/><ellipse cx="362" cy="122" rx="28" ry="10"/><ellipse cx="380" cy="144" rx="25" ry="9"/><ellipse cx="350" cy="152" rx="20" ry="7"/><ellipse cx="372" cy="104" rx="19" ry="8"/></g><g fill="#3d7a63" opacity=".8"><ellipse cx="358" cy="118" rx="19" ry="5"/><ellipse cx="376" cy="140" rx="17" ry="4.5"/><ellipse cx="370" cy="101" rx="12" ry="4"/></g>
<path d="M118 182H310L334 212H94z" fill="#94602f"/><path d="M118 182H310L334 212H94z" fill="none" stroke="#c98f4c" stroke-width="1"/><path d="M94 212H334V223H94z" fill="url(#wood)"/><path d="M106 223h16l-4 20h-9zM306 223h16l-3 20h-9z" fill="url(#wood)"/><path d="M94 217H334" stroke="url(#gold)" stroke-width="1.4"/>
<path d="M172 184H256L272 208H156z" fill="#e9c888" stroke="#7c5524"/><path d="M156 208H272V212H156z" fill="#a97b3d"/><path d="${g.join('')}" stroke="#6d4a1c" stroke-width=".8" fill="none"/>
${stone(188,191.5,'#1b1b1b')}${stone(201,196,'#fbfaf5')}${stone(214,191.5,'#1b1b1b')}${stone(214,200.5,'#fbfaf5')}${stone(229,196,'#1b1b1b')}${stone(242,191.5,'#fbfaf5')}${stone(199,200.5,'#1b1b1b')}${stone(246,200.5,'#fbfaf5')}
${roll(110,199)}${roll(119,191)}${roll(127,183.5)}
<g><path d="M283 190h24l5 5v13h-24l-5-5z" fill="url(#gold)" stroke="#7d5714"/><path d="M283 190l5 5h24M288 195v13" fill="none" stroke="#7d5714" stroke-width=".9"/><path d="M289 191q0-12 8-13 10 0 9 12z" fill="url(#gold)" stroke="#7d5714"/><circle cx="293" cy="180" r="4.6" fill="url(#gold)" stroke="#7d5714"/><path d="M288 204h24v4h-24z" fill="#a4342a"/></g></svg>`};
// 頁尾：城樓
const GATE=`<svg class="gate" viewBox="0 0 400 120" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><g fill="url(#midm)" filter="url(#ink)"><path d="${peak(120,90,34,130)}"/><path d="${peak(230,80,48,130)}"/><path d="${peak(370,90,20,130)}"/></g>
<path d="M286 108V66h6v5h7v-5h7v5h7v-5h7v5h7v-5h7v5h7v-5h7v5h7v-5h7v5h7v-5h6v42z" fill="#5b6f68"/><path d="M314 108V90a11 12 0 0 1 22 0v18z" fill="#26332f"/><path d="M301 66V52H350V66z" fill="#7d3a2b"/><path d="M291 54Q302 50 307 42H344Q349 50 360 54z" class="ground"/><path d="M310 42V34H341V42z" fill="#7d3a2b"/><path d="M300 36Q311 32 316 25H335Q340 32 351 36z" class="ground"/><path d="M291 54Q302 50 307 42M360 54Q349 50 344 42M300 36Q311 32 316 25H335Q340 32 351 36" fill="none" stroke="url(#gold)" stroke-width="1.4"/>
<path d="M0 100Q130 66 240 96T400 92V120H0z" class="ground"/><path d="M0 100Q130 66 240 96T400 92" fill="none" stroke="url(#gold)" stroke-width="2"/></svg>`;
const ICON={list:'M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10',card:'M5 4h14v16H5zM8.5 12l2.6 2.8L16 9',print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',big:'M3 19L8.5 6 14 19M5 14.5h7M15 19l3-7.5L21 19M16 16.5h4',idea:'M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0V18h-7z'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
document.body.insertAdjacentHTML('afterbegin',ART_DEFS);
