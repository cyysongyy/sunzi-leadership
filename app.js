'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='sunzi-leadership-v1',EMPTY=()=>({ver:2,track:'biz',notes:{},choice:{},ir:{},edu:{},cases:{},review:{},pacts:[],cards:[],virtues:[],big:false});
const DAY=864e5,GAP=[1,3,7,21,60];
let canSave=true,timer=0,draft=null,step=0;
// 讀進來的資料（含備份檔）一律先檢查，壞掉的項目略過。
function clean(v){const d=EMPTY();if(!v||typeof v!=='object')return d;
 const arr=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[],num=x=>Number.isFinite(x)&&Math.abs(x)<8e15,int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n,str=x=>typeof x==='string'?x.slice(0,5000):'';
 if(['biz','ir','edu'].includes(v.track))d.track=v.track;
 // 第 2 版重寫了商業和教育的情境，舊的作答對不上新故事，所以不帶過來。筆記、約定和其他紀錄照舊。
 const same=v.ver===2;if(v.moved===true||!same&&[v.choice,v.edu].some(x=>x&&Object.keys(x).length))d.moved=true;
 for(let i=0;i<13;i++){['','ir','edu'].forEach(k=>{const n=str(v.notes?.[k+i]);if(n)d.notes[k+i]=n});const r=v.review?.[i],x=v.ir?.[i],o=same?v.edu?.[i]:null;
  if(x&&int(x.g,3))d.ir[i]={g:x.g,...(int(x.m,3)?{m:x.m}:{})};
  if(typeof o==='string'&&/^[012]{3}$/.test(o)&&new Set(o).size===3)d.edu[i]=o;
  if(same&&int(v.choice?.[i],3))d.choice[i]=v.choice[i];
  if(r&&num(r.due)&&int(r.n,GAP.length+1))d.review[i]={n:r.n,due:r.due};else if(d.choice[i]!=null||d.edu[i]||d.ir[i])d.review[i]={n:0,due:Date.now()+DAY}}
 ['biz','ir','edu'].forEach(k=>{for(let i=0;i<13;i++)if(int(v.cases?.[k+i],2))d.cases[k+i]=v.cases[k+i]});
 d.pacts=arr(v.pacts).map(p=>({...p,k:['ir','edu'].includes(p.k)?p.k:'biz'})).filter(p=>int(p.c,13)&&int(p.a,p.k==='biz'?5:2)&&num(p.due)).map(p=>({k:p.k,c:p.c,a:p.a,t:num(p.t)?p.t:p.due,due:p.due,...(str(p.res)?{res:str(p.res),end:num(p.end)?p.end:p.due}:{})}));
 d.cards=arr(v.cards).filter(r=>num(r.t)).map(r=>{const o={t:r.t};['q','me','you','need','gain','harm','mood','act','when','res'].forEach(k=>{if(str(r[k]))o[k]=str(r[k])});return o});
 d.virtues=arr(v.virtues).filter(x=>num(x.t)&&Array.isArray(x.s)&&x.s.length===5&&x.s.every(n=>int(n,11))).map(x=>({t:x.t,s:x.s}));
 d.big=v.big===true;return d}
