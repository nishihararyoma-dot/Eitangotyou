const APP_VER='2026-12-13 ペット・武器版';
// 必要なファイルが読み込めているか確認(足りないファイル名を表示する)
function missingFilesHtml(){
  const need=[['tts.js','speak'],['progress.js','statsView'],['modes_extra.js','fb'],['levels.js','xpAdd'],['games.js','hg'],['exam.js','examSetup'],['shop.js','shopView'],['pets.js','petHub']];
  const miss=need.filter(([f,fn])=>typeof window[fn]!=='function').map(x=>x[0]);
  return miss.length?`<div class="box"><p style="margin:0;color:var(--bad)">読み込めていないファイルがあります: <b>${miss.join('、')}</b><br>GitHub に アップロードされているか、ファイル名が正しいか 確認してください。</p></div>`:'';
}
let S={},last={rng:'',pos:'all',dir:'ej',from:1,to:100};
const getNote=w=>NOTES&&(NOTES[w.id]||NOTES[String(w.id).padStart(3,'0')]||NOTES[String(Number(w.id))]);
const nt=w=>{const t=getNote(w);return t?`<div class="note">${esc(t)}</div>`:''};
const ansNt=w=>{const t=getNote(w);return t?`<div class="ans-note"><div class="note">${esc(t)}</div></div>`:''};
const initHint=w=>{
  const same=W.filter(x=>x.id!==w.id&&x.ja.trim()===w.ja.trim());
  if(!same.length)return'';
  let len=1;
  while(len<w.en.length&&same.some(x=>x.en.slice(0,len).toLowerCase()===w.en.slice(0,len).toLowerCase()))len++;
  return`<span class="hint">（頭文字: ${esc(w.en.slice(0,len))}〜）</span>`;
};
const makeMask=(en,rev)=>{
  let shown=0;
  return[...en].map(ch=>{
    if(!/[a-zA-Z]/.test(ch))return ch===' '?' / ':ch;
    shown++;
    return shown<=rev?ch:'_';
  }).join(' ');
};
const TEST_MODES={fc:'フラッシュカード',qz:'4択クイズ',ty:'日→英 入力',mt:'マッチング',lc:'リスニング 4択',lt:'リスニング 書き取り',fb:'穴埋めスペル',hg:'ハングマン',bt:'モンスターバトル',pr:'発音練習'};
const MODES={...TEST_MODES,ls:'単語一覧・流し見'};

