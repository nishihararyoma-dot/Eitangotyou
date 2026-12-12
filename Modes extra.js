/* ===== 穴埋めスペル ===== */
function fb(){
  const w=S.list[S.i];if(!w)return done();
  const chars=[...w.en];
  const idx=[];chars.forEach((c,i)=>{if(/[a-zA-Z]/.test(c))idx.push(i)});
  const cand=idx.length>3?idx.slice(1):idx;
  const nb=Math.min(cand.length,Math.max(1,Math.round(idx.length*0.4)));
  const blanks=new Set(shuffle(cand).slice(0,nb));
  const cells=chars.map((c,i)=>blanks.has(i)
    ?`<input class="bl" type="text" maxlength="1" data-i="${i}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="空欄">`
    :c===' '?'<span class="sp"></span>':`<span class="ch">${esc(c)}</span>`).join('');
  app.innerHTML=head()+`<div class="q">${esc(w.ja)}</div>${TTS.ok?`<div class="row">${spkL(w.en,'聞く')}${spkL(w.en,'ゆっくり','slow')}</div>`:''}<div class="blanks">${cells}</div><div class="row"><button class="unk" id="unk">わからない</button><button class="main" id="go">答え合わせ</button></div><div id="m"></div>`;
  const inputs=[...app.querySelectorAll('.bl')],goBtn=document.getElementById('go'),unk=document.getElementById('unk');
  if(TTS.ok)speak(w.en);
  if(inputs[0])inputs[0].focus();
  inputs.forEach((el,k)=>{
    el.oninput=()=>{
      el.value=el.value.slice(-1);
      if(el.value){if(inputs[k+1])inputs[k+1].focus();else goBtn.focus()}
    };
    el.onkeydown=e=>{
      if(e.key==='Backspace'&&!el.value&&inputs[k-1]){e.preventDefault();inputs[k-1].value='';inputs[k-1].focus()}
    };
    el.onfocus=()=>{try{el.select()}catch(e){}};
  });
  let fin=false;
  const judge=giveUp=>{
    if(fin){S.i++;return fb()}
    fin=true;
    let ok=!giveUp;
    inputs.forEach(el=>{
      const good=el.value.toLowerCase()===chars[+el.dataset.i].toLowerCase();
      if(!good)ok=false;
      el.disabled=true;el.classList.add(good?'ok':'ng');
    });
    mark(w,ok);
    unk.hidden=true;
    document.getElementById('m').innerHTML=`<div class="msg ${ok?'':'bad'}">${ok?'正解':'不正解'}:<b>${esc(w.en)}</b>${spk(w.en)}</div>${ansNt(w)}`;
    goBtn.textContent='次へ';goBtn.focus();
  };
  goBtn.onclick=()=>judge(false);
  unk.onclick=()=>judge(true);
  document.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();judge(false)}};
}

/* ===== タイムアタック(制限時間・テスト系モード共通) ===== */
const TIMED=new Set(['fc','qz','ty','mt','lc','lt','fb','hg','bt']);
let taTimer=0;
function stopTA(){clearInterval(taTimer);taTimer=0}
function taTick(){
  if(!S.limit||S.over){stopTA();return}
  const left=Math.max(0,S.tEnd-Date.now());
  const t=document.getElementById('tm'),b=document.getElementById('tab');
  if(t)t.textContent=Math.ceil(left/1000);
  if(b)b.style.width=(left/(S.limit*10))+'%';
  if(left<=0){S.over=true;stopTA();doneTimed(true)}
}
function doneTimed(timeup){
  stopTA();document.onkeydown=null;
  const key='vocab-ta-'+BOOK_ID+'-'+S.mode+'-'+S.dir+'-'+S.limit;
  let best=0;try{best=parseInt(localStorage.getItem(key)||'0',10)||0}catch(e){}
  const rec=S.ok>best;
  if(rec){try{localStorage.setItem(key,String(S.ok))}catch(e){}}
  coinAdd(5+Math.floor(S.ok/2)+(rec?10:0),timeup?'タイムアップ':'クリア');celebrate();
  const w=S.wrong.map(i=>byId[i]).filter(Boolean);
  const bl=S.limit;const label=bl>=60&&bl%60===0?(bl/60)+'分':bl+'秒';
  app.innerHTML=`<h1>${timeup?'タイムアップ！':'全問終了！'}</h1><div class="score">${S.ok} 問正解</div>
  <p style="text-align:center;color:var(--sub);margin-top:-8px">${MODES[S.mode]}・${label}　${rec?'ベスト更新！':'ベスト: '+best+'問'}</p>
  ${w.length?`<h2>間違えた問題(${w.length}語・保存済み)</h2><div class="list">${w.map(x=>`<div><div style="flex:1"><b>${esc(x.en)}</b>${spk(x.en)} <span>${esc(x.ja)}</span>${nt(x)}</div></div>`).join('')}</div>`:''}
  <div class="row"><button class="main" id="again">もう一度</button></div>
  <div class="row"><button id="hm">ホームへ</button></div>`;
  document.getElementById('hm').onclick=home;
  document.getElementById('again').onclick=()=>start(S.mode,S.pool,S.dir,true,false);
}