let db=EMPTY();try{db=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));canSave=true}catch(e){canSave=false}return canSave}
const say=t=>{$('#live').textContent='';setTimeout(()=>$('#live').textContent=t,50)};
const FAIL='這個瀏覽器不允許儲存，請先複製內容。';
const applyBig=()=>document.documentElement.classList.toggle('big',db.big);applyBig();
const bigLabel=()=>db.big?'一般字':'放大字',bindBig=(b,t=b)=>b.onclick=()=>{db.big=!db.big;applyBig();save();t.textContent=bigLabel()};
let talk=0;const canTalk='speechSynthesis'in window,hush=()=>{talk++;if(canTalk)speechSynthesis.cancel();const b=$('#rd2');if(b)b.textContent='朗讀'};
const tools=()=>`<div class="tools">${canTalk?'<button class="btn alt small" id="rd2">朗讀</button>':''}<button class="btn alt small" id="bg">${bigLabel()}</button></div><p class="saved" id="tm2" role="status"></p>`;
function bindTools(get){bindBig($('#bg'));const r=$('#rd2');if(r)r.onclick=()=>{if(r.textContent==='停止'){hush();return}
  const vs=speechSynthesis.getVoices(),v=vs.find(x=>/^zh[-_](TW|Hant)/i.test(x.lang))||vs.find(x=>/^(zh|cmn)/i.test(x.lang)&&!/HK/i.test(x.lang));
  if(vs.length&&!v){$('#tm2').textContent='這台裝置沒有中文語音，請到系統設定加裝。';return}
  hush();const id=talk,parts=get().join('。').split(/(?<=[。？！])/).filter(x=>/[\u4e00-\u9fff]/.test(x));r.textContent='停止';$('#tm2').textContent='';
  const go=()=>{if(id!==talk)return;const t=parts.shift();if(!t){hush();return}const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';if(v)u.voice=v;u.rate=.95;u.onend=go;u.onerror=()=>{if(id===talk){hush();$('#tm2').textContent='朗讀沒有成功，請再按一次。'}};speechSynthesis.speak(u)};go()}}
const day=t=>new Date(t).toLocaleDateString('zh-TW',{year:'numeric',month:'long',day:'numeric'});
const refs=a=>`<div class="refs">${a.map(i=>`<a href="#${T().pre}${i+1}">${CHAPTERS[i].n}篇：${CHAPTERS[i].theme}</a>`).join('')}</div>`;
const foot=`<p class="foot">引用《孫子兵法》古籍原文，白話、守則與練習為重新撰寫。各版本用字略有不同。模擬情境的公司、國家、學校與人物都是虛構，用來練習判斷。標示「真實案例」的部分依所列出處寫成，和兵法的連結是本書的解讀。本 App 協助思考，不能取代法律、人事或醫療等專業意見。你寫的內容只存在這個瀏覽器，不會上傳。</p>`;

/* 三個領域：同一句兵法，三種互動 */
const TRACKS={
biz:{n:'商業領導',seal:'商',pre:'c',way:'做抉擇',how:'故事停在難題前，由你三選一，看後來怎麼了。',intro:'你剛接任上市公司執行長，十三個月內，要帶六千兩百人完成轉型。',m:['團隊信任','轉型進度'],ends:ENDINGS,mine:'換成你的故事',eg:'例如：董事會要求轉型，但業務主管反對新的做法',dq:'例如：要不要接受這家公司的併購提議',askT:'說說你現在的難題'},
ir:{n:'國際關係',seal:'邦',pre:'ir',way:'讀懂對方',how:'先猜對方真正在意什麼，再決定出哪一招，看對方怎麼回應。',intro:'你是島國「藍灣」的首席談判代表，一年內要和鄰國「北嶺」簽下海域協定。',m:['雙方互信','談判籌碼'],ends:IR_ENDS,mine:'放到真實世界看',eg:'例如：兩國為了關稅僵持很久，看不懂對方的意圖',dq:'例如：模擬聯合國裡，我方要不要接受這份提案',askT:'說說你想看懂的局勢'},
edu:{n:'教育領導',seal:'學',pre:'edu',way:'排先後',how:'三件事都該做，由你排順序，看先做哪一件會怎樣。',intro:'你是「青禾國中小」的新校長，三年少了四班，眼前是完整的一學年。',m:['教師信任','學生受益'],ends:EDU_ENDS,mine:'換成你的學校',eg:'例如：縣府要評估整併，家長和老師都反對',dq:'例如：要不要接受這項平板捐贈',askT:'說說學校現在的難題'}};
const KEYS=Object.keys(TRACKS),T=()=>TRACKS[db.track],hashOf=(k,i)=>'#'+TRACKS[k].pre+(i+1),noteKey=(k,i)=>(k==='biz'?'':k)+i;
const lesson=(k,i)=>{const c=CHAPTERS[i],x=k==='ir'?IR[i]:k==='edu'?EDU[i]:null;return x?{rule:x.rule,link:x.link,ask:x.ask,acts:x.acts,warn:x.warn||c.warn}:{rule:c.rule,link:'',ask:c.ask,acts:c.acts,warn:c.warn}};
// 每篇的結果：t、p 是兩個指標的變化，a 是讀者的做法；還沒完成回傳 null。
function score(k,i){if(k==='biz'){const o=STORY[i].o[db.choice[i]];return o?{t:o.t,p:o.p,a:o.a}:null}
 if(k==='ir'){const v=db.ir[i],o=v&&IR[i].m[v.m];return o?{t:o.t,p:o.p+(v.g===IR[i].ok?1:0),a:o.a}:null}
 const v=db.edu[i];if(!v)return null;const x=EDU[i],o=x.st[v[0]];return{t:o.t,p:v[0]===x.best[0]&&v!==x.best?0:o.p,a:'先做：'+o.a}}
const readIn=(k,i)=>!!score(k,i),read=i=>KEYS.some(k=>readIn(k,i)),count=(k=db.track)=>CHAPTERS.filter((_,i)=>readIn(k,i)).length,next=()=>CHAPTERS.findIndex((_,i)=>!readIn(db.track,i)),total=()=>KEYS.reduce((a,k)=>a+count(k),0);
const team=()=>{let t=50,p=50;CHAPTERS.forEach((_,i)=>{const o=score(db.track,i);if(o){t+=o.t*4;p+=o.p*4}});const f=n=>Math.max(4,Math.min(100,n));return{t:f(t),p:f(p)}};
const teamView=()=>{const v=team();return `<div class="team">${[[T().m[0],v.t],[T().m[1],v.p]].map(([l,n])=>`<div class="meter wide ${n<50?'low':''}"><span>${l}</span><i style="--w:${n}%"></i><span>${n}</span></div>`).join('')}</div>`};
const setTrack=k=>{db.track=k;document.documentElement.dataset.track=k};setTrack(db.track);
// 分頁：在篇章頁切換時，留在同一篇
const tabs=i=>`<nav class="tracks" aria-label="領域">${KEYS.map(k=>`<button type="button" data-track="${k}" ${k===db.track?'aria-current="true"':''}><b>${TRACKS[k].n}</b><span>${TRACKS[k].way}</span></button>`).join('')}</nav>`;
function bindTabs(i){$$('.tracks button').forEach(b=>b.onclick=()=>{const k=b.dataset.track;if(k===db.track)return;setTrack(k);save();
 if(i==null){home();$(`.tracks [data-track=${k}]`).focus()}else location.hash=hashOf(k,i).slice(1);say(TRACKS[k].n)})}
// 遠景：商業是山，國際是海與兩艘船，教育是丘陵與校舍
const SCENERY={biz:'<path class="s1" d="M0 96 60 52 96 78 150 22 206 82 250 44 312 92 360 60 400 84V160H0z"/><path class="s2" d="M0 122 48 92 110 124 172 70 232 126 290 90 346 128 400 104V160H0z"/><path class="s3" d="M0 146Q70 118 140 142T280 138 400 132V160H0z"/>',
ir:'<path class="s1" d="M0 104Q34 74 74 84T150 104zM262 104Q306 60 346 76T400 88V104z"/><path class="s2" d="M0 104H400V160H0z"/><path class="ln" d="M0 118Q25 112 50 118T100 118 150 118 200 118 250 118 300 118 350 118 400 118M0 134Q25 128 50 134T100 134 150 134 200 134 250 134 300 134 350 134 400 134"/><path class="s3" d="M112 106h40l-8 11h-24zM130 104V74q16 14 17 28zM236 114h48l-9 13h-30zM262 112V76q-19 16-20 34z"/><path class="s3" d="M0 150Q100 138 200 150T400 148V160H0z"/>',
edu:'<path class="s1" d="M0 110Q90 40 190 96T400 70V160H0z"/><path class="s2" d="M0 132Q110 88 230 124T400 108V160H0z"/><path class="s3" d="M236 122V96l-10 0 44-26 44 26h-10v26zM264 70V50h20l-6 6 6 6h-17v8zM60 130V108a16 18 0 1 1 6 0v22zM96 134v-16a12 14 0 1 1 5 0v16zM344 126v-18a13 15 0 1 1 5 0v18z"/><path class="s3" d="M0 148Q120 118 240 132T400 128V160H0z"/>'};
const scenery=()=>`<svg class="scenery" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENERY[db.track]}</svg>`;
const WHEN={'今天':0,'三天內':3,'這星期':7},midnight=t=>new Date(t).setHours(0,0,0,0);
const pactItem=(p,i)=>{const act=lesson(p.k,p.c).acts[p.a];const d=Math.round((midnight(p.due)-midnight(Date.now()))/864e5);return `<li><p class="src">${TRACKS[p.k].n}，${CHAPTERS[p.c].n}篇，${d<0?`約定的日子過了 ${-d} 天`:d?`還有 ${d} 天`:'就是今天'}</p><h3>${act}</h3><div class="row"><button class="btn small" data-pact="${i}" data-r="做到了">做到了</button><button class="btn alt small" data-pact="${i}" data-r="延三天">再給我三天</button><button class="btn alt small" data-pact="${i}" data-r="放下了">先放下</button></div></li>`};
function bindPacts(again){$$('[data-pact]').forEach(b=>b.onclick=()=>{const p=db.pacts[b.dataset.pact],r=b.dataset.r;r==='延三天'?p.due=Date.now()+3*864e5:(p.res=r,p.end=Date.now());const ok=save();again();main.focus({preventScroll:true});say(ok?(r==='延三天'?'已延三天':'已記下：'+r):FAIL)})}
const openPacts=()=>db.pacts.map((p,i)=>[p,i]).filter(([p])=>!p.res).sort((a,b)=>a[0].due-b[0].due);
function home(){
 const d=new Date(),i=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5))%13,c=CHAPTERS[i],n=next(),k=count(),op=openPacts(),ad=advice(),sty=db.track==='biz'?style(db.choice):null;
 main.innerHTML=`<div class="cover">${LANDSCAPE}<div class="tabbar">${tabs()}</div><div class="in"><div class="copy"><h1><span class="t1">孫子兵法</span><span class="t2">領導教戰守則</span></h1>
 <p class="intro">${T().intro}</p><p class="how">${T().how}每篇大約五分鐘。</p>
 <div class="row">${n<0?'<a class="btn gold" href="#end">看結局</a>':`<a class="btn gold" href="${hashOf(db.track,n)}">${k?`繼續：${CHAPTERS[n].n}篇`:'翻開第一篇'}</a>`}<a class="btn alt" href="#cases">看真實案例</a>${k?`<span class="got">已讀 ${k}／13 篇</span>`:''}</div></div>${camp(T().seal)}</div></div>
 ${db.moved?'<div class="read" id="mv"><b>情境改寫了</b><p>商業領導和教育領導換成新的情境，這兩個領域的作答會重新開始。你的筆記、約定和其他紀錄都還在。</p></div>':''}<div class="shelf"><ol class="slips">${CHAPTERS.map((c,i)=>{const r=readIn(db.track,i);return `<li><a href="${hashOf(db.track,i)}" class="${r?'done':''}" aria-label="第${NUM[i]}篇 ${c.n}：${c.theme}${r?'，已讀':''}"><span>${c.n}</span>${r?'<i>✓</i>':''}</a></li>`}).join('')}</ol></div>
 ${k?`<section><h2>目前的局面</h2>${teamView()}${sty?`<p class="lead">你常用的做法：${sty.n}。<a href="#log">看說明</a></p>`:''}</section>`:''}
 ${op.length?`<section><h2>你和自己的約定</h2><p class="lead">書裡選好的事，回到真實生活做了嗎？</p><ul class="list">${op.map(([p,i])=>pactItem(p,i)).join('')}</ul></section>`:''}
 ${dueList().length?'<section id="qz"></section>':''}
 ${ad.length?`<section><h2>接下來適合你的</h2><ul class="list">${ad.map(x=>`<li><p>${x.why}</p>${refs([x.c])}</li>`).join('')}</ul></section>`:''}
 ${askBox()}
 <section class="today"><h2>今天的守則</h2><p class="say">${lesson(db.track,i).rule}</p><p class="lead">「${c.q}」<br>${c.n}篇</p><a class="btn alt small" href="#cases" id="tc">今天的案例：${CASES[db.track][i].t.split('：')[0]}</a></section>
 <section><h2>其他工具</h2><div class="row"><a class="btn tool" href="#virtues">${icon('idea')}五德自評</a><a class="btn tool" href="#scenes">${icon('list')}情境清單</a><a class="btn tool" href="#card">${icon('card')}決策卡</a><a class="btn tool" href="#book">${icon('print')}列印手冊</a><button class="btn tool" id="bg2">${icon('big')}<span>${bigLabel()}</span></button></div></section>${GATE}${foot}`;
 if(db.moved){delete db.moved;save()}bindTabs();$('#tc').onclick=()=>{jump=i};bindPacts(home);bindAsk();bindBig($('#bg2'),$('#bg2 span'));if($('#qz'))quiz()}

/* 溫習：隔一天、三天、七天、二十一天、六十天再問一次 */
const dueList=()=>Object.keys(db.review).map(Number).filter(i=>read(i)&&midnight(db.review[i].due)<=midnight(Date.now())).sort((a,b)=>db.review[a].due-db.review[b].due);
function quiz(){const box=$('#qz'),l=dueList();if(!l.length){box.remove();return}
 const i=l[0],c=CHAPTERS[i],n=db.review[i].n,o=[i,(i+3+n)%13,(i+8+n)%13],k=(i+n)%3,ord=[...o.slice(k),...o.slice(0,k)];
 box.innerHTML=`<h2>溫習一題</h2><p class="lead">你讀過這句：「${c.q}」</p><fieldset class="pick"><legend>它提醒帶人的你什麼？</legend>${ord.map(x=>`<label><input type="radio" name="qz" value="${x}"><span>${CHAPTERS[x].rule}</span></label>`).join('')}</fieldset><p class="err" id="qe" role="alert"></p><button class="btn" id="qa">對答案</button>`;
 $('#qa').onclick=()=>{const v=$('[name=qz]:checked');if(!v){$('#qe').textContent='先選一個。';return}
  const ok=+v.value===i,r=db.review[i],g=ok?GAP[Math.min(r.n,GAP.length-1)]:1;db.review[i]={n:ok?Math.min(r.n+1,GAP.length):0,due:Date.now()+g*DAY};const sv=save(),more=dueList().length;
  box.innerHTML=`<h2>溫習一題</h2><div class="read" tabindex="-1" id="qr"><b>${ok?'答對了':'答案是這一條'}</b><p>${c.rule}</p><p>${c.plain}</p></div><p class="lead">${sv?(g===1?'明天再問你一次。':`${g} 天後再問你一次。`):FAIL}</p><div class="row">${more?`<button class="btn" id="qn">下一題，還有 ${more} 題</button>`:''}<a class="btn alt" href="${hashOf(db.track,i)}">重讀${c.n}篇</a></div>`;$('#qr').focus();if(more)$('#qn').onclick=()=>{quiz();$('[name=qz]').focus()}}}

/* 依紀錄推薦：每一則都說明理由 */
const kept=c=>db.pacts.some(p=>p.c===c);
function advice(){const out=[],add=(c,why)=>{if(!kept(c)&&!out.some(x=>x.c===c))out.push({c,why})},v=db.virtues[0],r=db.cards.find(x=>x.res),s=style(db.choice);
 if(v){const lo=Math.min(...v.s);if(v.s.some(x=>x>lo)){const i=v.s.indexOf(lo);add(VIRTUES[i].c,`五德自評裡，你給「${VIRTUES[i].k}」的分數最低。`)}}
 if(r&&r.res==='下次改做法')add(7,'你有一張決策卡寫著「下次改做法」，這篇談怎麼同時看好處和壞處。');
 if(r&&r.me==='清楚'&&r.you==='還不清楚')add(12,'你做決定時還不清楚對方要什麼，這篇談怎麼問到實情。');
 if(s)add(s.c,`你在故事裡的習慣是「${s.n}」，這篇剛好補這一塊。`);
 return out.slice(0,2)}
// 國際關係看判讀，教育領導看第一步：滿三篇才顯示
function insight(k){const L=CHAPTERS.map((_,i)=>i).filter(i=>readIn(k,i));if(k==='biz'||L.length<3)return '';
 const ok=k==='ir'?i=>db.ir[i].g===IR[i].ok:i=>db.edu[i][0]===EDU[i].best[0],miss=L.filter(i=>!ok(i)),n=L.length-miss.length;
 return `<section><h2>${k==='ir'?'你怎麼讀對方':'你先做哪一步'}</h2><p class="habit">${k==='ir'?`${L.length} 次判讀，讀對 ${n} 次`:`${L.length} 篇裡，${n} 篇的第一步和本書建議相同`}</p>${miss.length?`<p class="lead">${k==='ir'?'這幾次對方在意的是別的事：':'這幾篇的第一步不同，可以回去比較理由：'}</p><ul class="list">${miss.slice(0,4).map(i=>`<li><h3><a href="${hashOf(k,i)}">${CHAPTERS[i].n}篇</a></h3><p>${k==='ir'?`你猜「${IR[i].g[db.ir[i].g]}」，比較接近的是「${IR[i].g[IR[i].ok]}」。`:`你先做「${EDU[i].st[db.edu[i][0]].a}」，本書建議先做「${EDU[i].st[EDU[i].best[0]].a}」。`}</p></li>`).join('')}</ul>`:''}<p class="src">只根據你在模擬情境裡的作答。</p></section>`}
const styleView=s=>`<section><h2>你在故事裡的帶人習慣</h2><p class="habit">${s.n}</p><p class="lead">你選過的 ${s.k} 篇裡，有 ${s.times} 篇是這樣做。</p><dl><div><dt>好處</dt><dd>${s.g}</dd></div><div><dt>要留意</dt><dd>${s.x}</dd></div><div><dt>可以試試</dt><dd>${s.do}</dd></div></dl><p class="src">只根據故事裡的選擇，不是性格測驗。繼續讀會跟著改變。</p></section>`;
const askBox=()=>`<section class="ask"><h2>${icon('idea')}<label for="aq">${T().askT}</label></h2><form id="af"><textarea id="aq" placeholder="${T().eg}"></textarea><div class="row"><button class="btn">幫我找做法</button></div></form><div id="ar" tabindex="-1"></div></section>`;
function bindAsk(){$('#af').onsubmit=e=>{e.preventDefault();const q=$('#aq').value.trim(),b=$('#ar');if(!q){b.innerHTML='<p class="err">先寫一句話，再幫你找。</p>';$('#aq').focus();return}
  const m=match(q);
  if(m.serious)b.innerHTML=m.serious==='self'?'<div class="read"><b>這件事請先找人陪</b><p>如果你或身邊的人有傷害自己的念頭，請現在就聯絡可以信任的人。在台灣可以撥 1925 安心專線，二十四小時都有人接；有立即危險請撥 119。</p></div>'
   :'<div class="read"><b>這件事請走正式管道</b><p>先確認當事人安全，再依規定通報，找人事、輔導或法律專業協助。不要自己私下調解。有立即危險請撥 110 或 119。</p></div>';
  else if(!m.hits.length)b.innerHTML='<div class="read"><b>還找不到對應的篇章</b><p>換個說法試試，例如寫出「反對」「拖延」「犯錯」這類字。也可以直接看情境清單。</p></div><div class="row"><a class="btn alt" href="#scenes">看情境清單</a></div>';
  else{b.innerHTML=m.hits.map((x,i)=>`<div class="hit"><p class="src">${i?'也可能是':'看起來像'}</p><h3>${x.t}</h3><p>${x.first}</p><p class="why">「${CHAPTERS[x.c[0]].q}」</p>${refs(x.c)}</div>`).join('')+'<div class="row"><button class="btn alt" id="ac">把這個難題寫成決策卡</button></div><p class="src">依關鍵字比對，你寫的內容不會送出，也不會儲存。</p>';
   $('#ac').onclick=()=>{draft={q};step=0;location.hash='card'}}
  b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}}

let peek='';
const vquote=q=>`<p class="vq" data-say="孫子說，${q}。">${q.split(/[，；]/).map(x=>`<span>${x}</span>`).join('')}</p>`;
function chapter(k,i){
 if(k!==db.track){setTrack(k);save()}
 const c=CHAPTERS[i],t=T(),l=lesson(k,i),st=k==='biz'?STORY[i]:k==='ir'?IR[i]:EDU[i],prev=i&&score(k,i-1),nk=noteKey(k,i),open=readIn(k,i)||peek===k+i;
 main.innerHTML=`<div class="tabbar">${tabs()}</div><div class="hero small">${scenery()}<div class="in"><div class="top"><div class="strip" aria-hidden="true"><span>${c.n}篇</span></div><div><p class="src">第${NUM[i]}篇，共十三篇</p><h1>${c.theme}</h1><p class="how">${t.way}</p></div></div></div></div>
 ${tools()}${prev?`<p class="recap">上一篇，你選了「${prev.a.replace(/^先做：/,'先')}」。</p>`:''}<p class="tale" data-say>${st.s}</p>
 <div id="stage"></div>${open?'':'<button class="link" id="sk">先不作答，直接看孫子怎麼說</button>'}
 <div id="rest" ${open?'':'hidden'}>
 <section class="scroll"><h2 class="sr">孫子怎麼說</h2>${vquote(c.q)}<p class="q2" data-say>${c.q2}。</p></section>
 <section class="after"><p class="plain" data-say>${c.plain}</p>${l.link?`<p class="plain" data-say>${l.link}</p>`:''}<div class="rulebox"><span class="seal" aria-hidden="true">${t.seal}</span><p data-say>${l.rule}</p></div></section>
 ${caseView(k,i)}
 <section class="warn"><h2>別用錯</h2><p data-say>${l.warn}</p></section>
 <section><h2>${t.mine}</h2><label for="note" data-say>${l.ask}</label><textarea id="note" placeholder="寫幾個字就好">${esc(db.notes[nk])}</textarea><p class="saved" id="st"></p></section>
 <section><h2>帶一件事回去做</h2><div id="pact"></div></section>
 <section class="cross"><h2>同一句兵法，換個領域看</h2><div class="refs">${KEYS.filter(x=>x!==k).map(x=>`<a href="${hashOf(x,i)}">${TRACKS[x].n}：${lesson(x,i).rule}</a>`).join('')}</div></section>
 <div class="pager">${i?`<a href="${hashOf(k,i-1)}">上一篇：${CHAPTERS[i-1].n}</a>`:'<a href="#home">回到目錄</a>'}${i<12?`<a class="btn" href="${hashOf(k,i+1)}">下一篇：${CHAPTERS[i+1].n}</a>`:'<a class="btn" href="#end">看結局</a>'}</div></div>`;
 const reveal=()=>{$('#rest').hidden=false;$('#sk')?.remove();db.review[i]=db.review[i]||{n:0,due:Date.now()+DAY}};
 STAGE[k](i,st,reveal);
 if($('#sk'))$('#sk').onclick=()=>{peek=k+i;$('#rest').hidden=false;$('#sk').remove();const h=$('#rest h2');h.tabIndex=-1;h.focus()};
 $('#note').oninput=e=>{const v=e.target.value;v.trim()?db.notes[nk]=v:delete db.notes[nk];$('#st').textContent=save()?'已存在這個瀏覽器':FAIL};
 pactForm(k,i);bindTabs(i);bindCases();
 bindTools(()=>$$('#main [data-say]').filter(e=>e.offsetParent).map(e=>e.dataset.say||e.textContent))}
// 真實案例：先看處境，選一邊，再看後來
const caseKey=(k,i)=>k+i,title=t=>t.split(/(?<=：)/).map(x=>`<span class="nb">${x}</span>`).join('');
const caseBack=(k,i,list)=>{const c=CASES[k][i],v=db.cases[caseKey(k,i)];return `<div class="after2" tabindex="-1"><p class="mine">你選「${c.o[v]}」。${c.d===v?'當時也是這樣做。':`實際走的是「${c.o[c.d]}」。`}</p><p data-say>${c.r}</p><p data-say><b>${list?CHAPTERS[i].n+'篇的':''}本書解讀</b>${c.k}</p><p class="src">出處：${c.src.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('、')}</p>${list?`<div class="refs"><a href="${hashOf(k,i)}">${CHAPTERS[i].n}篇：${lesson(k,i).rule}</a></div>`:''}</div>`};
const caseView=(k,i,list)=>{const c=CASES[k][i],h=list?'h2':'h3',w=list?'li':'section',v=db.cases[caseKey(k,i)];return `<${w} class="case"><p class="tag">真實案例</p>${list?'':'<h2 class="sr">真實案例</h2>'}<${h}>${title(c.t)}</${h}><p class="src">${c.w}</p><p data-say>${c.s}</p><fieldset class="pick"><legend data-say>${c.q}</legend>${c.o.map((o,j)=>`<label><input type="radio" name="cs${k}${i}" data-cs="${i}" value="${j}" ${v===j?'checked':''}><span data-say>${o}</span></label>`).join('')}</fieldset><div data-back>${v==null?'':caseBack(k,i,list)}</div><a class="btn alt small team-go" href="#meet-${TRACKS[k].pre}${i+1}">帶團隊討論這個案例</a></${w}>`};
const bindCases=list=>$$('[data-cs]').forEach(e=>e.onchange=()=>{hush();const i=+e.dataset.cs,k=db.track,b=e.closest('.case').querySelector('[data-back]');db.cases[caseKey(k,i)]=+e.value;const ok=save();b.innerHTML=caseBack(k,i,list);say('當時的決定，'+CASES[k][i].r+(ok?'':FAIL));$$('[data-cn]').forEach(x=>x.textContent=caseCount())});
const caseCount=(k=db.track)=>CASES[k].filter((_,i)=>db.cases[caseKey(k,i)]!=null).length;
let jump=-1;
function cases(){const t=T();main.innerHTML=`<div class="tabbar">${tabs()}</div><section><h1>${t.n}：十三個真實案例</h1><p class="lead">先讀處境，選一邊，再看當時怎麼決定。當時的決定不一定對，有些正是教訓。已判斷 <span data-cn>${caseCount()}</span>／13 個。</p><p class="lead">開會時可以按「帶團隊討論」，投影給大家看：讀處境、舉手表決、看後來、決定一件事，大約十五分鐘。</p><ul class="list">${CHAPTERS.map((_,i)=>caseView(db.track,i,1)).join('')}</ul></section>${foot}`;bindCases(1);if(jump>=0){const e=$$('.list>.case')[jump];jump=-1;setTimeout(()=>e.scrollIntoView(),0)}$$('.tracks button').forEach(b=>b.onclick=()=>{setTrack(b.dataset.track);save();cases();$(`.tracks [data-track=${db.track}]`).focus()})}
const delta=o=>`<p class="delta">${[[T().m[0],o.t],[T().m[1],o.p]].map(([l,n])=>`<span class="${n<0?'dn':n?'up':''}">${l}${n>0?'上升':n<0?(n<-1?'大幅下降':'下降'):'不變'}</span>`).join('')}</p>${teamView()}`;
const picks=(name,arr,sel)=>arr.map((a,j)=>`<label><input type="radio" name="${name}" value="${j}" ${sel===j?'checked':''}><span data-say>${a}</span></label>`).join('');
const STAGE={
biz(i,st,reveal){const b=$('#stage'),cur=db.choice[i];
 b.innerHTML=`<fieldset class="pick"><legend data-say>你會怎麼做？</legend>${picks('ch',st.o.map(o=>o.a),cur)}</fieldset><div id="res"></div>`;
 const show=()=>{const o=st.o[db.choice[i]];if(o)$('#res').innerHTML=`<div class="read"><b>後來</b><p data-say>${o.r}</p></div>${delta(score('biz',i))}<p class="src">可以改選別的做法，看看會怎樣。</p>`};show();
 $$('[name=ch]').forEach(e=>e.onchange=()=>{hush();db.choice[i]=+e.value;reveal();const ok=save();show();say('後來，'+st.o[e.value].r+(ok?'':FAIL))})},
ir(i,st,reveal){const b=$('#stage'),v=db.ir[i];
 const sig=`<div class="signal"><b>對方的訊號</b><p data-say>${st.sig}</p></div>`;
 if(!v){b.innerHTML=`${sig}<form id="gf"><fieldset class="pick"><legend data-say>第一步，猜猜對方真正在意什麼？</legend>${picks('g',st.g)}</fieldset><p class="err" id="ge" role="alert"></p><button class="btn">確定這樣判讀</button></form>`;
  $('#gf').onsubmit=e=>{e.preventDefault();const g=new FormData(e.target).get('g');if(g==null){$('#ge').textContent='先選一個判讀。';return}db.ir[i]={g:+g};save();STAGE.ir(i,st,reveal);$('#gr').focus()};return}
 const hit=v.g===st.ok;
 b.innerHTML=`${sig}<div class="read" id="gr" tabindex="-1"><b>${hit?'你讀對了':'對方在意的是別的事'}</b>${hit?'':`<p>你猜「${st.g[v.g]}」。比較接近的是「${st.g[st.ok]}」。</p>`}<p data-say>${st.gx}</p></div>
 <fieldset class="pick"><legend data-say>第二步，你出哪一招？</legend>${picks('mv',st.m.map(o=>o.a),v.m)}</fieldset><div id="res"></div>`;
 const show=()=>{const o=st.m[v.m];if(o)$('#res').innerHTML=`<div class="reply"><b>對方的回應</b><p data-say>${o.r}</p></div>${delta(score('ir',i))}<p class="src">${hit?'讀對訊號，籌碼多加一分。':''}可以換一招，看對方怎麼回應。</p>`};show();
 $$('[name=mv]').forEach(e=>e.onchange=()=>{hush();v.m=+e.value;reveal();const ok=save();show();say('對方的回應，'+st.m[v.m].r+(ok?'':FAIL))})},
edu(i,st,reveal){const b=$('#stage'),v=db.edu[i];
 if(!v){let ord=[];b.innerHTML=`<p class="ask1" id="ol" data-say>三件事都該做，你先做哪一件？依序點選。</p><div class="order" role="group" aria-labelledby="ol">${st.st.map((x,j)=>`<button type="button" data-j="${j}"><i></i><span data-say>${x.a}</span></button>`).join('')}</div><p class="err" id="oe" role="alert"></p><button class="btn" id="og">就照這個順序</button>`;
  const draw=()=>$$('.order button').forEach(x=>{const n=ord.indexOf(x.dataset.j);x.classList.toggle('on',n>=0);x.querySelector('i').textContent=n<0?'':n+1;x.setAttribute('aria-label',st.st[x.dataset.j].a+(n<0?'，還沒排':`，第 ${n+1} 件`))});draw();
  $$('.order button').forEach(x=>x.onclick=()=>{const j=x.dataset.j;ord=ord.includes(j)?ord.filter(y=>y!==j):[...ord,j];if(ord.length===2)ord.push(['0','1','2'].find(y=>!ord.includes(y)));$('#oe').textContent='';draw()});
  $('#og').onclick=()=>{if(ord.length<3){$('#oe').textContent='先排好前兩件，第三件會自動補上。';return}hush();db.edu[i]=ord.join('');reveal();save();STAGE.edu(i,st,reveal);$('#gr').focus()};return}
 const same=v===st.best,first=v[0]===st.best[0],line=(o,t)=>`<div><h3>${t}</h3><ol>${[...o].map(j=>`<li>${st.st[j].a}</li>`).join('')}</ol></div>`;
 b.innerHTML=`<div class="read" id="gr" tabindex="-1"><b>你先做：${st.st[v[0]].a}</b><p data-say>${st.st[v[0]].f}</p></div>${delta(score('edu',i))}
 <div class="compare">${line(v,'你的順序')}${same?'':line(st.best,'本書建議')}</div><p class="plain" data-say>${same?'你的順序和本書建議一樣。':first?'第一步相同，後兩步可以再想想。':''}${st.why}</p><button class="btn alt" id="again">重新排一次</button>`;
 $('#again').onclick=()=>{const old=db.edu[i];delete db.edu[i];STAGE.edu(i,st,reveal);db.edu[i]=old;$('.order button').focus()}}
};
function pactForm(k,i){const b=$('#pact'),acts=lesson(k,i).acts,cur=db.pacts.find(p=>p.k===k&&p.c===i&&!p.res);
 if(cur){b.innerHTML=`<div class="read"><b>已約定</b><p>${acts[cur.a]}</p><p>${day(cur.due)}前。到時候打開首頁，會問你做到了沒。</p></div><button class="link" id="un">取消這個約定</button>`;$('#un').onclick=()=>{db.pacts.splice(db.pacts.indexOf(cur),1);save();pactForm(k,i);say('已取消')};return}
 b.innerHTML=`<form id="pf"><fieldset class="pick"><legend>選一件你做得到的</legend>${(acts.length>3?[3,4,0]:acts.map((_,j)=>j)).map(j=>`<label><input type="radio" name="a" value="${j}"><span>${acts[j]}</span></label>`).join('')}</fieldset><fieldset><legend>什麼時候以前？</legend><div class="opts">${Object.keys(WHEN).map((w,j)=>`<label><input type="radio" name="w" value="${w}" ${j==1?'checked':''}><span>${w}</span></label>`).join('')}</div></fieldset><p class="err" id="perr" role="alert"></p><button class="btn">和自己約定</button></form>`;
 $('#pf').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(f.get('a')==null){$('#perr').textContent='先選一件事。';$('[name=a]').focus();return}
  db.pacts.unshift({k,c:i,a:+f.get('a'),t:Date.now(),due:Date.now()+WHEN[f.get('w')]*864e5});const ok=save();pactForm(k,i);say(ok?'約定好了':FAIL)}}