function home(){
  stopTA();prStop();document.onkeydown=null;
  if(EX&&EX.running)exPause();
  exStop();
  if(!W.length)return lockScreen();
  const maxId=W.reduce((m,w)=>Math.max(m,w.id),0);
  const cnt=(lo,hi)=>W.filter(w=>w.id>=lo&&w.id<=hi).length;
  const opt=(lo,hi,t)=>{const c=cnt(lo,hi);return`<option value="${lo}-${hi}"${c?'':' disabled'}>${t}${c?'':'(未登録)'}</option>`};
  const n=Object.keys(store).filter(i=>byId[i]).length;
  const dueList=W.filter(w=>isDue(w.id));
  const useUnits=BOOK_ID==='1';
  let unitHtml='';
  if(useUnits){
    let r50='',un='';
    const units=Math.max(1,Math.ceil(maxId/100));
    for(let k=0;k<units*2;k++){const lo=k*50+1,hi=lo+49;r50+=opt(lo,hi,`${lo}〜${hi}`)}
    for(let u=0;u<units;u++){const lo=u*100+1,hi=lo+99;un+=opt(lo,hi,`UNIT ${u+1} 全部(${lo}〜${hi})`)}
    unitHtml=`<optgroup label="UNIT(100問)">${un}</optgroup><optgroup label="50問ずつ">${r50}</optgroup>`;
  }
  const posCnt=p=>W.filter(w=>w.pos.includes(p)).length;
  app.innerHTML=`<div class="head"><span>全${W.length}語</span><button id="lk">単語帳切替・ロック</button></div>
  <h1>${esc(BOOK_TITLE)}</h1>
  ${lvHtml()}${exResumeHtml()}
  ${dueList.length?`<div class="due-box"><span>今日の復習: <b>${dueList.length}語</b></span><button class="main" id="dueGo">復習スタート</button></div>`:'<div class="due-box none">今日の復習はありません</div>'}
  <label for="rng">出題範囲(テストはランダム・一覧は番号順)</label><select id="rng">
  <option value="all">${W.length}問 全部</option>
  <option value="custom">番号を指定（開始〜終了）</option>
  <option value="wrong">間違えた問題のみ(${n}語)</option>
  <option value="due">今日の復習(${dueList.length}語)</option>
  ${unitHtml}</select>
  <div class="range-box" id="cbox" hidden>
    <input type="number" id="rfrom" min="1" max="${maxId}" value="${last.from}" aria-label="開始番号">
    <span>〜</span>
    <input type="number" id="rto" min="1" max="${maxId}" value="${last.to}" aria-label="終了番号">
  </div>
  <label for="pos">品詞で絞り込み（自動判定）</label>
  <select id="pos">
    <option value="all">すべての品詞</option>
    <option value="noun">名詞のみ (${posCnt('noun')}語)</option>
    <option value="verb">動詞のみ (${posCnt('verb')}語)</option>
    <option value="adj">形容詞のみ (${posCnt('adj')}語)</option>
    <option value="adv">副詞のみ (${posCnt('adv')}語)</option>
    <option value="idiom">熟語のみ (${posCnt('idiom')}語)</option>
  </select>
  <label for="dir">出題の向き(フラッシュカード・クイズ)</label>
  <select id="dir"><option value="ej">英語 → 日本語</option><option value="je">日本語 → 英語</option></select>
  <label for="tl">タイムアタック（制限時間。発音練習・一覧以外のモード共通）</label>
  <select id="tl"><option value="0">なし</option><option value="30">30秒</option><option value="60">1分</option><option value="120">2分</option><option value="300">5分</option></select>
  <div class="grid">${Object.entries(TEST_MODES).map(([k,v])=>`<button class="main" data-m="${k}">${v}</button>`).join('')}</div>
  <button class="sub-main" data-m="ls">単語一覧・流し見</button>
  <button class="sub-main" id="petbtn">ペット（ガチャ・育成・バトル）</button>
  <button class="sub-main" id="lvbtn">レベル報酬（アバター・称号・演出・効果音）</button>
  <button class="sub-main" id="shopbtn">ショップ（背景・特殊な声）</button>
  <button class="sub-main" id="exbtn">模擬テスト（マークシート）</button>
  <button class="sub-main" id="stbtn">学習記録</button>
  <h2>間違えた問題</h2><button id="rv">一覧を見る(${n}語)</button>${ttsSettingsHtml()}
  ${missingFilesHtml()}<p class="lvsub" style="text-align:center;margin-top:24px">バージョン ${APP_VER}</p>`;
  document.getElementById('lk').onclick=()=>{
    W=[];byId={};NOTES={};
    lockScreen();
  };
  const r=document.getElementById('rng'),pSel=document.getElementById('pos'),d=document.getElementById('dir'),cb=document.getElementById('cbox'),rf=document.getElementById('rfrom'),rt=document.getElementById('rto');
  if(last.rng&&[...r.options].some(o=>o.value===last.rng))r.value=last.rng;
  pSel.value=last.pos||'all';
  d.value=last.dir;
  document.getElementById('tl').value=String(last.tl||0);
  const syncBox=()=>{cb.hidden=r.value!=='custom'};
  r.onchange=syncBox;syncBox();
  app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
    let from=Math.max(1,parseInt(rf.value,10)||1),to=Math.min(maxId,parseInt(rt.value,10)||100);
    if(from>to)[from,to]=[to,from];
    last={rng:r.value,pos:pSel.value,dir:d.value,from,to,tl:parseInt(document.getElementById('tl').value,10)||0};
    let pool;
    if(r.value==='all')pool=W;
    else if(r.value==='wrong')pool=Object.keys(store).map(Number).filter(i=>byId[i]).map(i=>byId[i]);
    else if(r.value==='due')pool=dueList;
    else if(r.value==='custom')pool=W.filter(w=>w.id>=from&&w.id<=to);
    else{const[a,z]=r.value.split('-').map(Number);pool=W.filter(w=>w.id>=a&&w.id<=z)}
    if(pSel.value!=='all')pool=pool.filter(w=>w.pos.includes(pSel.value));
    if(!pool.length){alert(r.value==='wrong'?'該当する間違えた問題がありません':r.value==='due'?'復習の期限が来ている単語はありません':'この範囲・品詞に問題がありません');return}
    const isList=b.dataset.m==='ls';
    start(b.dataset.m,pool,d.value,!isList,r.value==='wrong',pSel.value)});
  document.getElementById('rv').onclick=review;
  document.getElementById('stbtn').onclick=statsView;
  document.getElementById('shopbtn').onclick=()=>shopView();
  document.getElementById('lvbtn').onclick=()=>lvView();
  document.getElementById('petbtn').onclick=()=>{
    let from=Math.max(1,parseInt(rf.value,10)||1),to=Math.min(maxId,parseInt(rt.value,10)||100);
    if(from>to)[from,to]=[to,from];
    let pool;
    if(r.value==='all')pool=W;
    else if(r.value==='wrong')pool=Object.keys(store).map(Number).filter(i=>byId[i]).map(i=>byId[i]);
    else if(r.value==='due')pool=dueList;
    else if(r.value==='custom')pool=W.filter(w=>w.id>=from&&w.id<=to);
    else{const[a,z]=r.value.split('-').map(Number);pool=W.filter(w=>w.id>=a&&w.id<=z)}
    if(pSel.value!=='all')pool=pool.filter(w=>w.pos.includes(pSel.value));
    petHub(undefined,pool.length?pool:W);
  };
  const er=document.getElementById('exResume');if(er)er.onclick=()=>{if(exLoad())examRun()};
  document.getElementById('exbtn').onclick=()=>{
    let from=Math.max(1,parseInt(rf.value,10)||1),to=Math.min(maxId,parseInt(rt.value,10)||100);
    if(from>to)[from,to]=[to,from];
    last={rng:r.value,pos:pSel.value,dir:d.value,from,to,tl:parseInt(document.getElementById('tl').value,10)||0};
    let pool;
    if(r.value==='all')pool=W;
    else if(r.value==='wrong')pool=Object.keys(store).map(Number).filter(i=>byId[i]).map(i=>byId[i]);
    else if(r.value==='due')pool=dueList;
    else if(r.value==='custom')pool=W.filter(w=>w.id>=from&&w.id<=to);
    else{const[a,z]=r.value.split('-').map(Number);pool=W.filter(w=>w.id>=a&&w.id<=z)}
    if(pSel.value!=='all')pool=pool.filter(w=>w.pos.includes(pSel.value));
    if(!pool.length){alert('この範囲・品詞に問題がありません');return}
    examSetup(pool);
  };
  const dg=document.getElementById('dueGo');if(dg)dg.onclick=()=>{last.tl=parseInt(document.getElementById('tl').value,10)||0;start('qz',dueList,d.value,true,false)};
  initTtsSettings();
}

