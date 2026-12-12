/* ===== ハングマン(文字当て) ===== */
let HG_PEN=null;
function hg(){
  const w=S.list[S.i];if(!w)return done();
  const chars=[...w.en];
  const isL=c=>/[a-zA-Z]/.test(c);
  const target=[...new Set(chars.filter(isL).map(c=>c.toLowerCase()))];
  const used=new Set();let miss=0,fin=false;const MAX=6;
  app.innerHTML=head()+`<div class="q">${esc(w.ja)}</div>${TTS.ok?`<div class="row">${spkL(w.en,'聞く（ライフが1になる）',0,false,' data-pen="1"')}${spkL(w.en,'ゆっくり（ライフが1に）','slow',false,' data-pen="1"')}</div>`:''}<div class="hm-word" id="hmw"></div><div class="hm-life" id="hml"></div><div class="hm-keys">${'abcdefghijklmnopqrstuvwxyz'.split('').map(k=>`<button type="button" data-k="${k}">${k.toUpperCase()}</button>`).join('')}</div><div class="row"><button id="hmh">ヒント（ミス1回ぶん）</button></div><div id="m"></div>`;
  const wEl=document.getElementById('hmw'),lEl=document.getElementById('hml'),hint=document.getElementById('hmh');
  const keys=[...app.querySelectorAll('.hm-keys button')];
  const draw=lost=>{
    wEl.innerHTML=chars.map(c=>!isL(c)?(c===' '?'<span class="sp"></span>':`<span class="ch nb">${esc(c)}</span>`):(used.has(c.toLowerCase())?`<span class="ch">${esc(c)}</span>`:lost?`<span class="ch lost">${esc(c)}</span>`:'<span class="ch u">_</span>')).join('');
    lEl.textContent='♥'.repeat(MAX-miss)+'♡'.repeat(miss);
  };
  const finish=ok=>{
    if(fin)return;fin=true;HG_PEN=null;
    keys.forEach(b=>{b.disabled=true});hint.hidden=true;
    draw(!ok);mark(w,ok);
    if(ok){game.hm=(game.hm||0)+1;coinAdd(3,'',true);saveGame();achCheck()}
    document.getElementById('m').innerHTML=`<div class="msg ${ok?'':'bad'}">${ok?'クリア！':'ゲームオーバー'}　<b>${esc(w.en)}</b>${spk(w.en)}</div>${ansNt(w)}<div class="row"><button class="main" id="nx">次へ</button></div>`;
    document.getElementById('nx').onclick=()=>{S.i++;hg()};
    if(TTS.ok)speak(w.en);
  };
  const check=()=>{if(target.every(c=>used.has(c)))finish(true);else if(miss>=MAX)finish(false)};
  HG_PEN=()=>{
    if(fin)return;
    if(miss<MAX-1){miss=MAX-1;draw(false);toast('聞いたのでライフが残り1になりました','dm')}
  };
  keys.forEach(b=>b.onclick=()=>{
    if(fin)return;const k=b.dataset.k;if(used.has(k))return;
    used.add(k);b.disabled=true;
    if(target.includes(k))b.classList.add('ok');else{b.classList.add('ng');miss++}
    draw(false);check();
  });
  hint.onclick=()=>{
    if(fin)return;
    const rest=target.filter(c=>!used.has(c));if(!rest.length)return;
    const c=rest[Math.floor(Math.random()*rest.length)];
    used.add(c);miss++;
    keys.forEach(b=>{if(b.dataset.k===c){b.disabled=true;b.classList.add('ok')}});
    draw(false);check();
  };
  draw(false);
}

/* ===== モンスターバトル ===== */
const MONS=['👾','👻','🐲','🦖','🧟','👹','🦑','🐉','🤖','🦄'];
function bt(){
  if(S.stage===undefined){S.stage=1;S.mmax=5;S.mhp=5;S.hmax=3;S.hearts=S.hmax;S.kills=0}
  const w=S.list[S.i];
  if(!w)return btEnd(true);
  const ej=S.dir==='ej',q=ej?w.en:w.ja,k=ej?'ja':'en';
  const opts=shuffle([w,...shuffle(W.filter(x=>x.id!==w.id&&x[k]!==w[k])).slice(0,3)]);
  const hearts=n=>'♥'.repeat(Math.max(0,n))+'♡'.repeat(Math.max(0,S.hmax-n));
  app.innerHTML=head()+`<div class="bt-mon"><div class="bt-em" id="btem">${MONS[(S.stage-1)%MONS.length]}</div><div class="bt-bar"><i id="btb" style="width:${S.mhp/S.mmax*100}%"></i></div><div class="bt-info">Stage ${S.stage}　モンスターHP <b id="bthp">${S.mhp}</b> / ${S.mmax}　　あなた <span class="hm-life" style="font-size:20px;letter-spacing:2px">${hearts(S.hearts)}</span></div></div><div class="q">${esc(q)}${ej?spk(w.en):''}</div><div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[k])}</button>`).join('')}</div>`;
  if(ej)autoSpeak(w.en);
  let ans=false;const SS=S;
  app.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{
    if(ans)return;ans=true;
    const ok=+b.dataset.i===w.id;
    const forgiven=mark(w,ok);
    b.classList.add(ok?'ok':'ng');
    if(!ok)app.querySelectorAll('.opts button').forEach(x=>{if(+x.dataset.i===w.id)x.classList.add('ok')});
    const em=document.getElementById('btem');
    if(ok){
      const dmg=1+Math.min(2,Math.floor(COMBO/4));
      S.mhp=Math.max(0,S.mhp-dmg);
      document.getElementById('btb').style.width=(S.mhp/S.mmax*100)+'%';
      document.getElementById('bthp').textContent=S.mhp;
      if(em)em.classList.add('hit');
      toast('−'+dmg+' ダメージ','dm');
    }else{if(!forgiven)S.hearts--;if(em)em.classList.add('atk')}
    setTimeout(()=>{
      if(S!==SS||S.over)return;
      if(S.hearts<=0)return btEnd(false);
      if(S.mhp<=0){
        S.kills++;game.bt=(game.bt||0)+1;xpAdd(30);coinAdd(10,'撃破');saveGame();achCheck();
        toast('モンスターを倒した！','cb');
        S.stage++;S.mmax+=2;S.mhp=S.mmax;S.hearts=Math.min(S.hmax,S.hearts+1);
      }
      S.i++;bt();
    },ok?650:1100);
  });
}
function btEnd(win){
  document.onkeydown=null;stopTA();
  if(win){coinAdd(20,'全問クリア');celebrate()}
  const w=S.wrong.map(i=>byId[i]).filter(Boolean);
  app.innerHTML=`<h1>${win?'全問クリア！':'ゲームオーバー'}</h1><div class="score">${S.kills} 体撃破</div>
  <p style="text-align:center;color:var(--sub);margin-top:-8px">到達 Stage ${S.stage}　正解 ${S.ok}問</p>
  ${w.length?`<h2>間違えた問題(${w.length}語・保存済み)</h2><div class="list">${w.map(x=>`<div><div style="flex:1"><b>${esc(x.en)}</b>${spk(x.en)} <span>${esc(x.ja)}</span>${nt(x)}</div></div>`).join('')}</div>`:''}
  <div class="row"><button class="main" id="again">もう一度</button></div>
  <div class="row"><button id="hmb">ホームへ</button></div>`;
  document.getElementById('hmb').onclick=home;
  document.getElementById('again').onclick=()=>start('bt',S.pool,S.dir,true,false);
}
