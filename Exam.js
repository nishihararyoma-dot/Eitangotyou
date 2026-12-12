/* ===== 模擬テスト(マークシート) ===== */
const CN=['①','②','③','④'];
let EX=null,exTimer=0,EXP=[];
const fmtT=t=>{t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const exKey=()=>'vocab-exam-'+BOOK_ID,exSeenKey=()=>'vocab-exseen-'+BOOK_ID,exHistKey=()=>'vocab-exhist-'+BOOK_ID,exLastKey=()=>'vocab-exlast-'+BOOK_ID;
function exSavedInfo(){
  const e=lsGet(exKey(),null);
  if(!e||!Array.isArray(e.qs)||!e.qs.length||!e.qs.every(q=>byId[q.w]&&q.o.every(i=>byId[i])))return null;
  return e;
}
function exLoad(){const e=exSavedInfo();if(!e)return false;EX={...e,t0:null,running:false};return true}
const exUsed=()=>EX.used+(EX.t0?(Date.now()-EX.t0)/1000:0);
function exSave(){if(!EX)return;lsSet(exKey(),{id:EX.id,cfg:EX.cfg,qs:EX.qs,a:EX.a,used:exUsed(),tab:EX.tab})}
function exStop(){clearInterval(exTimer);exTimer=0}
function exPause(){if(!EX)return;exSave();EX.used=exUsed();EX.t0=null;exStop();EX.running=false}
document.addEventListener('visibilitychange',()=>{
  if(!EX||!EX.running)return;
  if(document.hidden){EX.used=exUsed();EX.t0=null;exSave()}else{EX.t0=Date.now()}
});
window.addEventListener('pagehide',()=>{if(EX&&EX.running)exSave()});

function exBuild(cfg,pool){
  const seen=lsGet(exSeenKey(),{});
  const cand=shuffle([...pool]);
  // 出題済みの少ない順(同数ならランダム)。全部出し切るまで同じ問題は出ない
  if(cfg.avoid)cand.sort((a,b)=>((seen[a.id]||{}).c||0)-((seen[b.id]||{}).c||0)||((seen[a.id]||{}).l||0)-((seen[b.id]||{}).l||0));
  const ordered=shuffle(cand.slice(0,Math.min(cfg.n,cand.length)));
  const lnN=(cfg.listen&&TTS.ok)?Math.round(ordered.length*0.3):0;
  const lset=new Set(shuffle(ordered.map((_,i)=>i)).slice(0,lnN));
  return ordered.map((w,i)=>{
    const k=lset.has(i)?'ls':(cfg.dir==='mix'?(Math.random()<0.5?'ej':'je'):cfg.dir);
    const key=k==='je'?'en':'ja';
    const ds=[],u=new Set([w[key]]);
    for(const x of shuffle(W.filter(x=>x.id!==w.id))){if(u.has(x[key]))continue;u.add(x[key]);ds.push(x);if(ds.length===3)break}
    return{w:w.id,k,o:shuffle([w,...ds]).map(x=>x.id)};
  });
}
function examHistHtml(){
  const hist=lsGet(exHistKey(),[]);if(!hist.length)return'';
  return`<h2>模擬テストの成績</h2><div class="list">${hist.slice(0,8).map(h=>{const d=new Date(h.t);return`<div><div style="flex:1"><b>${h.c} / ${h.n}</b>（${h.pct}%）${h.pass?'　合格':''}<br><span>${d.getMonth()+1}/${d.getDate()}　${fmtT(h.used)}</span></div></div>`}).join('')}</div>`;
}
function exResumeHtml(){
  const e=exSavedInfo();if(!e)return'';
  return`<div class="due-box"><span>途中の模擬テスト: ${e.a.filter(x=>x!==null).length}/${e.qs.length}問回答</span><button class="main" id="exResume">続きから</button></div>`;
}
function examSetup(pool){
  exStop();
  EXP=pool||(EXP.length?EXP:W);
  const saved=exSavedInfo(),lastR=lsGet(exLastKey(),null);
  const cfg=Object.assign({n:20,tl:0,pass:80,dir:'ej',listen:false,avoid:true},lsGet('vocab-excfg-'+BOOK_ID,{}));
  const sel=(id,arr,cur)=>`<select id="${id}">${arr.map(([v,t])=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
  app.innerHTML=`<div class="head"><span>模擬テスト（マークシート）</span><button onclick="home()">戻る</button></div>
  ${saved?`<div class="due-box col"><div>途中のテストがあります：${saved.qs.length}問中 ${saved.a.filter(x=>x!==null).length}問回答・経過 ${fmtT(saved.used)}</div><div class="row"><button class="main" id="exres">続きから</button><button id="exrst">最初からやり直す</button><button id="exdel">破棄</button></div></div>`:''}
  <h2>新しいテスト</h2>
  <p style="color:var(--sub);font-size:15px;margin:0">出題範囲: ホームで選んだ範囲（${EXP.length}語）</p>
  <label for="exn">問題数</label>${sel('exn',[[10,'10問'],[20,'20問'],[50,'50問'],[100,'100問'],[0,'範囲の全部（'+EXP.length+'問）']],cfg.n)}
  <label for="exd">出題の向き</label>${sel('exd',[['ej','英語 → 日本語'],['je','日本語 → 英語'],['mix','まぜる']],cfg.dir)}
  <label for="ext">制限時間</label>${sel('ext',[[0,'なし'],[10,'10分'],[20,'20分'],[30,'30分'],[60,'60分']],cfg.tl)}
  <label for="exp">合格ライン</label>${sel('exp',[[60,'60%'],[70,'70%'],[80,'80%'],[90,'90%']],cfg.pass)}
  <label class="chk"><input type="checkbox" id="exl"${cfg.listen&&TTS.ok?' checked':''}${TTS.ok?'':' disabled'}>リスニング問題を3割まぜる</label>
  <label class="chk"><input type="checkbox" id="exa"${cfg.avoid?' checked':''}>過去に出した問題を避ける（全部出し切るまで重複しない）</label>
  <button class="main" id="exgo" style="margin-top:14px">テスト開始</button>
  <div class="row"><button id="exreset">出題履歴をリセット</button>${lastR?'<button id="exlast">前回の結果を見る</button>':''}</div>
  ${examHistHtml()}`;
  const g=id=>document.getElementById(id);
  if(saved){
    g('exres').onclick=()=>{if(exLoad())examRun()};
    g('exrst').onclick=()=>{
      if(!confirm('最初からやり直しますか？（同じ問題で、回答と時間をリセットします）'))return;
      if(exLoad()){EX.a=EX.qs.map(()=>null);EX.used=0;exSave();examRun()}
    };
    g('exdel').onclick=()=>{if(confirm('途中のテストを破棄しますか？')){try{localStorage.removeItem(exKey())}catch(e){}examSetup(EXP)}};
  }
  g('exreset').onclick=()=>{if(confirm('出題履歴をリセットしますか？')){try{localStorage.removeItem(exSeenKey())}catch(e){}toast('出題履歴をリセットしました')}};
  if(lastR)g('exlast').onclick=()=>examResult(lastR);
  g('exgo').onclick=()=>{
    if(!EXP.length){alert('出題範囲に問題がありません');return}
    if(saved&&!confirm('途中のテストがあります。破棄して新しく始めますか？'))return;
    const c={n:parseInt(g('exn').value,10)||0,tl:parseInt(g('ext').value,10)||0,pass:parseInt(g('exp').value,10)||80,dir:g('exd').value,listen:g('exl').checked,avoid:g('exa').checked};
    lsSet('vocab-excfg-'+BOOK_ID,c);
    const run={...c,n:c.n||EXP.length};
    const qs=exBuild(run,EXP);
    EX={id:Date.now(),cfg:run,qs,a:qs.map(()=>null),used:0,t0:null,running:false,tab:'paper'};
    exSave();examRun();
  };
}
function examRun(){
  if(!EX)return;
  exStop();
  EX.running=true;EX.t0=Date.now();
  const n=EX.qs.length,cfg=EX.cfg;
  const paper=EX.qs.map((q,i)=>{
    const w=byId[q.w];
    const h=q.k==='ls'?`<div class="qt">🎧 音声を聞いて、意味を選ぶ</div><div class="row">${spkL(w.en,'聞く')}${spkL(w.en,'ゆっくり','slow')}</div>`
      :q.k==='ej'?`<div class="qt">${esc(w.en)}${spk(w.en)}</div>`:`<div class="qt">${esc(w.ja)}</div>`;
    const ops=q.o.map((id,j)=>`<button type="button" class="op" data-q="${i}" data-c="${j}"><span class="cn">${CN[j]}</span><span>${esc(q.k==='je'?byId[id].en:byId[id].ja)}</span></button>`).join('');
    return`<div class="qi" id="qi${i}"><div class="qh"><span class="no">${i+1}</span><div style="flex:1">${h}</div></div>${ops}</div>`;
  }).join('');
  const sheet=EX.qs.map((q,i)=>`<div class="sr" id="sr${i}"><button type="button" class="sn" data-go="${i}">${i+1}</button>${q.o.map((_,j)=>`<button type="button" class="bub" data-q="${i}" data-c="${j}">${CN[j]}</button>`).join('')}</div>`).join('');
  app.innerHTML=`<div class="ex-wrap ${EX.tab==='sheet'?'show-sheet':'show-paper'}" id="exw">
  <div class="head"><span>模擬テスト　<b id="excl"></b>　回答 <b id="exans">0</b>/${n}</span><button id="expause">中断</button></div>
  <div class="ex-tabs"><button type="button" id="tabp">問題用紙</button><button type="button" id="tabs">マークシート</button></div>
  <div class="ex-panes">
    <div class="paper">${paper}<button class="main" id="exsub2">提出して採点する</button></div>
    <div class="sheet"><h2 style="margin-top:0">マークシート</h2><div class="sheet-body">${sheet}</div><button class="main" id="exsub" style="margin-top:12px">提出して採点する</button></div>
  </div></div>`;
  const wrap=document.getElementById('exw');
  const setTab=t=>{
    EX.tab=t;
    if(wrap){wrap.classList.toggle('show-paper',t==='paper');wrap.classList.toggle('show-sheet',t==='sheet')}
    document.getElementById('tabp').classList.toggle('cur',t==='paper');
    document.getElementById('tabs').classList.toggle('cur',t==='sheet');
  };
  document.getElementById('tabp').onclick=()=>{setTab('paper');exSave()};
  document.getElementById('tabs').onclick=()=>{setTab('sheet');exSave()};
  setTab(EX.tab==='sheet'?'sheet':'paper');
  const refresh=i=>{
    const a=EX.a[i];
    app.querySelectorAll('[data-q="'+i+'"]').forEach(b=>b.classList.toggle('on',+b.dataset.c===a));
    const sr=document.getElementById('sr'+i);if(sr)sr.classList.toggle('done',a!==null);
  };
  const count=()=>{document.getElementById('exans').textContent=EX.a.filter(x=>x!==null).length};
  EX.qs.forEach((_,i)=>refresh(i));count();
  app.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.q,c=+b.dataset.c;
    EX.a[i]=EX.a[i]===c?null:c;
    refresh(i);count();exSave();
  });
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
    const el=document.getElementById('qi'+b.dataset.go);
    if(el){setTab('paper');el.scrollIntoView({behavior:'smooth',block:'center'})}
  });
  document.getElementById('expause').onclick=()=>{exPause();home();toast('中断しました。ホームの「続きから」で再開できます')};
  document.getElementById('exsub').onclick=()=>examSubmit(false);
  document.getElementById('exsub2').onclick=()=>examSubmit(false);
  const clk=document.getElementById('excl');
  const tick=()=>{
    if(!EX||!EX.running)return;
    const u=exUsed();
    if(cfg.tl>0){
      const left=cfg.tl*60-u;
      clk.textContent='残り '+fmtT(left);clk.classList.toggle('warn',left<60);
      if(left<=0)examSubmit(true);
    }else clk.textContent='経過 '+fmtT(u);
  };
  tick();exTimer=setInterval(tick,1000);
}
function examSubmit(auto){
  if(!EX)return;
  if(!auto){
    const un=EX.a.filter(x=>x===null).length;
    if(!confirm(un>0?'未回答が'+un+'問あります。提出して採点しますか？':'提出して採点しますか？'))return;
  }
  exStop();
  const used=exUsed();
  const R={qs:EX.qs,a:EX.a,cfg:EX.cfg,used,t:Date.now()};
  const seen=lsGet(exSeenKey(),{});
  let c=0;
  R.qs.forEach((q,i)=>{
    const ok=R.a[i]===q.o.indexOf(q.w);
    if(ok)c++;
    srsMark(q.w,ok);statAdd(ok);game.seen[q.w]=Date.now();
    if(!ok)store[q.w]=(store[q.w]||0)+1;
    const e=seen[q.w]||{c:0,l:0};e.c++;e.l=Date.now();seen[q.w]=e;
  });
  save();lsSet(exSeenKey(),seen);
  R.c=c;R.n=R.qs.length;R.pct=Math.round(c/R.n*100);R.pass=R.pct>=R.cfg.pass;
  const hist=lsGet(exHistKey(),[]);
  hist.unshift({t:R.t,n:R.n,c,pct:R.pct,used:Math.round(used),pass:R.pass});
  lsSet(exHistKey(),hist.slice(0,30));
  lsSet(exLastKey(),R);
  try{localStorage.removeItem(exKey())}catch(e){}
  game.ex=(game.ex||0)+1;if(R.pass)game.exPass=(game.exPass||0)+1;if(c===R.n)game.exFull=(game.exFull||0)+1;
  xpAdd(c*5+(R.pass?50:0)+(c===R.n?50:0));
  coinAdd(c+(R.pass?30:0)+(c===R.n?50:0),'模擬テスト');
  achCheck();
  if(R.pass)celebrate();
  EX=null;
  examResult(R);
}
function examResult(R){
  exStop();
  const wrong=[];
  R.qs.forEach((q,i)=>{if(R.a[i]!==q.o.indexOf(q.w))wrong.push(q.w)});
  const unans=R.a.filter(x=>x===null).length;
  const sheet=R.qs.map((q,i)=>{
    const ci=q.o.indexOf(q.w),a=R.a[i],ok=a===ci;
    return`<div class="sr"><span class="sn">${i+1}</span>${q.o.map((_,j)=>`<span class="bub${j===a?(ok?' on ok':' on ng'):''}${j===ci?' ans':''}">${CN[j]}</span>`).join('')}<span class="rm ${ok?'ok':'ng'}">${ok?'○':'×'}</span></div>`;
  }).join('');
  const rows=R.qs.map((q,i)=>{
    const w=byId[q.w],ci=q.o.indexOf(q.w),a=R.a[i],ok=a===ci;
    const txt=id=>q.k==='je'?byId[id].en:byId[id].ja;
    const qt=q.k==='je'?w.ja:q.k==='ls'?'🎧 '+w.en:w.en;
    return`<div class="rr${ok?'':' wr'}"><div style="flex:1"><span class="num">${i+1}</span><b>${esc(qt)}</b>${spk(w.en)}<br><span>正解 ${CN[ci]} ${esc(txt(q.w))}</span>${ok?'':`<br><span class="bad">あなたの答え: ${a===null?'未回答':CN[a]+' '+esc(txt(q.o[a]))}</span>`}${nt(w)}</div><b class="${ok?'okm':'ngm'}">${ok?'○':'×'}</b></div>`;
  }).join('');
  app.innerHTML=`<h1>${R.pass?'合格！':'もう少し！'}</h1><div class="score">${R.c} / ${R.n}</div>
  <p style="text-align:center;color:var(--sub);margin-top:-8px">正答率 ${R.pct}%（合格ライン ${R.cfg.pass}%）　所要時間 ${fmtT(R.used)}　未回答 ${unans}問</p>
  <h2>マークシート（答え合わせ）</h2>
  <p style="color:var(--sub);font-size:14px;margin:0 0 6px">塗りつぶし＝あなたの答え　二重の輪＝正解</p>
  <div class="sheet"><div class="sheet-body" style="columns:2 230px">${sheet}</div></div>
  <h2>解説</h2>
  <div class="row"><button class="main" id="fAll">すべて</button><button id="fNg">間違いのみ（${wrong.length}）</button></div>
  <div id="rrs" style="margin-top:12px">${rows}</div>
  ${wrong.length?'<div class="row"><button class="main" id="exrv">間違えた問題をクイズで復習</button></div>':''}
  <div class="row"><button class="main" id="exnew">新しいテスト</button></div>
  <div class="row"><button id="exhome">ホームへ</button></div>`;
  const g=id=>document.getElementById(id);
  g('fAll').onclick=()=>g('rrs').classList.remove('only-wr');
  g('fNg').onclick=()=>g('rrs').classList.add('only-wr');
  if(wrong.length)g('exrv').onclick=()=>{last.tl=0;start('qz',wrong.map(id=>byId[id]),'ej',true,false)};
  g('exnew').onclick=()=>examSetup();
  g('exhome').onclick=home;
}