/* ===== 発音練習(録音して聞き比べ・発音チェック) ===== */
const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
const PR={mr:null,stream:null,url:null,audio:null,rec:null,tok:0,el:null,unl:false};
// iPad対策: 自分の声の再生用に1つのaudio要素を使い回し、ボタンを押した瞬間に再生を解禁しておく
function prEl(){if(!PR.el){PR.el=new Audio();PR.el.preload='auto'}return PR.el}
function prUnlock(){
  if(PR.unl)return;
  try{const a=prEl();a.src='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA';a.play().then(()=>{PR.unl=true}).catch(()=>{})}catch(e){}
}
function prStop(){
  PR.tok++;
  try{if(PR.mr&&PR.mr.state==='recording'){PR.mr.onstop=null;PR.mr.stop()}}catch(e){}
  try{if(PR.stream)PR.stream.getTracks().forEach(t=>t.stop())}catch(e){}
  try{if(PR.rec){PR.rec.onend=null;PR.rec.abort()}}catch(e){}
  try{if(PR.el)PR.el.pause()}catch(e){}
  if(PR.url){try{URL.revokeObjectURL(PR.url)}catch(e){}}
  PR.mr=PR.stream=PR.url=PR.audio=PR.rec=null;
}
const normSp=t=>String(t).toLowerCase().replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
function pr(){
  prStop();
  const w=S.list[S.i];if(!w)return done();
  S.prRes=S.prRes||{};
  const canRec=!!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
  const canSR=!!SpeechRec;
  app.innerHTML=head()+`<div class="pr-word"><b>${esc(w.en)}</b>${spk(w.en)}<div class="ja">${esc(w.ja)}</div>${nt(w)}</div>
  <div class="listen-box">
    ${spkL(w.en,'お手本を聞く')}${spkL(w.en,'ゆっくり聞く','slow')}
    ${canRec?`<button type="button" class="spkL rec" id="rec"><span>● 録音する（最大6秒）</span></button>
    <div class="row" id="recx" hidden style="margin-top:0"><button type="button" class="spkL" id="myp"><span>▶ 自分の声</span></button>${TTS.ok?'<button type="button" class="spkL" id="cmp"><span>⇄ 聞き比べ</span></button>':''}</div>`:''}
    ${canSR?'<button type="button" class="spkL" id="chk"><span>🎤 発音チェック</span></button>':''}
  </div>
  ${(!canRec&&!canSR)?'<p class="msg bad">この端末・ブラウザでは録音と音声認識が使えません。お手本を聞いて真似してみましょう。</p>':''}
  <div id="m"></div>
  <div class="row"><button id="prv"${S.i?'':' disabled'}>前へ</button><button class="main" id="nx">次へ</button></div>`;
  if(TTS.ok)speak(w.en);
  const m=document.getElementById('m');
  const playMine=()=>{if(!PR.url)return;const a=prEl();try{a.pause()}catch(e){}a.src=PR.url;a.currentTime=0;a.play().catch(()=>{m.innerHTML='<div class="msg bad">自分の声を再生できませんでした。「自分の声」ボタンを押してみてください。</div>'})};

  const recBtn=document.getElementById('rec');
  if(recBtn)recBtn.onclick=async()=>{
    prUnlock();
    if(PR.mr&&PR.mr.state==='recording'){PR.mr.stop();return}
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){m.innerHTML='<div class="msg bad">マイクを使えません。ブラウザのマイク許可を確認してください。</div>';return}
    PR.stream=stream;
    const type=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    let mr;
    try{mr=type?new MediaRecorder(stream,{mimeType:type}):new MediaRecorder(stream)}
    catch(e){stream.getTracks().forEach(t=>t.stop());m.innerHTML='<div class="msg bad">録音を開始できませんでした。</div>';return}
    const chunks=[];PR.mr=mr;
    mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    mr.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      recBtn.classList.remove('on');recBtn.firstElementChild.textContent='● 録音し直す';
      if(!chunks.length)return;
      if(PR.url)URL.revokeObjectURL(PR.url);
      PR.url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||type||'audio/mp4'}));
      document.getElementById('recx').hidden=false;
      xpAdd(3);
    };
    mr.start();
    recBtn.classList.add('on');recBtn.firstElementChild.textContent='■ 停止';
    setTimeout(()=>{if(mr.state==='recording')mr.stop()},6000);
  };
  const myp=document.getElementById('myp');if(myp)myp.onclick=()=>{prUnlock();playMine()};
  const cmp=document.getElementById('cmp');
  if(cmp)cmp.onclick=()=>{
    prUnlock();
    const my=++PR.tok;let fired=false;
    const next=()=>{if(fired||my!==PR.tok)return;fired=true;setTimeout(()=>{if(my===PR.tok)playMine()},350)};
    speak(w.en,0,false,next);
    setTimeout(next,3000+speakText(w.en).length*150);
  };

  const chk=document.getElementById('chk');
  if(chk)chk.onclick=()=>{
    if(PR.rec){try{PR.rec.stop()}catch(e){}return}
    let r;try{r=new SpeechRec()}catch(e){m.innerHTML='<div class="msg bad">音声認識を開始できませんでした。</div>';return}
    r.lang='en-US';r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
    PR.rec=r;m.innerHTML='';
    chk.firstElementChild.textContent='🎤 聞いています…（タップで中止）';
    let got=false;
    r.onresult=ev=>{
      got=true;
      const alts=Array.from(ev.results[0]).map(a=>a.transcript);
      const t=normSp(speakText(w.en)),tj=t.replace(/ /g,'');
      const ok=alts.some(a=>{const n=normSp(a);return n===t||n.replace(/ /g,'')===tj});
      if(ok){if(S.prRes[w.id]!=='ok'){xpAdd(15);coinAdd(5,'発音チェック合格');achCheck()}S.prRes[w.id]='ok'}else if(S.prRes[w.id]!=='ok')S.prRes[w.id]='ng';
      m.innerHTML=`<div class="msg ${ok?'':'bad'}">${ok?'合格！':'もう一度'}　聞き取られた言葉: <b>${esc(alts[0]||'')}</b></div>`;
    };
    r.onerror=ev=>{
      got=true;
      const map={'not-allowed':'マイクと音声認識の許可が必要です','service-not-allowed':'音声認識が使えません（設定の音声入力・Siriを確認）','no-speech':'声が聞こえませんでした','network':'音声認識にはネット接続が必要です','audio-capture':'マイクが見つかりません'};
      m.innerHTML=`<div class="msg bad">${map[ev.error]||'音声認識エラー: '+esc(ev.error)}</div>`;
    };
    r.onend=()=>{PR.rec=null;chk.firstElementChild.textContent='🎤 発音チェック';if(!got)m.innerHTML='<div class="msg bad">うまく聞き取れませんでした</div>'};
    try{r.start()}catch(e){PR.rec=null;chk.firstElementChild.textContent='🎤 発音チェック'}
  };
  document.getElementById('nx').onclick=()=>{S.i++;pr()};
  document.getElementById('prv').onclick=()=>{if(S.i>0){S.i--;pr()}};
}
function donePr(){
  prStop();
  const res=S.prRes||{};
  const tried=Object.keys(res),okN=tried.filter(i=>res[i]==='ok').length;
  const ng=tried.filter(i=>res[i]==='ng').map(i=>byId[i]).filter(Boolean);
  app.innerHTML=`<h1>おつかれさまでした</h1>${tried.length?`<div class="score">${okN} / ${tried.length}</div><p style="text-align:center;color:var(--sub);margin-top:-8px">発音チェック 合格 / 挑戦</p>`:'<p style="text-align:center">発音チェックは使っていません。</p>'}
  ${ng.length?`<h2>もう少し練習（${ng.length}語）</h2><div class="list">${ng.map(x=>`<div><div style="flex:1"><b>${esc(x.en)}</b>${spk(x.en)} <span>${esc(x.ja)}</span></div></div>`).join('')}</div><div class="row"><button class="main" id="rt">この単語をもう一度練習</button></div>`:''}
  <div class="row"><button id="hm">ホームへ</button></div>`;
  document.getElementById('hm').onclick=home;
  const rt=document.getElementById('rt');if(rt)rt.onclick=()=>start('pr',ng,S.dir,true,false);
}