function start(mode,pool,dir,shuf,fromWrong,initPos='all'){
  if((mode==='qz'||mode==='lc'||mode==='bt')&&W.length<4){alert('4択には4語以上のデータが必要です');return}
  if((mode==='lc'||mode==='lt')&&!TTS.ok){alert('この端末・ブラウザは音声読み上げに対応していません');return}
  const ordered=shuf?shuffle(pool).sort((a,b)=>(game.seen[a.id]||0)-(game.seen[b.id]||0)):[...pool].sort((a,b)=>a.id-b.id);
  S={mode,list:ordered,i:0,ok:0,wrong:[],dir,fromWrong,shuf,initPos,pool:[...pool]};
  stopTA();COMBO=0;
  const limit=TIMED.has(mode)?(last.tl||0):0;
  if(limit){S.limit=limit;S.tStart=Date.now();S.tEnd=S.tStart+limit*1000;taTimer=setInterval(taTick,200)}
  run();
}
const run=()=>({fc,qz,ty,mt,ls,lc,lt,fb,hg,bt,pr})[S.mode]();
function head(){
  if(S.limit){const left=Math.max(0,S.tEnd-Date.now());return`<div class="head"><span>${MODES[S.mode]}　残り<b id="tm">${Math.ceil(left/1000)}</b>秒　正解<b>${S.ok}</b></span><button onclick="home()">終了</button></div><div class="bar"><i id="tab" style="width:${left/(S.limit*10)}%"></i></div>`}
  return`<div class="head"><span>${MODES[S.mode]} ${Math.min(S.i+1,S.list.length)} / ${S.list.length}</span><button onclick="home()">終了</button></div><div class="bar"><i style="width:${S.i/S.list.length*100}%"></i></div>`;
}
function mark(w,ok){
  game.seen[w.id]=Date.now();
  srsMark(w.id,ok);statAdd(ok);onAnswer(ok);
  if(ok){S.ok++;if(S.fromWrong){delete store[w.id];save()}}
  else{if(!S.wrong.includes(w.id))S.wrong.push(w.id);store[w.id]=(store[w.id]||0)+1;save()}
}