function end(){const n=next(),v=team(),k=db.track,rest=KEYS.filter(x=>x!==k);
 if(n>=0){main.innerHTML=`<section><p class="src">${T().n}</p><h1>結局還沒寫完</h1><p class="lead">十三篇都作答過，才會看到你的結局。還差 ${13-count()} 篇。</p><div class="row"><a class="btn" href="${hashOf(k,n)}">繼續：${CHAPTERS[n].n}篇</a></div></section>`;return}
 const e=T().ends[(v.t>=70?'t':'')+(v.p>=70?'p':'')||'n'],hard=CHAPTERS.map((_,i)=>[i,score(k,i)]).filter(([,o])=>o.t<0||o.p<0);
 main.innerHTML=`<div class="hero small">${scenery()}<div class="in"><p class="src">${T().n}，你的結局</p><h1>${e[0]}</h1></div></div><p class="tale">${e[1]}</p>${teamView()}${k==='biz'?styleView(style(db.choice)):insight(k)}
 ${hard.length?`<section><h2>這幾步付出了代價</h2><p class="lead">回去換一個做法，結局可能不同。</p><ul class="list">${hard.map(([i,o])=>`<li><h3><a href="${hashOf(k,i)}">${CHAPTERS[i].n}篇</a></h3><p>${o.a}</p></li>`).join('')}</ul></section>`:''}
 <section><h2>換個領域，再讀一次兵法</h2><p class="lead">同樣十三句，角色和互動方式都不同。</p><div class="row">${rest.map(x=>`<button class="btn" data-go="${x}">${TRACKS[x].n}</button>`).join('')}<button class="btn alt" id="re">這個領域從頭再來</button></div><p class="saved" id="st"></p></section>${foot}`;
 $$('[data-go]').forEach(b=>b.onclick=()=>{setTrack(b.dataset.go);save();location.hash='home'});
 $('#re').onclick=ev=>{const b=ev.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次就重新開始';$('#st').textContent='只會清掉這個領域的作答，筆記和約定都會留著。';return}db[k==='biz'?'choice':k]={};save();location.hash=hashOf(k,0).slice(1)}}

function scenes(){main.innerHTML=`<div class="tabbar">${tabs()}</div><section><h1>遇到這種狀況，先做這一步</h1><ul class="list">${sceneList().map(s=>`<li><h2>${s.t}</h2><p>${s.first}</p>${refs(s.c)}</li>`).join('')}</ul></section>${foot}`;$$('.tracks button').forEach(b=>b.onclick=()=>{setTrack(b.dataset.track);save();scenes();$(`.tracks [data-track=${db.track}]`).focus()})}

/* 決策卡 */
const radio=(k,l,o)=>`<fieldset><legend>${l}</legend><div class="opts">${o.map(x=>`<label><input type="radio" name="${k}" value="${x}" ${draft[k]===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset>`;
const field=(k,l,ph,big)=>`<label for="${k}">${l}</label>${big?`<textarea id="${k}" placeholder="${ph}">${esc(draft[k])}</textarea>`:`<input type="text" id="${k}" value="${esc(draft[k])}" placeholder="${ph}">`}`;
const cite=(q,c)=>`<p class="quote">「${q}」${c}篇</p>`;
function know(d){const a=d.me==='清楚',b=d.you==='清楚';if(!d.me||!d.you)return null;
 return a&&b?['知彼知己，百戰不殆','兩邊都清楚，可以往下走。']:a?['不知彼而知己，一勝一負','對方還看不清楚。先去問一個問題，再決定。']:b?['先回頭看自己','你了解對方，但還沒盤點自己的時間、能力和底線。原文沒有談這種情況，這是本 App 的提醒。']:['不知彼，不知己，每戰必殆','兩邊都不清楚。先蒐集資料，今天不急著決定。']}
const STEPS=[
 ()=>`<h1>你正在面對什麼決定？</h1>${field('q','用一句話寫下來',T().dq,1)}${cite('多算勝，少算不勝','始計')}`,
 ()=>`<h1>你掌握了多少？</h1>${radio('me','我清楚自己的條件和底線嗎？',['清楚','還不清楚'])}${radio('you','我清楚對方要什麼嗎？',['清楚','還不清楚'])}<div id="rd" aria-live="polite"></div>${field('need','對方最在意的是什麼？','例如：希望年底前確定')}`,
 ()=>`<h1>好處和壞處一起看</h1>${field('gain','這樣做，最大的好處','例如：每月省下兩天作業時間')}${field('harm','這樣做，最大的壞處','例如：同仁要重新學一套流程')}${cite('智者之慮，必雜於利害','九變')}`,
 ()=>`<h1>你現在的心情？</h1>${radio('mood','選一個最接近的',['平靜','著急','生氣','擔心'])}<div id="cool"></div>${cite('主不可以怒而興師，將不可以慍而致戰','火攻')}`,
 ()=>`<h1>踏出哪一小步？</h1>${field('act','下一個行動','例如：先打電話問廠商交期')}${radio('when','什麼時候做？',['今天','明天','這星期'])}${cite('兵無常勢，水無常形','虛實')}`];
const NEED=[['q','先寫下你的決定，才能往下走。'],null,null,null,['act','寫下一個小行動，再完成決策卡。']];
function card(focus){
 clearInterval(timer);draft=draft||{};
 main.innerHTML=`<div class="steps" role="img" aria-label="第 ${step+1} 步，共 5 步">${STEPS.map((_,j)=>`<i class="${j<=step?'on':''}"></i>`).join('')}</div><section style="margin-top:22px"><p class="src">決策卡，第 ${step+1} 步，共 5 步</p>${STEPS[step]()}<p class="err" id="err" role="alert"></p><div class="row">${step?'<button class="btn alt" id="bk">上一步</button>':''}<button class="btn" id="nx">${step<4?'下一步':'完成決策卡'}</button></div></section>`;
 $$('#main textarea,#main input[type=text]').forEach(e=>e.oninput=()=>{draft[e.id]=e.value;$('#err').textContent=''});
 $$('#main input[type=radio]').forEach(e=>e.onchange=()=>{draft[e.name]=e.value;if(step===1)reading();if(step===3)cool()});
 if(step===1)reading();if(step===3)cool();
 if(step)$('#bk').onclick=()=>{step--;card(1)};
 $('#nx').onclick=()=>{const n=NEED[step];if(n&&!(draft[n[0]]||'').trim()){$('#err').textContent=n[1];$('#'+n[0]).focus();return}
  if(step<4){step++;card(1);return}
  const r={...draft,t:Date.now()};db.cards.unshift(r);const ok=save();draft=null;step=0;done(r,ok)};
 if(focus)top_()}
function reading(){const r=know(draft);$('#rd').innerHTML=r?`<div class="read"><b>${r[0]}</b><p>${r[1]}</p></div>`:''}
function cool(){clearInterval(timer);const m=draft.mood,b=$('#cool');if(!m){b.innerHTML='';return}
 if(m==='平靜'){b.innerHTML='<div class="read"><b>可以做決定</b><p>趁現在往下一步走。</p></div>';return}
 b.innerHTML=`<div class="read"><b>先停三十秒</b><p class="timer" id="tm">30</p><p>慢慢呼吸，再看一次剛才寫的好處和壞處。還是${m}的話，今天可以先不決定。</p></div>`;
 const end=Date.now()+3e4;timer=setInterval(()=>{const n=Math.ceil((end-Date.now())/1000),t=$('#tm');if(!t){clearInterval(timer);return}t.textContent=n>0?n:'好了';if(n<=0){clearInterval(timer);say('三十秒到了')}},250)}
const rows=r=>[['勝算判讀',(know(r)||['未填'])[0]],['對方在意',r.need],['好處',r.gain],['壞處',r.harm],['當時心情',r.mood],['下一步',(r.when?r.when+'：':'')+(r.act||'')]];
const table=r=>`<dl>${rows(r).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b||'未填')}</dd></div>`).join('')}</dl>`;
function done(r,ok){main.innerHTML=`<section><p class="src">決策卡完成，${day(r.t)}</p><h1 class="rec">${esc(r.q)}</h1>${table(r)}<p class="lead">${ok?'已存進紀錄。做完之後，回來記下結果。':FAIL}</p><div class="row"><a class="btn" href="#log">看我的紀錄</a><a class="btn alt" href="#home">回到守則</a></div></section>`;top_()}

/* 五德 */
function virtues(){
 main.innerHTML=`<section><h1>將者，智、信、仁、勇、嚴也</h1><p class="lead">孫子說的將領五種品格，出自始計篇。想想最近兩週的自己，每句選一個分數。1 是很少做到，5 是幾乎都做到。</p>
 <form id="vf">${VIRTUES.map((v,i)=>`<section><h2>${v.k}：${v.m}</h2>${v.s.map((s,j)=>`<fieldset><legend>${s}</legend><div class="opts">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="v${i}${j}" value="${n}"><span>${n}</span></label>`).join('')}</div></fieldset>`).join('')}</section>`).join('')}<p class="err" id="err" role="alert"></p><button class="btn">看結果</button></form></section>`;
 $('#vf').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),miss=VIRTUES.flatMap((_,i)=>[`v${i}0`,`v${i}1`]).filter(k=>!f.get(k));
  if(miss.length){$('#err').textContent=`還有 ${miss.length} 題沒有選。`;$(`[name=${miss[0]}]`).focus();return}
  const s=VIRTUES.map((_,i)=>+f.get(`v${i}0`)+ +f.get(`v${i}1`));db.virtues.unshift({t:Date.now(),s});vresult(s,save())}}
function vresult(s,ok){const lo=Math.min(...s),all=s.every(x=>x===lo),idx=all?[]:s.map((x,i)=>x===lo?i:-1).filter(i=>i>=0);
 main.innerHTML=`<section><h1>${all?'五項分數一樣':`這兩週先練「${idx.map(i=>VIRTUES[i].k).join('、')}」`}</h1><div>${s.map((x,i)=>`<div class="meter ${idx.includes(i)?'low':''}"><b>${VIRTUES[i].k}</b><i style="--w:${x*10}%"></i><span>${x}／10</span></div>`).join('')}</div>
 ${all?'<p class="lead">選一項你最想加強的，從那一篇開始練。</p>'+refs(VIRTUES.map(v=>v.c)):`<ul class="list">${idx.map(i=>`<li><h2>${VIRTUES[i].k}：${VIRTUES[i].m}</h2><p>${VIRTUES[i].tip}</p>${refs([VIRTUES[i].c])}</li>`).join('')}</ul>`}
 <p class="lead">${ok?'這是自我提醒，不是正式評量。結果已存進紀錄。':FAIL}</p><div class="row"><a class="btn" href="#log">看我的紀錄</a></div></section>`;top_()}

/* 紀錄 */
const RES=['比預期好','和預期差不多','下次改做法'];
function log(){const n=KEYS.flatMap(k=>CHAPTERS.map((_,i)=>[k,i])).filter(([k,i])=>db.notes[noteKey(k,i)]),any=db.pacts.length||total()||db.cards.length||db.virtues.length||n.length||Object.keys(db.cases).length;
 main.innerHTML=`<section><h1>我的紀錄</h1><p class="lead">已讀篇數：${KEYS.map(k=>`${TRACKS[k].n} ${count(k)}`).join('、')}。已判斷的真實案例：${Object.keys(db.cases).length} 個。內容只存在這個瀏覽器，清除瀏覽資料就會消失。共用裝置請記得刪除。</p>
 ${any?'':`<p style="margin-top:22px">還沒有紀錄。翻開第一篇，做第一個選擇。</p><div class="row"><a class="btn" href="${hashOf(db.track,0)}">翻開第一篇</a></div>`}
 ${style(db.choice)?styleView(style(db.choice)):''}${insight('ir')}${insight('edu')}
 ${db.pacts.length?`<section><h2>約定</h2><p class="lead">做到了 ${db.pacts.filter(p=>p.res==='做到了').length} 件。</p><ul class="list">${db.pacts.map((p,i)=>p.res?`<li><p class="src">${TRACKS[p.k].n}，${CHAPTERS[p.c].n}篇，${day(p.end)}</p><p>${lesson(p.k,p.c).acts[p.a]}</p><p><b>${esc(p.res)}</b></p></li>`:pactItem(p,i)).join('')}</ul></section>`:''}
 ${db.cards.length?`<section><h2>決策卡</h2><ul class="list">${db.cards.map((r,i)=>`<li class="rec"><p class="src">${day(r.t)}</p><h3>${esc(r.q)}</h3>${table(r)}<fieldset><legend>後來怎麼樣？</legend><div class="opts">${RES.map(x=>`<label><input type="radio" name="r${i}" data-i="${i}" value="${x}" ${r.res===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset><button class="link" data-del="${i}">刪除這張</button></li>`).join('')}</ul></section>`:''}
 ${db.virtues.length?`<section><h2>五德</h2><ul class="list">${db.virtues.map(v=>`<li><p class="src">${day(v.t)}</p><p>${v.s.map((x,i)=>`${VIRTUES[i].k} ${+x}`).join('　')}</p></li>`).join('')}</ul></section>`:''}
 ${n.length?`<section><h2>各篇筆記</h2><ul class="list">${n.map(([k,i])=>`<li class="rec"><h3><a href="${hashOf(k,i)}">${TRACKS[k].n}，${CHAPTERS[i].n}篇</a></h3><p class="src">${lesson(k,i).ask}</p><p style="white-space:pre-line">${esc(db.notes[noteKey(k,i)])}</p></li>`).join('')}</ul></section>`:''}
 ${any?'<div class="row"><button class="btn alt" id="cp">複製全部文字</button><button class="btn alt" id="clr">全部刪除</button></div><p class="saved" id="st" role="status"></p>':''}
 <section><h2>換手機或怕弄丟</h2><p class="lead">把紀錄存成備份檔，在另一台裝置打開這一頁就能還原。檔案裡有你寫的內容，請收好。</p><div class="row">${any?'<button class="btn alt" id="bk1">存成備份檔</button>':''}<label class="btn alt filebtn">從備份還原<input type="file" id="fi" accept=".json,application/json"></label></div><div id="fr" role="status"></div></section></section>`;
 bindPacts(log);
 if($('#bk1'))$('#bk1').onclick=()=>{const a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(new Blob([JSON.stringify({app:KEY,...db})],{type:'application/json'}));a.download=`sunzi-backup-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
 $('#fi').onchange=async e=>{const el=e.target,f=el.files[0],box=$('#fr');if(!f)return;let v=null;try{if(f.size<5e6)v=JSON.parse(await f.text())}catch(x){}el.value='';
  if(!v||v.app!==KEY){box.innerHTML='<p class="err">這不是本 App 的備份檔，沒有更動任何紀錄。</p>';return}
  const n=clean(v);box.innerHTML=`<div class="read"><b>找到備份</b><p>已讀 ${Object.keys(n.choice).length+Object.keys(n.edu).length+Object.values(n.ir).filter(x=>x.m!=null).length} 篇、約定 ${n.pacts.length} 件、決策卡 ${n.cards.length} 張、筆記 ${Object.keys(n.notes).length} 則。${any?'還原後會取代現在的紀錄。':''}</p></div><div class="row"><button class="btn" id="fy">還原</button><button class="btn alt" id="fn">取消</button></div>`;
  $('#fn').onclick=()=>box.innerHTML='';$('#fy').onclick=()=>{db=n;setTrack(n.track);applyBig();const ok=save();log();$('#fr').innerHTML=`<p class="lead">${ok?'已還原。':FAIL}</p>`}};
 $$('[data-i]').forEach(e=>e.onchange=()=>{db.cards[e.dataset.i].res=e.value;say(save()?'已儲存':FAIL)});
 $$('[data-del]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次就刪除';return}db.cards.splice(b.dataset.del,1);save();log();say('已刪除')});
 if(any){$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#st').textContent='已複製，可以貼到文件裡。'}catch(e){$('#st').textContent='這個瀏覽器不允許複製，請直接選取文字。'}};
  $('#clr').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次，全部刪除';return}db={...EMPTY(),track:db.track,big:db.big};save();log();say('已全部刪除')}}}
function text(){return ['孫子兵法領導教戰守則：我的紀錄',...db.pacts.map(p=>`\n【約定】${TRACKS[p.k].n} ${CHAPTERS[p.c].n}篇：${lesson(p.k,p.c).acts[p.a]}\n${p.res||'進行中'}`),...db.cards.map(r=>[`\n【決策卡】${day(r.t)}\n${r.q}`,...rows(r).map(([a,b])=>`${a}：${b||'未填'}`),`結果：${r.res||'未填'}`].join('\n')),...db.virtues.map(v=>`\n【五德】${day(v.t)} `+v.s.map((x,i)=>VIRTUES[i].k+x).join('、')),...KEYS.flatMap(k=>CHAPTERS.map((c,i)=>db.notes[noteKey(k,i)]?`\n【${TRACKS[k].n} ${c.n}篇】${lesson(k,i).ask}\n${db.notes[noteKey(k,i)]}`:'')).filter(Boolean)].join('\n')}

function book(){main.innerHTML=`<section class="book"><h1>孫子兵法 ${T().n}手冊</h1><div class="noprint" style="margin:18px 0 24px"><div class="tabbar">${tabs()}</div><div class="row"><button class="btn" id="pr">列印或存成 PDF</button></div></div>${CHAPTERS.map((c,i)=>{const l=lesson(db.track,i);return `<article><h2>${NUM[i]}、${l.rule}<small>${c.n}篇</small></h2><p>「${c.q}。」「${c.q2}。」</p><p>${c.plain}${l.link}</p><ul>${l.acts.map(a=>`<li>${a}</li>`).join('')}</ul><p><b>別用錯：</b>${l.warn}</p><p><b>真實案例，${CASES[db.track][i].t}：</b>${CASES[db.track][i].r}${CASES[db.track][i].k}<br><small>出處：${CASES[db.track][i].src.map(x=>x[0]).join('、')}</small></p></article>`}).join('')}</section>${foot}`;$('#pr').onclick=()=>print();$$('.tracks button').forEach(b=>b.onclick=()=>{setTrack(b.dataset.track);save();book();$(`.tracks [data-track=${db.track}]`).focus()})}

/* 帶團隊討論：投影用，四步走完一個真實案例。票數和決議不儲存 */
let mt=null;
function meet(k,i){if(!mt||mt.k!==k||mt.i!==i)mt={k,i,s:0,v:[0,0],do:'',who:''};setTrack(k);save();
 const c=CASES[k][i],ch=CHAPTERS[i],l=lesson(k,i),n=mt.v[0]+mt.v[1],names=['讀處境','表決','看後來','回到我們'];
 const body=[()=>`<p class="big">${c.s}</p><p class="tip">請一位同仁念出來。先不要討論，也不要查答案。</p>`,
 ()=>`<p class="big">${c.q}</p>${c.o.map((o,j)=>`<div class="vote"><p>${o}</p><div><button class="btn alt small" data-v="${j}" data-d="-1" aria-label="減一票：${o}">−</button><output>${mt.v[j]}</output><button class="btn small" data-v="${j}" data-d="1" aria-label="加一票：${o}">＋</button></div></div>`).join('')}<p class="tip">舉手表決，不能棄權。先請人數較少的一方說理由。</p>`,
 ()=>`<p class="mine2">實際走的是「${c.o[c.d]}」${n?`，我們有 ${mt.v[c.d]}／${n} 人這樣選`:''}。</p><p class="big">${c.r}</p><p class="tip">討論：當時有哪些條件，和我們現在不一樣？</p><p class="src">出處：${c.src.map(([a,u])=>`<a href="${u}" target="_blank" rel="noopener">${a}</a>`).join('、')}</p>`,
 ()=>`<p class="mq">「${ch.q}」</p><p class="big">${c.k}</p><p class="tip">討論：${l.ask}</p><label for="md">我們決定先做的一件事</label><input type="text" id="md" value="${esc(mt.do)}" placeholder="${l.acts.at(-1)}"><label for="mw">誰負責，什麼時候回報</label><input type="text" id="mw" value="${esc(mt.who)}" placeholder="例如：業務部，下週一會議"><div class="row"><button class="btn" id="mc">複製討論紀錄</button></div><p class="saved" id="st" role="status"></p>`][mt.s]();
 main.innerHTML=`<section class="meet"><p class="src">${TRACKS[k].n}，${ch.n}篇，帶團隊討論</p><h1>${title(c.t)}</h1><p class="src">${c.w}</p><ol class="mstep">${names.map((x,j)=>`<li ${j===mt.s?'aria-current="step"':''}>${x}</li>`).join('')}</ol>${body}<div class="row mnav">${mt.s?'<button class="btn alt" id="mb">上一步</button>':'<a class="btn alt" href="#cases">離開</a>'}${mt.s<3?`<button class="btn" id="mn">${names[mt.s+1]}</button>`:'<a class="btn alt" href="#cases">選下一個案例</a>'}</div></section>`;
 const go=d=>{mt.s+=d;meet(k,i);top_()};if($('#mb'))$('#mb').onclick=()=>go(-1);if($('#mn'))$('#mn').onclick=()=>go(1);
 $$('[data-v]').forEach(b=>b.onclick=()=>{const j=b.dataset.v;mt.v[j]=Math.max(0,Math.min(999,mt.v[j]+ +b.dataset.d));b.parentNode.querySelector('output').textContent=mt.v[j]});
 if($('#mc')){$('#md').oninput=e=>mt.do=e.target.value;$('#mw').oninput=e=>mt.who=e.target.value;
  $('#mc').onclick=async()=>{const x=[`團隊討論紀錄，${day(Date.now())}`,`案例：${c.t}（${c.w}）`,`問題：${c.q}`,...c.o.map((o,j)=>`${o}：${mt.v[j]} 票`),`實際走的是：${c.o[c.d]}`,`守則：${l.rule}（${ch.n}篇）`,`我們決定：${mt.do||'未填'}`,`負責與回報：${mt.who||'未填'}`,`出處：${c.src.map(s=>s[0]+' '+s[1]).join('；')}`].join('\n');
   try{await navigator.clipboard.writeText(x);$('#st').textContent='已複製，可以貼到會議紀錄。'}catch(e){$('#st').innerHTML='這個瀏覽器不允許複製，請直接選取下面的文字。<textarea readonly rows="9"></textarea>';$('#st textarea').value=x}}}}

function top_(){scrollTo(0,0);main.focus({preventScroll:true})}
const PAGES={home,cases,scenes,card,virtues,log,book,end};
function route(first){clearInterval(timer);hush();peek='';const h=location.hash.slice(1),mm=h.match(/^meet-(c|ir|edu)(\d+)$/),m=h.match(/^(c|ir|edu)(\d+)$/),i=m?m[2]-1:-1,k=m&&KEYS.find(x=>TRACKS[x].pre===m[1]);
 const name=CHAPTERS[i]||h==='end'?'home':PAGES[h]?h:'home';
 if(mm&&CHAPTERS[mm[2]-1]){meet(KEYS.find(x=>TRACKS[x].pre===mm[1]),mm[2]-1);document.title='帶團隊討論｜孫子兵法 領導教戰守則';$$('.bar a').forEach(a=>a.dataset.n==='cases'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(first!==true)top_();return}
 CHAPTERS[i]?chapter(k,i):h==='end'?end():PAGES[name]();
 document.title=(CHAPTERS[i]?CHAPTERS[i].n+'篇｜'+T().n+'｜':'')+'孫子兵法 領導教戰守則';
 $$('.bar a').forEach(a=>a.dataset.n===name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(first!==true)top_()}
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
addEventListener('hashchange',route);route(true);

/* 有新版就換上：瀏覽器可能留著舊的首頁檔，讀者還沒開始操作時重新載入一次 */
(async()=>{if(!location.protocol.startsWith('http'))return;let busy=false;['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>busy=true,{once:true}));
 try{const ver=t=>(t.match(/app\.js\?v=(\d+)/)||[])[1],now=ver(document.documentElement.innerHTML),r=await fetch(location.pathname,{cache:'reload'}),v=r.ok&&ver(await r.text());
  if(v&&now&&v!==now&&!busy&&sessionStorage.getItem('sz-v')!==v){sessionStorage.setItem('sz-v',v);location.reload()}}catch(e){}})();

/* 離線也能讀：第一次打開後，把檔案留在裝置上 */
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
