/* ===== 学習管理: 復習スケジュール(SRS)と学習記録 ===== */
let srs={},stats={};
const SRS_DAYS=[0,1,3,7,14,30];
const SRS_LABELS=['要復習（間違い直後）','1日後に復習','3日後に復習','1週間後に復習','2週間後に復習','1か月後（定着）'];
function loadProgress(id){
  try{srs=JSON.parse(localStorage.getItem('vocab-srs-'+id)||'{}')||{}}catch(e){srs={}}
  try{stats=JSON.parse(localStorage.getItem('vocab-stats-'+id)||'{}')||{}}catch(e){stats={}}
  try{game=Object.assign({xp:0,ach:{},bt:0,hm:0,bestCombo:0},JSON.parse(localStorage.getItem('vocab-game-'+id)||'{}'))}catch(e){game={xp:0,ach:{},bt:0,hm:0,bestCombo:0}}
  if(!game.seen)game.seen={};
  game.own=game.own||{};game.coins=game.coins||0;game.theme=game.theme||'def';
  applyTheme();
}
const saveSrs=()=>{try{localStorage.setItem('vocab-srs-'+BOOK_ID,JSON.stringify(srs))}catch(e){}};
const saveStats=()=>{try{localStorage.setItem('vocab-stats-'+BOOK_ID,JSON.stringify(stats))}catch(e){}};
const dkey=t=>{const d=new Date(t||Date.now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const isDue=id=>!!(srs[id]&&srs[id].d<=Date.now());
function srsMark(id,ok){
  const now=Date.now(),e=srs[id]||{b:0,d:0,m:0};
  if(ok){
    // 期限が来ている(または初回)ときだけ段階を上げる。先取り復習では上がらない
    if(!e.d||e.d<=now){e.b=Math.min(5,(e.b||0)+1);e.d=now+SRS_DAYS[e.b]*864e5}
  }else{e.b=0;e.d=now;e.m=(e.m||0)+1}
  srs[id]=e;saveSrs();
}
function statAdd(ok){
  const k=dkey(),e=stats[k]||(stats[k]={a:0,c:0});
  e.a++;if(ok)e.c++;saveStats();
}
function statFix(){const e=stats[dkey()];if(e){e.c++;saveStats()}}

function statsView(){
  const today=stats[dkey()]||{a:0,c:0};
  let streak=0;const d=new Date();
  if(!(stats[dkey(d)]&&stats[dkey(d)].a))d.setDate(d.getDate()-1);
  while(stats[dkey(d)]&&stats[dkey(d)].a){streak++;d.setDate(d.getDate()-1)}
  let total=0,totalC=0;for(const k in stats){total+=stats[k].a||0;totalC+=stats[k].c||0}
  const days=[];
  for(let i=13;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);const e=stats[dkey(x)]||{a:0,c:0};days.push({day:x.getDate(),a:e.a,c:e.c})}
  const mx=Math.max(1,...days.map(x=>x.a));
  const cnt=[0,0,0,0,0,0];let seen=0;
  for(const w of W){const e=srs[w.id];if(e){seen++;cnt[Math.min(5,e.b||0)]++}}
  const dueN=W.filter(w=>isDue(w.id)).length;
  const rank=Object.entries(store).filter(([i])=>byId[i]).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const pct=(c,a)=>a?Math.round(c/a*100)+'%':'-';
  app.innerHTML=`<div class="head"><span>学習記録</span><button onclick="home()">戻る</button></div>
  <div class="stat-grid">
    <div class="stat-card"><b>${today.a}</b><span>今日の回答数</span></div>
    <div class="stat-card"><b>${pct(today.c,today.a)}</b><span>今日の正答率</span></div>
    <div class="stat-card"><b>${streak}日</b><span>連続学習</span></div>
    <div class="stat-card"><b>${total}</b><span>これまでの回答数（正答率 ${pct(totalC,total)}）</span></div>
  </div>
  <h2>直近14日間の回答数</h2>
  <div class="bars">${days.map(x=>`<div class="bc${x.a?'':' zero'}">${x.a||''}<i style="height:${Math.round(x.a/mx*90)}px"></i></div>`).join('')}</div>
  <div class="bar-labels">${days.map(x=>`<span>${x.day}</span>`).join('')}</div>
  <h2>覚え具合（全${W.length}語）</h2>
  <div class="dist">
    <div><span>まだ未学習</span><i style="width:${(W.length-seen)/Math.max(1,W.length)*100}%"></i><em>${W.length-seen}</em></div>
    ${cnt.map((c,i)=>`<div><span>${SRS_LABELS[i]}</span><i style="width:${c/Math.max(1,W.length)*100}%"></i><em>${c}</em></div>`).join('')}
  </div>
  <p style="color:var(--sub);font-size:16px">今日の復習の期限が来ている単語: <b style="color:var(--acc)">${dueN}語</b></p>
  ${achHtml()}${examHistHtml()}
  <h2>苦手ランキング（間違いの多い順）</h2>
  ${rank.length?`<div class="list">${rank.map(([i,c],k)=>`<div><div style="flex:1"><span class="num">${k+1}</span><b>${esc(byId[i].en)}</b>${spk(byId[i].en)}<br><span>${esc(byId[i].ja)}　間違い${c}回</span></div></div>`).join('')}</div>`:'<p style="color:var(--sub)">まだありません。</p>'}
  <div class="row"><button id="sreset">この単語帳の学習記録をリセット</button></div>`;
  document.getElementById('sreset').onclick=()=>{
    if(confirm('復習スケジュールと学習記録をリセットしますか?（間違えた問題の保存は消えません）')){srs={};stats={};saveSrs();saveStats();statsView()}
  };
}