function ls(){
  const maxId=W.reduce((m,w)=>Math.max(m,w.id),0);
  const base=S.fromWrong?S.list:[...W].sort((a,b)=>a.id-b.id);
  const initSub=!S.fromWrong&&S.list.length>0&&S.list.length<W.length&&S.initPos==='all';
  let fromVal=initSub?String(S.list[0].id):'';
  let toVal=initSub?String(S.list[S.list.length-1].id):'';
  let mask='none',q='',posFilter=S.initPos||'all';
  app.innerHTML=`<div class="head"><span id="lscnt">単語一覧・流し見（${S.list.length}語）</span><button onclick="home()">戻る</button></div>
  <div class="ls-range">
    <input type="number" id="lsfrom" min="1" max="${maxId}" value="${fromVal}" placeholder="開始(1)" aria-label="開始番号">
    <span>〜</span>
    <input type="number" id="lsto" min="1" max="${maxId}" value="${toVal}" placeholder="終了(${maxId})" aria-label="終了番号">
    <button id="lsall">全範囲</button>
  </div>
  <div class="pos-chips" id="lspos">
    <button class="${posFilter==='all'?'on':''}" data-p="all">すべて</button>
    <button class="${posFilter==='noun'?'on':''}" data-p="noun">名詞</button>
    <button class="${posFilter==='verb'?'on':''}" data-p="verb">動詞</button>
    <button class="${posFilter==='adj'?'on':''}" data-p="adj">形容詞</button>
    <button class="${posFilter==='adv'?'on':''}" data-p="adv">副詞</button>
    <button class="${posFilter==='idiom'?'on':''}" data-p="idiom">熟語</button>
  </div>
  <div class="tabs">
    <button class="on" data-mk="none">すべて表示</button>
    <button data-mk="ja">意味を隠す</button>
    <button data-mk="en">英語を隠す</button>
  </div>
  <input type="search" class="ls-search" id="lsq" placeholder="番号（例: 120）や単語で絞り込み">
  <div id="lsbox"></div>`;
  const box=document.getElementById('lsbox'),inp=document.getElementById('lsq'),cntEl=document.getElementById('lscnt');
  const fInp=document.getElementById('lsfrom'),tInp=document.getElementById('lsto');
  const render=()=>{
    const f=parseInt(fromVal,10),t=parseInt(toVal,10);
    const s=q.trim().toLowerCase();
    const items=base.filter(w=>{
      if(!isNaN(f)&&w.id<f)return false;
      if(!isNaN(t)&&w.id>t)return false;
      if(posFilter!=='all'&&!w.pos.includes(posFilter))return false;
      if(!s)return true;
      if(/^\d+$/.test(s))return String(w.id)===s||String(w.id).padStart(3,'0').includes(s);
      return w.en.toLowerCase().includes(s)||w.ja.includes(s)||(getNote(w)||'').includes(s);
    });
    cntEl.textContent=`単語一覧・流し見（${items.length}語）`;
    if(!items.length){box.innerHTML='<p style="color:var(--sub);text-align:center">該当する単語がありません。</p>';return}
    box.innerHTML=`<div class="list">${items.map(w=>{
      const num=String(w.id).padStart(3,'0');
      const isBad=!!store[w.id];
      const posBadges=w.pos.map(p=>`<span class="pos-tag">${POS_NAMES[p]||p}</span>`).join('');
      return`<div>
        <div style="flex:1;min-width:0">
          <div><span class="num">${num}</span><b class="mask-wrap${mask==='en'?' masked':''}" data-tg>${esc(w.en)}</b>${spk(w.en)}${posBadges}</div>
          <div class="mask-wrap${mask==='ja'?' masked':''}" data-tg style="margin-top:4px">
            <span>${esc(w.ja)}</span>${nt(w)}
          </div>
        </div>
        <button class="x${isBad?' on':''}" data-w="${w.id}">${isBad?'苦手中':'+苦手'}</button>
      </div>`;
    }).join('')}</div>`;
    box.querySelectorAll('[data-tg]').forEach(el=>el.onclick=()=>{
      if(mask!=='none')el.classList.toggle('masked');
    });
    box.querySelectorAll('[data-w]').forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.w;
      if(store[id]){delete store[id];btn.classList.remove('on');btn.textContent='+苦手'}
      else{store[id]=1;btn.classList.add('on');btn.textContent='苦手中'}
      save();
    });
  };
  fInp.oninput=()=>{fromVal=fInp.value;render()};
  tInp.oninput=()=>{toVal=tInp.value;render()};
  document.getElementById('lsall').onclick=()=>{fromVal='';toVal='';fInp.value='';tInp.value='';render()};
  document.querySelectorAll('#lspos button').forEach(b=>b.onclick=()=>{
    posFilter=b.dataset.p;
    document.querySelectorAll('#lspos button').forEach(x=>x.classList.toggle('on',x===b));
    render();
  });
  app.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{
    mask=b.dataset.mk;
    app.querySelectorAll('[data-mk]').forEach(x=>x.classList.toggle('on',x===b));
    render();
  });
  inp.oninput=()=>{q=inp.value;render()};
  render();
}

function fc(){
  const w=S.list[S.i];if(!w)return done();
  const ej=S.dir==='ej',f=ej?w.en:w.ja,b=ej?w.ja:w.en;
  const frontHtml=`${esc(f)}${ej?spk(w.en):initHint(w)}`;
  let rev=0;
  app.innerHTML=head()+`<div class="card" id="c" tabindex="0"><div>${frontHtml}</div><div class="hint-box" id="hb" style="margin-top:12px;margin-bottom:0"></div><small>タップで答えを表示</small></div>${ej?'':'<div class="row" id="hr"><button class="hbtn" id="hbtn">ヒント（頭文字）</button></div>'}<div class="row" id="r" hidden><button id="no">まだ</button><button class="main" id="yes">覚えた</button></div>`;
  const c=document.getElementById('c'),hb=document.getElementById('hb'),hbtn=document.getElementById('hbtn');
  if(ej)autoSpeak(w.en);
  if(hbtn){
    hbtn.onclick=e=>{
      e.stopPropagation();
      rev++;
      hb.textContent=makeMask(w.en,rev);
      if(rev>=w.en.replace(/[^a-zA-Z]/g,'').length)hbtn.disabled=true;
      else hbtn.textContent=`さらにヒント（${rev+1}文字目）`;
    };
  }
  const flip=()=>{
    c.innerHTML=`<div>${frontHtml}</div><div class="back">${esc(b)}${ej?'':spk(w.en)}</div>${nt(w)}`;
    if(!ej)autoSpeak(w.en);
    document.getElementById('r').hidden=false;
    const hr=document.getElementById('hr');if(hr)hr.hidden=true;
    c.onclick=null;
  };
  c.onclick=flip;
  document.getElementById('yes').onclick=()=>{mark(w,true);S.i++;fc()};
  document.getElementById('no').onclick=()=>{mark(w,false);S.i++;fc()};
}

function qz(){
  const w=S.list[S.i];if(!w)return done();
  const ej=S.dir==='ej',q=ej?w.en:w.ja,k=ej?'ja':'en';
  const opts=shuffle([w,...shuffle(W.filter(x=>x.id!==w.id&&x[k]!==w[k])).slice(0,3)]);
  let rev=0;
  app.innerHTML=head()+`<div class="q">${esc(q)}${ej?spk(w.en):initHint(w)}</div>${ej?'':'<div class="hint-box" id="hb"></div>'}<div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[k])}</button>`).join('')}${ej?'':'<button class="hbtn" id="hbtn">ヒント（頭文字）</button>'}<button class="unk" id="unk">わからない</button></div><div id="n"></div>`;
  let ans=false;
  if(ej)autoSpeak(w.en);
  const hbtn=document.getElementById('hbtn'),hb=document.getElementById('hb');
  if(hbtn){
    hbtn.onclick=()=>{
      rev++;
      hb.textContent=makeMask(w.en,rev);
      if(rev>=w.en.replace(/[^a-zA-Z]/g,'').length)hbtn.disabled=true;
      else hbtn.textContent=`さらにヒント（${rev+1}文字目）`;
    };
  }
  const finish=(ok,chosenBtn)=>{
    if(ans)return;ans=true;mark(w,ok);
    if(hbtn)hbtn.disabled=true;
    app.querySelectorAll('.opts button[data-i]').forEach(x=>{if(+x.dataset.i===w.id)x.classList.add('ok')});
    if(!ok&&chosenBtn)chosenBtn.classList.add('ng');
    if(!ej)autoSpeak(w.en);
    document.getElementById('n').innerHTML=`${ansNt(w)}<div class="row">${ej?'':spkL(w.en,'発音')+spkL(w.en,'カタカナ',0,true)}<button class="main" id="nx">次へ</button></div>`;
    document.getElementById('nx').onclick=()=>{S.i++;qz()};
  };
  app.querySelectorAll('.opts button[data-i]').forEach(b=>b.onclick=()=>finish(+b.dataset.i===w.id,b));
  document.getElementById('unk').onclick=()=>finish(false,document.getElementById('unk'));
}

function ty(listen){
  const w=S.list[S.i];if(!w)return done();
  let rev=0;
  app.innerHTML=head()+`${listen?`<div class="listen-box">${spkL(w.en,'もう一度聞く')}${spkL(w.en,'ゆっくり聞く','slow')}</div>`:`<div class="q">${esc(w.ja)}${initHint(w)}</div>`}<div class="hint-box" id="hb"></div><input type="text" id="a" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="${listen?'聞こえた英単語を入力':'英単語を入力'}"><div class="row"><button class="hbtn" id="hbtn">ヒント</button><button class="unk" id="unk">わからない</button><button class="main" id="go">答え合わせ</button></div><div id="m"></div>`;
  const a=document.getElementById('a'),unk=document.getElementById('unk'),goBtn=document.getElementById('go'),hbtn=document.getElementById('hbtn'),hb=document.getElementById('hb');
  a.focus();
  if(listen)speak(w.en);
  hbtn.onclick=()=>{
    rev++;
    hb.textContent=makeMask(w.en,rev);
    if(rev>=w.en.replace(/[^a-zA-Z]/g,'').length)hbtn.disabled=true;
    else hbtn.textContent=`ヒント(${rev+1})`;
    a.focus();
  };
  let done_=false;
  const judge=giveUp=>{
    if(done_){S.i++;return ty(listen)}
    done_=true;
    const prevCnt=store[w.id]||0;
    const prevSrs=srs[w.id]?{...srs[w.id]}:null;
    const ok=!giveUp&&norm(a.value)===norm(w.en);
    mark(w,ok);
    a.disabled=true;a.classList.add(ok?'ok':'ng');
    unk.hidden=true;hbtn.hidden=true;
    const mEl=document.getElementById('m');
    mEl.innerHTML=`<div class="msg ${ok?'':'bad'}" id="jmsg">${ok?'正解':'不正解'}:<b>${esc(w.en)}</b>${spk(w.en)}${listen?`<br><span>${esc(w.ja)}</span>`:''}</div>${(!ok&&!giveUp)?'<div class="row" id="ovrow"><button class="hbtn" id="ovbtn">正解にする</button></div>':''}${ansNt(w)}`;
    if(!listen)autoSpeak(w.en);
    const ov=document.getElementById('ovbtn');
    if(ov){
      ov.onclick=()=>{
        S.ok++;
        if(prevSrs)srs[w.id]=prevSrs;else delete srs[w.id];
        saveSrs();srsMark(w.id,true);statFix();
        S.wrong=S.wrong.filter(id=>id!==w.id);
        if(S.fromWrong||prevCnt<=0)delete store[w.id];
        else store[w.id]=prevCnt;
        save();
        a.classList.remove('ng');a.classList.add('ok');
        const jm=document.getElementById('jmsg');
        jm.className='msg';
        jm.innerHTML=`正解に変更:<b>${esc(w.en)}</b>${spk(w.en)}`;
        document.getElementById('ovrow').remove();
      };
    }
    goBtn.textContent='次へ';
  };
  goBtn.onclick=()=>judge(false);
  unk.onclick=()=>judge(true);
  document.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();judge(false)}};
}

function lc(){
  const w=S.list[S.i];if(!w)return done();
  const opts=shuffle([w,...shuffle(W.filter(x=>x.id!==w.id&&x.ja!==w.ja)).slice(0,3)]);
  app.innerHTML=head()+`<div class="listen-box">${spkL(w.en,'もう一度聞く')}${spkL(w.en,'ゆっくり聞く','slow')}</div><div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o.ja)}</button>`).join('')}<button class="unk" id="unk">わからない</button></div><div id="n"></div>`;
  speak(w.en);
  let ans=false;
  const finish=(ok,chosenBtn)=>{
    if(ans)return;ans=true;mark(w,ok);
    app.querySelectorAll('.opts button[data-i]').forEach(x=>{if(+x.dataset.i===w.id)x.classList.add('ok')});
    if(!ok&&chosenBtn)chosenBtn.classList.add('ng');
    document.getElementById('n').innerHTML=`<div class="msg ${ok?'':'bad'}">${ok?'正解':'不正解'}:<b>${esc(w.en)}</b>${spk(w.en)}</div>${ansNt(w)}<div class="row"><button class="main" id="nx">次へ</button></div>`;
    document.getElementById('nx').onclick=()=>{S.i++;lc()};
  };
  app.querySelectorAll('.opts button[data-i]').forEach(b=>b.onclick=()=>finish(+b.dataset.i===w.id,b));
  document.getElementById('unk').onclick=()=>finish(false,document.getElementById('unk'));
}
function lt(){return ty(true)}

function mt(){
  if(S.i>=S.list.length)return done();
  const g=S.list.slice(S.i,S.i+6),missed=new Set();let se=null,sj=null,left=g.length;
  app.innerHTML=head()+`<div class="cols"><div id="e">${shuffle(g).map(w=>`<button data-i="${w.id}">${esc(w.en)}</button>`).join('')}</div><div id="j">${shuffle(g).map(w=>`<button data-i="${w.id}">${esc(w.ja)}</button>`).join('')}</div></div>`;
  const pick=(side,b)=>{
    app.querySelectorAll(`#${side} button`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
    if(side==='e'){se=b;autoSpeak(byId[b.dataset.i].en)}else sj=b;
    if(!se||!sj)return;
    const a=se,c=sj;se=sj=null;
    if(a.dataset.i===c.dataset.i){
      const w=byId[a.dataset.i];if(!missed.has(w.id))mark(w,true);
      a.disabled=c.disabled=true;a.classList.remove('sel');c.classList.remove('sel');
      if(--left===0)setTimeout(()=>{S.i+=6;mt()},500);
    }else{
      [a,c].forEach(x=>{const w=byId[x.dataset.i];missed.add(w.id);mark(w,false);x.classList.remove('sel');x.classList.add('flash');setTimeout(()=>x.classList.remove('flash'),500)});
    }
  };
  app.querySelectorAll('#e button').forEach(b=>b.onclick=()=>pick('e',b));
  app.querySelectorAll('#j button').forEach(b=>b.onclick=()=>pick('j',b));
}

function done(){
  document.onkeydown=null;
  if(S.mode==='pr')return donePr();
  stopTA();if(S.limit)return doneTimed(false);
  coinAdd(5+(S.list.length&&!S.wrong.length?10:0),'クリア');celebrate();
  const w=S.wrong.map(i=>byId[i]);
  app.innerHTML=`<h1>おつかれさまでした</h1><div class="score">${S.ok} / ${S.list.length}</div>
  ${w.length?`<h2>間違えた問題(${w.length}語・保存済み)</h2><div class="list">${w.map(x=>`<div><div style="flex:1"><b>${esc(x.en)}</b>${spk(x.en)} <span>${esc(x.ja)}</span>${nt(x)}</div></div>`).join('')}</div><div class="row"><button class="main" id="rt">間違えた問題だけもう一度</button></div>`:'<p style="text-align:center">全問正解です。</p>'}
  <div class="row"><button id="hm">ホームへ</button></div>`;
  document.getElementById('hm').onclick=home;
  const rt=document.getElementById('rt');if(rt)rt.onclick=()=>start(S.mode,w,S.dir,true,false);
}

function review(){
  const ids=Object.keys(store).map(Number).filter(i=>byId[i]).sort((a,b)=>a-b);
  app.innerHTML=`<div class="head"><span>間違えた問題 ${ids.length}語</span><button onclick="home()">戻る</button></div><h2>一覧</h2>
  ${ids.length?`<div class="list">${ids.map(i=>`<div><div><b>${esc(byId[i].en)}</b>${spk(byId[i].en)}<br><span>${esc(byId[i].ja)} 間違い${store[i]}回</span>${nt(byId[i])}</div><button class="x" data-d="${i}">覚えた</button></div>`).join('')}</div><div class="row"><button id="cl">すべて消す</button></div>`:'<p>まだありません。</p>'}`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{delete store[b.dataset.d];save();review()});
  const cl=document.getElementById('cl');if(cl)cl.onclick=()=>{if(confirm('保存した間違いをすべて消しますか?')){store={};save();review()}};
}

// 時間切れのあとに残っている処理が画面を書き換えないようにする
{const g=f=>function(){if(S.over)return;return f.apply(this,arguments)};fc=g(fc);qz=g(qz);ty=g(ty);mt=g(mt);lc=g(lc);lt=g(lt);fb=g(fb);hg=g(hg);bt=g(bt)}
boot();
