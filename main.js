const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).replace(/\u3000/g,' ').trim().replace(/\s+/g,' ').toLowerCase();

const POS_NAMES={noun:'名詞',verb:'動詞',adj:'形容詞',adv:'副詞',idiom:'熟語'};
function detectPOS(en,ja,note){
  const tags=new Set();
  const cleanEn=String(en||'').trim().replace(/\s+/g,' ');
  const lowEn=cleanEn.toLowerCase();
  const cleanJa=String(ja||'').trim();
  const cleanNote=String(note||'').trim();

  // 0. 熟語判定（スペースを含む場合）
  const isPhrase=cleanEn.includes(' ');
  if(isPhrase){
    tags.add('idiom');
    if(/^to\s+[a-z-]+$/.test(lowEn))tags.add('verb');
  }

  // 1. notes.js の「名・動・形・副」ラベルを直接読み取る（最優先・誤判定ゼロ）
  if(cleanNote){
    const noteMap={'名':'noun','動':'verb','形':'adj','副':'adv'};
    const matches=cleanNote.match(/(?:^|\s)(名|動|形|副)(?=\s)/g);
    if(matches){
      for(const m of matches){
        const k=m.trim();
        if(noteMap[k])tags.add(noteMap[k]);
      }
      if(tags.size&&!(tags.size===1&&tags.has('idiom')))return[...tags];
    }
  }

  // 2. ノートに品詞表記がない単語帳（words.txt等）用の自動判定ロジック
  if(!isPhrase&&/^[a-z-]+$/.test(lowEn)){
    const lyEx=new Set(['family','early','friendly','lovely','lonely','lively','likely','ugly','silly','holy','belly','jelly','supply','reply','apply','imply','rely','fly','sky','cry','dry','try','shy','why']);
    const advWords=new Set(['nevertheless','nonetheless','otherwise','meanwhile','instead','however','seldom','often','always','never','ever','already','almost','quite','rather','together','anyway','perhaps','maybe']);
    const nounEx=new Set(['other','another','mother','father','brother','sister','together','never','ever','over','under','after','enter','offer','order','cover','suffer','differ','deliver','discover','recover','consider','remember','wonder','wander','answer','gather','bother','either','neither','whether','matter','water','better','letter','winter','summer','dinner','corner','finger','silver','danger','stranger','anger','hunger','member','number','october','november','december','september','minor','major','former','latter','inferior','superior','senior','junior']);
    const adjEx=new Set(['animal','hospital','capital','metal','medal','festival','material','individual','official','original','criminal','chemical','signal','journal','canal','final','moral','rival','trial','scandal','pedal','petal','cable','table','stable','bible','noble','trouble','couple','double','article','vehicle','circle','uncle','cycle','muscle','miracle','obstacle','particle','principle','focus','status','virus','campus','circus','genius','bonus','minus','plus','bus','content','present','patient','incident','accident','student','parent','agent','client','moment','element','instrument','environment','government','department','equipment','experiment','appointment','apartment','argument','statement','movement','development','treatment','management','agreement','improvement','achievement','entertainment','advertisement']);

    if((lowEn.endsWith('ly')&&lowEn.length>4&&!lyEx.has(lowEn))||advWords.has(lowEn)){
      tags.add('adv');
    }else if(/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist|logy|graphy|tude|hood|dom)$/.test(lowEn)){
      tags.add('noun');
    }else if(/(er|or)$/.test(lowEn)&&lowEn.length>4&&!nounEx.has(lowEn)){
      tags.add('noun');
    }else if(/(able|ible|ful|less|ous|ive|ic|al|ent|ant|ary|ory)$/.test(lowEn)&&lowEn.length>4&&!adjEx.has(lowEn)){
      tags.add('adj');
    }
  }

  const parts=cleanJa.replace(/（.*?）|\(.*?\)|\[.*?\]|【.*?】/g,'').split(/[、,，;；/／・\n]+/).map(s=>s.trim()).filter(Boolean);
  const nounIEx=/(思い|違い|払い|扱い|戦い|出会い|笑い|願い|世界|社会|機械|機会|意味|興味|趣味|地位|単位|学位|周囲|範囲|匂い|臭い|勢い|迷い|装い|救い|祝い|呪い|誓い|疑い|住まい|振る舞い|振舞い|言い訳|間違い|勘違い|付き合い|話し合い|助け合い|知り合い|見合い|試合|場合|具合|割合|気配|時代|世代|現代|古代|近代|将来|未来|本来|由来|従来|以外|以内|以上|以下|以前|以後|以降|意外|携帯|世帯|舞台|灯台|寝台|屋台|包帯|地帯|熱帯|温帯|寒帯|帯|依頼|信頼|期待|招待|接待|状態|事態|形態|生態|態度|携帯|拡大|縮小|最大|最小|巨大|重大|偉大|寛大|広大|莫大|膨大|大会|学会|議会|国会|協会|教会|会社|退社|入社|本社|支社|神社|記者|医者|学者|読者|筆者|作者|患者|弱者|強者|死者|生者|若者|老人|大人|子供|子ども|こども|もの|こと)$/;

  for(const m of parts){
    let hit=false;
    const lastCh=m.slice(-1);
    const isKata=/[\u30A1-\u30FC]/.test(lastCh);

    if(!isKata&&/(ている|ていない|した|えた|れた|げた|せた|て|べき)$/.test(m)&&!/^(する|なる|ある|いる)$/.test(m)){
      tags.add('adj');hit=true;
    }else if(!isKata&&/(に関する|にある|である|となっている|につながる)$/.test(m)){
      tags.add('adj');hit=true;
    }else if(!isKata&&/[うくぐすつぬぶむる]$/.test(m)&&!/^(ある|いる|こと|もの)$/.test(m)){
      tags.add('verb');hit=true;
    }else if(!isKata&&/(い|な|的)$/.test(m)&&!/ない$/.test(m)&&!nounIEx.test(m)&&m.length>1){
      tags.add('adj');hit=true;
    }else if(!isKata&&/の$/.test(m)&&m.length>2&&!/^(もの|こと)$/.test(m)){
      tags.add('adj');hit=true;
    }else if(!isKata&&/(に|く|して|として|ながら)$/.test(m)&&!/(いく|くる|する|にくい|やすい|国に|時に|日に|人に|目に|手に)$/.test(m)&&m.length>1){
      tags.add('adv');hit=true;
    }

    if(!hit&&!isPhrase&&!tags.size)tags.add('noun');
    else if(!hit&&!isPhrase&&!/^(～|〜)/.test(m)&&!/^(ある|いる|ない|だ|です)$/.test(m)){
      if(!/(い|な|的|の|に|く|て|た|る|う|す|む|ぶ|ぬ|つ|ぐ)$/.test(m))tags.add('noun');
    }
  }

  if(!tags.size)tags.add('noun');
  return[...tags];
}

const PWS_KEY='vocab_saved_pws_v2';
const LEGACY_PW_KEY='vocab_saved_pw_v1';
let W=[],byId={},NOTES={},BOOK_ID='1',BOOK_TITLE='英単語帳';
let store={};

const wrongKey=id=>id==='1'?'wrong':'wrong_'+id;
function loadWrong(id){
  try{store=JSON.parse(localStorage.getItem(wrongKey(id))||'{}')}catch(e){store={}}
}
const save=()=>{try{localStorage.setItem(wrongKey(BOOK_ID),JSON.stringify(store))}catch(e){}};

function getSavedPws(){
  let map={};
  try{map=JSON.parse(localStorage.getItem(PWS_KEY)||'{}')}catch(e){}
  try{
    const old=localStorage.getItem(LEGACY_PW_KEY);
    if(old&&!map['1']){map['1']={pw:old,title:'単語帳 1'};localStorage.setItem(PWS_KEY,JSON.stringify(map))}
  }catch(e){}
  return map;
}
function savePw(id,pw,title){
  const map=getSavedPws();
  map[id]={pw,title};
  try{localStorage.setItem(PWS_KEY,JSON.stringify(map))}catch(e){}
}
function removePw(id){
  const map=getSavedPws();
  delete map[id];
  try{localStorage.setItem(PWS_KEY,JSON.stringify(map))}catch(e){}
}

function getDatasets(){
  const list=[];
  if(window.ENC_DATA)list.push({id:'1',enc:window.ENC_DATA,defTitle:'単語帳 1'});
  for(let n=2;n<=99;n++){
    const enc=window['ENC_DATA'+n];
    if(enc)list.push({id:String(n),enc,defTitle:'単語帳 '+n});
  }
  return list;
}

(function(){
  let n=3;
  const next=()=>{
    if(window['ENC_DATA'+n]){n++;return next()}
    const s=document.createElement('script');
    s.src='data'+n+'.js';
    s.onload=()=>{n++;next()};
    document.head.appendChild(s);
  };
  next();
})();

async function decryptData(encObj,password){
  const fromB64=b64=>{const bin=atob(b64),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return u8};
  const enc=new TextEncoder(),dec=new TextDecoder();
  const km=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:fromB64(encObj.s),iterations:100000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  const buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(encObj.iv)},key,fromB64(encObj.ct));
  return JSON.parse(dec.decode(buf));
}

async function tryMatchPassword(password){
  for(const ds of getDatasets()){
    try{
      const data=await decryptData(ds.enc,password);
      return{id:ds.id,title:data.t||ds.defTitle,data};
    }catch(e){}
  }
  throw new Error('mismatch');
}

function applyUnlocked(id,title,obj){
  BOOK_ID=id;
  BOOK_TITLE=title||'英単語帳';
  NOTES=(obj.n&&typeof obj.n==='object')?obj.n:{};
  W=(obj.w||[]).map((x,i)=>{
    const wid=Number(x.id)||(i+1);
    const en=String(x.en||''),ja=String(x.ja||'');
    const noteText=NOTES[wid]||NOTES[String(wid).padStart(3,'0')]||NOTES[String(wid)]||'';
    return{id:wid,en,ja,pos:detectPOS(en,ja,noteText)};
  }).filter(x=>x.en&&x.ja);
  byId=Object.fromEntries(W.map(w=>[w.id,w]));
  loadWrong(id);
  loadProgress(id);
}

function lockScreen(errMsg){
  const datasets=getDatasets();
  if(!datasets.length){
    app.innerHTML=`<h1>英単語帳</h1><div class="box"><p style="margin:0">データファイル（data.js）が見つかりません。同じフォルダに置いてください。</p></div>`;
    return;
  }
  const savedMap=getSavedPws();
  const savedItems=datasets.filter(ds=>savedMap[ds.id]);

  app.innerHTML=`<h1>英単語帳</h1>
  <div class="box">
    ${savedItems.length?`<label style="margin-top:0">記憶済みの単語帳を開く</label>
    <div class="saved-list">${savedItems.map(ds=>`<div class="saved-item">
      <button class="main" data-open="${ds.id}">${esc(savedMap[ds.id].title||ds.defTitle)}</button>
      <button class="del" data-del="${ds.id}">解除</button>
    </div>`).join('')}</div>`:''}
    <label for="pw" style="margin-top:0">${savedItems.length?'別のパスワードで開く':'パスワードを入力してください'}</label>
    <div class="pw-row">
      <input type="password" id="pw" placeholder="パスワード" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button type="button" id="tgl">表示</button>
    </div>
    <label class="chk"><input type="checkbox" id="rem" checked>この端末にパスワードを記憶する</label>
    <div class="row"><button class="main" id="unlock">ロック解除</button></div>
    <div id="pmsg" class="msg bad">${errMsg?esc(errMsg):''}</div>
  </div>`;

  app.querySelectorAll('[data-open]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.open;
    const ds=datasets.find(x=>x.id===id);
    const info=savedMap[id];
    if(!ds||!info)return;
    b.disabled=true;
    try{
      const data=await decryptData(ds.enc,info.pw);
      applyUnlocked(id,data.t||info.title||ds.defTitle,data);
      home();
    }catch(e){
      removePw(id);
      lockScreen('パスワードが変更されたため再入力が必要です');
    }
  });
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    removePw(b.dataset.del);
    lockScreen();
  });

  const pw=document.getElementById('pw'),tgl=document.getElementById('tgl'),rem=document.getElementById('rem'),btn=document.getElementById('unlock'),pmsg=document.getElementById('pmsg');
  if(!savedItems.length)pw.focus();
  tgl.onclick=()=>{
    const isPw=pw.type==='password';
    pw.type=isPw?'text':'password';
    tgl.textContent=isPw?'隠す':'表示';
  };
  const tryUnlock=async()=>{
    const val=pw.value.trim();
    if(!val)return;
    btn.disabled=true;pmsg.textContent='確認中...';pmsg.className='msg';
    try{
      const hit=await tryMatchPassword(val);
      applyUnlocked(hit.id,hit.title,hit.data);
      if(rem.checked)savePw(hit.id,val,hit.title);
      else removePw(hit.id);
      home();
    }catch(e){
      pmsg.textContent='パスワードが違います';pmsg.className='msg bad';
      btn.disabled=false;pw.select();
    }
  };
  btn.onclick=tryUnlock;
  pw.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();tryUnlock()}};
}

async function boot(){
  const datasets=getDatasets();
  if(!datasets.length)return lockScreen();
  const savedMap=getSavedPws();
  const savedIds=Object.keys(savedMap);
  if(savedIds.length===1){
    const id=savedIds[0];
    const ds=datasets.find(x=>x.id===id);
    if(ds){
      try{
        const data=await decryptData(ds.enc,savedMap[id].pw);
        applyUnlocked(id,data.t||savedMap[id].title||ds.defTitle,data);
        return home();
      }catch(e){
        removePw(id);
      }
    }
  }
  lockScreen();
}


/* ===== 音声(発音) ===== */
const TTS_KEY='vocab-tts-v1';
const TTS={ok:'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',auto:false,rate:0.9,slow:0.4,kana:true,noListen:false,voice:''};
try{const o=JSON.parse(localStorage.getItem(TTS_KEY)||'{}');if(typeof o.auto==='boolean')TTS.auto=o.auto;if(typeof o.rate==='number')TTS.rate=o.rate;if(typeof o.voice==='string')TTS.voice=o.voice;if(typeof o.slow==='number')TTS.slow=o.slow;if(typeof o.noListen==='boolean')TTS.noListen=o.noListen;if(typeof o.kana==='boolean')TTS.kana=o.kana}catch(e){}
const ttsSave=()=>{try{localStorage.setItem(TTS_KEY,JSON.stringify({auto:TTS.auto,rate:TTS.rate,slow:TTS.slow,kana:TTS.kana,noListen:TTS.noListen,voice:TTS.voice}))}catch(e){}};
const SPK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const spk=t=>TTS.ok?`<button type="button" class="spk" data-spk="${esc(t)}" aria-label="発音を聞く">${SPK_SVG}</button>${TTS.kana?`<button type="button" class="spk kana" data-spk="${esc(t)}" data-kana="1" aria-label="カタカナ英語で聞く">カ</button>`:''}`:'';
const spkL=(t,label,rate,kana,extra)=>TTS.ok&&(!kana||TTS.kana)?`<button type="button" class="spkL" data-spk="${esc(t)}"${rate?` data-rate="${rate}"`:''}${kana?' data-kana="1"':''}${extra||''}>${SPK_SVG}<span>${label}</span></button>`:'';
const VOICE_NOVELTY=new Set(['Albert','Bad News','Bahh','Bells','Boing','Bubbles','Cellos','Good News','Jester','Organ','Superstar','Trinoids','Whisper','Wobble','Zarvox','Fred','Junior','Ralph','Kathy','Princess','Eddy','Flo','Grandma','Grandpa','Reed','Rocko','Sandy','Shelley']);
const VOICE_REGIONS=[['en-US','米国'],['en-GB','英国'],['en-AU','豪州']];
const voiceBase=v=>v.name.split(' (')[0].trim();
const voiceHQ=v=>/premium|enhanced|siri/i.test(v.name);
const enVoices=()=>{
  if(!TTS.ok)return[];
  const seen=new Set();
  return speechSynthesis.getVoices().filter(v=>{
    const l=v.lang.replace('_','-');
    if(!VOICE_REGIONS.some(r=>r[0]===l))return false;
    if(VOICE_NOVELTY.has(voiceBase(v))&&!game.own['v:'+v.voiceURI])return false;
    const k=l+'|'+voiceBase(v)+'|'+voiceHQ(v);
    if(seen.has(k))return false;seen.add(k);return true;
  }).sort((a,b)=>(voiceHQ(b)-voiceHQ(a))||voiceBase(a).localeCompare(voiceBase(b)));
};
const speakText=t=>String(t).replace(/[()（）［］\[\]]/g,' ').replace(/[~～〜…]/g,' ').replace(/\bsth\b/gi,'something').replace(/\bsb\b/gi,'somebody').replace(/\//g,', ').replace(/\s+/g,' ').trim();
let ttsTimer=0;
function speak(text,rate,kana,onend){
  if(!TTS.ok)return;
  const t=speakText(text);if(!t)return;
  const synth=speechSynthesis;
  const u=new SpeechSynthesisUtterance(t);
  u.rate=rate||TTS.rate;
  if(onend)u.onend=onend;
  const vs=synth.getVoices();
  if(kana){
    // 日本語の声に英語を読ませる = カタカナ英語っぽい発音
    const jv=vs.find(v=>/kyoko/i.test(v.name)&&/^ja/i.test(v.lang))||vs.find(v=>/^ja/i.test(v.lang));
    u.lang='ja-JP';if(jv)u.voice=jv;
  }else{
    const vsel=TTS_OVR!==null?TTS_OVR:TTS.voice;
    u.lang='en-US';
    if(vsel.indexOf('lang:')===0)u.lang=vsel.slice(5);
    else if(vsel.indexOf('fx:')===0){const fx=FX.find(f=>f.id===vsel.slice(3));if(fx){u.pitch=fx.pitch;u.rate=Math.min(2,Math.max(0.1,u.rate*fx.rate));if(fx.vol)u.volume=fx.vol}}
    else if(vsel){const v=vs.find(x=>x.voiceURI===vsel);if(v){u.voice=v;u.lang=v.lang}}
  }
  clearTimeout(ttsTimer);
  const go=()=>{try{synth.resume()}catch(e){}synth.speak(u)};
  if(synth.speaking||synth.pending){synth.cancel();ttsTimer=setTimeout(go,80)}else go();
}
const autoSpeak=t=>{if(TTS.auto)speak(t)};
if(TTS.ok){
  // iPad対策: 最初のタップで音声を有効化
  document.addEventListener('pointerdown',()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}},{once:true,capture:true});
  // 🔊ボタン(data-spk)は画面のどこでも共通で処理
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('[data-spk]');
    if(!b)return;
    e.stopPropagation();e.preventDefault();
    const r=b.dataset.rate==='slow'?TTS.slow:(parseFloat(b.dataset.rate)||0);
    speak(b.dataset.spk,r,b.dataset.kana==='1');
    if(b.dataset.pen&&HG_PEN)HG_PEN();
  },true);
  try{speechSynthesis.addEventListener('voiceschanged',()=>fillVoices())}catch(e){}
}
function ttsSettingsHtml(){
  if(!TTS.ok)return'<p class="msg bad">この端末・ブラウザは音声読み上げに対応していません。</p>';
  const opt=(arr,cur)=>arr.map(([v,t])=>`<option value="${v}"${cur===v?' selected':''}>${t}</option>`).join('');
  return`<details class="set"><summary>音声設定</summary>
  <label class="chk"><input type="checkbox" id="tauto"${TTS.auto?' checked':''}>英語を自動で発音する（カード・クイズ・入力など）</label>
  <label class="chk"><input type="checkbox" id="tkana"${TTS.kana?' checked':''}>カタカナ英語ボタン（カ）を表示する</label>
  <label class="chk"><input type="checkbox" id="tskip"${TTS.noListen?' checked':''}>音が出せない（リスニング問題をスキップする）</label>
  <label for="trate">読み上げ速度（ふつう）</label>
  <select id="trate">${opt([[0.6,'ゆっくり'],[0.75,'やや遅め'],[0.9,'ふつう'],[1,'はやめ']],TTS.rate)}</select>
  <label for="tslow">「ゆっくり聞く」の速さ</label>
  <select id="tslow">${opt([[0.25,'とてもゆっくり'],[0.4,'ゆっくり'],[0.55,'やや遅め']],TTS.slow)}</select>
  <label for="tvoice">声</label><select id="tvoice"></select>
  <div class="row"><button type="button" id="ttest" class="hbtn">試し聞き</button><button type="button" id="ttestslow" class="hbtn">ゆっくり</button><button type="button" id="ttestkana" class="hbtn">カタカナ</button></div>
  </details>`;
}
function fillVoices(){
  const sel=document.getElementById('tvoice');if(!sel)return;
  const vs=enVoices();
  let h='<option value="">おまかせ（米国英語）</option><option value="lang:en-GB">おまかせ（英国英語）</option>';
  for(const [code,label] of VOICE_REGIONS){
    const g=vs.filter(v=>v.lang.replace('_','-')===code&&!VOICE_NOVELTY.has(voiceBase(v)));
    if(g.length)h+=`<optgroup label="${label}の声">${g.map(v=>`<option value="${esc(v.voiceURI)}">${esc(voiceBase(v))}${voiceHQ(v)?'（高品質）':''}</option>`).join('')}</optgroup>`;
  }
  const sp=vs.filter(v=>VOICE_NOVELTY.has(voiceBase(v)));
  const fxo=FX.filter(f=>owned('fx:'+f.id));
  if(sp.length||fxo.length)h+=`<optgroup label="特殊な声（ショップで解放）">${fxo.map(f=>`<option value="fx:${f.id}">${esc(f.name)}</option>`).join('')}${sp.map(v=>`<option value="${esc(v.voiceURI)}">${esc(voiceBase(v))}</option>`).join('')}</optgroup>`;
  sel.innerHTML=h;
  sel.value=TTS.voice;
}
function initTtsSettings(){
  if(!TTS.ok)return;
  fillVoices();
  const g=id=>document.getElementById(id);
  const au=g('tauto'),ka=g('tkana'),sk=g('tskip'),ra=g('trate'),sl=g('tslow'),vo=g('tvoice');
  if(!au)return;
  const sample='Hello. This is a pronunciation test.';
  au.onchange=()=>{TTS.auto=au.checked;ttsSave()};
  ka.onchange=()=>{TTS.kana=ka.checked;ttsSave()};
  sk.onchange=()=>{TTS.noListen=sk.checked;ttsSave()};
  ra.onchange=()=>{TTS.rate=parseFloat(ra.value)||0.9;ttsSave();speak(sample)};
  sl.onchange=()=>{TTS.slow=parseFloat(sl.value)||0.4;ttsSave();speak(sample,TTS.slow)};
  vo.onchange=()=>{TTS.voice=vo.value;ttsSave();speak(sample)};
  g('ttest').onclick=()=>speak(sample);
  g('ttestslow').onclick=()=>speak(sample,TTS.slow);
  g('ttestkana').onclick=()=>speak(sample,0,true);
}
/* ===== /音声 ===== */


/* ===== 学習管理: 復習スケジュール(SRS)と学習記録 ===== */
let srs={},stats={};
const SRS_DAYS=[0,1,3,7,14,30];
const SRS_LABELS=['要復習（間違い直後）','1日後に復習','3日後に復習','1週間後に復習','2週間後に復習','1か月後（定着）'];
function loadProgress(id){
  try{srs=JSON.parse(localStorage.getItem('vocab-srs-'+id)||'{}')||{}}catch(e){srs={}}
  try{stats=JSON.parse(localStorage.getItem('vocab-stats-'+id)||'{}')||{}}catch(e){stats={}}
  loadGame(id);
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


/* ===== 単語帳をかえても引き継ぐデータ(コイン・ペット・武器・ショップ・レベルなど) ===== */
function mergeGames(list){
  if(!list.length)return null;
  list=list.slice().sort((a,b)=>(b.xp||0)-(a.xp||0));
  const g=JSON.parse(JSON.stringify(list[0]));
  for(const o of list.slice(1)){
    g.coins=(g.coins||0)+(o.coins||0);
    g.ach=Object.assign({},o.ach||{},g.ach||{});
    g.own=Object.assign({},o.own||{},g.own||{});
    ['bt','hm','ex','exPass','exFull','bestCombo'].forEach(k=>{g[k]=Math.max(g[k]||0,o[k]||0)});
    g.items=g.items||{};
    Object.keys(o.items||{}).forEach(k=>{g.items[k]=(g.items[k]||0)+o.items[k]});
    const A=g.pets=g.pets||{},B=o.pets||{};
    ['own','weapons'].forEach(key=>{
      A[key]=A[key]||{};
      Object.keys(B[key]||{}).forEach(id=>{
        const x=A[key][id],y=B[key][id];
        if(!x){A[key][id]=y;return}
        const dup=Math.max(x.dup||0,y.dup||0),shiny=!!(x.shiny||y.shiny);
        if(y.lv>x.lv||(y.lv===x.lv&&(y.xp||0)>(x.xp||0)))A[key][id]=Object.assign({},y,{dup,shiny});
        else{x.dup=dup;x.shiny=shiny}
      });
    });
    A.dex=Object.assign({},B.dex||{},A.dex||{});
    A.wdex=Object.assign({},B.wdex||{},A.wdex||{});
    A.wins=(A.wins||0)+(B.wins||0);
    A.bc=Math.max(A.bc||0,B.bc||0);
    A.eqmap=Object.assign({},B.eqmap||{},A.eqmap||{});
  }
  delete g.seen;
  return g;
}
function loadGame(id){
  const def=()=>({xp:0,ach:{},bt:0,hm:0,bestCombo:0});
  const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
  let sh=rd('vocab-game-shared');
  const fresh=!sh;
  if(!sh){
    // 初回だけ: これまで単語帳ごとに別々だったデータを1つにまとめる
    const legacy=['1','2'].map(b=>rd('vocab-game-'+b)).filter(Boolean);
    sh=mergeGames(legacy)||def();
  }
  let seen=rd('vocab-seen-'+id);
  if(!seen){const own=rd('vocab-game-'+id);seen=(own&&own.seen)||{}}
  game=Object.assign(def(),sh);
  game.seen=seen;
  if(fresh){try{saveGame()}catch(e){}}
}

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
  setHint(w,()=>{
    const el=inputs.find(x=>!x.disabled&&x.value.toLowerCase()!==chars[+x.dataset.i].toLowerCase());
    if(!el)return false;
    el.value=chars[+el.dataset.i];return true;
  });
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
  if(left<10000&&left>0&&!S.warned){S.warned=true;charaReact('dizzy')}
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


/* ===== 選択肢のむずかしさ ===== */
const QLV=()=>game.qlv===undefined?1:game.qlv;
function lev(a,b){
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return p[b.length];
}
function simScore(w,x,key){
  const a=String(w[key]).toLowerCase(),b=String(x[key]).toLowerCase();
  if(key==='en'){
    let s=1-lev(a,b)/Math.max(a.length,b.length,1);
    if(a[0]===b[0])s+=0.2;if(a.slice(-2)===b.slice(-2))s+=0.15;if(Math.abs(a.length-b.length)<=1)s+=0.1;
    return s;
  }
  const A=new Set(a),B=new Set(b);let n=0;A.forEach(c=>{if(B.has(c))n++});
  let s=n/Math.max(1,A.size+B.size-n);
  if(w.pos&&x.pos&&w.pos[0]===x.pos[0])s+=0.2;if(Math.abs(a.length-b.length)<=2)s+=0.1;
  return s;
}
function distract(w,key,n){
  n=n||3;
  let cand=shuffle(W.filter(x=>x.id!==w.id&&x[key]!==w[key]));
  const lv=QLV();
  if(lv>0){
    const sc=cand.map(x=>[simScore(w,x,key),x]).sort((p,q)=>q[0]-p[0]).map(t=>t[1]);
    const top=lv>=2?5:14;
    cand=shuffle(sc.slice(0,top)).concat(sc.slice(top));
  }
  const out=[],seen=new Set([w[key]]);
  for(const x of cand){if(seen.has(x[key]))continue;seen.add(x[key]);out.push(x);if(out.length===n)break}
  return out;
}

/* ===== ゲーム要素: XP・レベル・コンボ・実績 ===== */
let game={xp:0,ach:{},bt:0,hm:0,bestCombo:0,seen:{}};
let COMBO=0;
// コイン・ペット・武器・ショップ・レベルは、単語帳をかえても共通。出題履歴だけ単語帳ごと
const saveGame=()=>{
  try{
    const {seen,...shared}=game;
    localStorage.setItem('vocab-game-shared',JSON.stringify(shared));
    localStorage.setItem('vocab-seen-'+BOOK_ID,JSON.stringify(seen||{}));
  }catch(e){}
};
function toast(msg,cls){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}
  const d=document.createElement('div');d.className='tst '+(cls||'');d.textContent=msg;t.appendChild(d);
  setTimeout(()=>d.classList.add('out'),1800);setTimeout(()=>d.remove(),2300);
}
const lvOf=xp=>Math.floor(Math.sqrt(xp/40))+1;
const TITLES=['はじめの一歩','見習い','単語集め','ことばの旅人','語彙の冒険者','単語ハンター','単語の達人','言葉の魔術師','語彙の賢者','単語王'];
const titleOf=l=>curTitle(l);
function xpAdd(n){
  const b=lvOf(game.xp);game.xp+=n;const a=lvOf(game.xp);
  if(a>b){let c=0;for(let l=b+1;l<=a;l++)c+=30+10*l;game.coins=(game.coins||0)+c;toast('LEVEL UP!  Lv.'+a+'　'+titleOf(a),'lv');toast('+'+c+' コイン','coin');LV_ALL().filter(u=>u[0]>b&&u[0]<=a).forEach(u=>toast('解放！ '+u[1],'ach'));playSnd('lv');burst(true)}
  saveGame();
}
function nextUnlock(l){let best=null;for(const [lv,name] of LV_ALL())if(lv>l&&(!best||lv<best[0]))best=[lv,name];return best}
function lvHtml(){
  const l=lvOf(game.xp),lo=(l-1)*(l-1)*40,hi=l*l*40,p=Math.round((game.xp-lo)/(hi-lo)*100);
  const nx=nextUnlock(l);
  return`<div class="lvbox"><div>${game.avatar||'🌱'} <b>Lv.${l}</b>　${esc(titleOf(l))}<span style="float:right">コイン <b>${game.coins||0}</b></span></div><div class="lvbar"><i style="width:${p}%"></i></div><div class="lvsub">次のレベルまで ${hi-game.xp} XP${nx?'　／　次の解放: Lv.'+nx[0]+' '+esc(nx[1]):''}</div></div>`;
}
function onAnswer(ok){
  if(ok&&HINTED){
    // ヒントを使った正解: コンボはつながらず、経験値は半分
    game.coins=(game.coins||0)+1;playSnd('ok');petGain(1);xpAdd(5);achCheck();charaReact('ok');
    return;
  }
  if(ok){
    COMBO++;if(COMBO>game.bestCombo)game.bestCombo=COMBO;
    game.coins=(game.coins||0)+1;
    const ms=[3,5,10,15,20,30,50].includes(COMBO);
    if(ms){toast(COMBO+' COMBO!　+'+COMBO+' コイン','cb');game.coins+=COMBO}
    playSnd(ms?'cb':'ok');burst(ms);
    petGain(2);
    xpAdd(10+Math.min(COMBO-1,10));
    charaReact(COMBO>=3?'combo':'ok');
  }else{COMBO=0;playSnd('ng');xpAdd(2);charaReact('ng')}
  achCheck();
}
const ACH=[
 ['first','はじめの一歩','初めて正解する',c=>c.correct>=1],
 ['c100','100問正解','累計100問正解',c=>c.correct>=100],
 ['c500','500問正解','累計500問正解',c=>c.correct>=500],
 ['c1000','1000問正解','累計1000問正解',c=>c.correct>=1000],
 ['d3','3日連続','3日連続で学習',c=>c.streak>=3],
 ['d7','1週間連続','7日連続で学習',c=>c.streak>=7],
 ['d30','30日連続','30日連続で学習',c=>c.streak>=30],
 ['cb10','10コンボ','10問連続で正解',c=>game.bestCombo>=10],
 ['cb30','30コンボ','30問連続で正解',c=>game.bestCombo>=30],
 ['m10','定着10語','最終段階まで覚えた単語が10語',c=>c.mastered>=10],
 ['m100','定着100語','最終段階まで覚えた単語が100語',c=>c.mastered>=100],
 ['lv5','Lv.5','レベル5に到達',c=>lvOf(game.xp)>=5],
 ['lv10','Lv.10','レベル10に到達',c=>lvOf(game.xp)>=10],
 ['bt1','初バトル勝利','モンスターを1体倒す',c=>(game.bt||0)>=1],
 ['bt20','モンスターハンター','モンスターを20体倒す',c=>(game.bt||0)>=20],
 ['hm5','ハングマン5回','ハングマンを5回クリア',c=>(game.hm||0)>=5],
 ['ex1','模擬テスト初挑戦','模擬テストを提出する',c=>(game.ex||0)>=1],
 ['expass','模擬テスト合格','模擬テストで合格する',c=>(game.exPass||0)>=1],
 ['exfull','満点！','模擬テストで満点を取る',c=>(game.exFull||0)>=1],
 ['pet1','はじめてのペット','ペットを手に入れる',c=>Object.keys(PS().own).length>=1],
 ['pet5','ペット5匹','ペットを5匹集める',c=>Object.keys(PS().own).length>=5],
 ['pw1','ペットバトル初勝利','ペットバトルに勝つ',c=>PS().wins>=1],
 ['pw10','ペットバトル10勝','ペットバトルで10回勝つ',c=>PS().wins>=10],
 ['evo1','しんか！','ペットを進化させる',c=>Object.values(PS().own).some(p=>p.form>=1)],
 ['evo3','さいしゅう進化','ペットを第3形態にする',c=>Object.values(PS().own).some(p=>p.form>=2)],
 ['dup1','凸！','ペットを凸する',c=>Object.values(PS().own).some(p=>(p.dup||0)>=1)],
 ['dup5','覚醒','ペットを凸5にする',c=>Object.values(PS().own).some(p=>(p.dup||0)>=5)],
 ['dex10','図鑑10種','ペット図鑑を10種類埋める',c=>Object.keys(PS().dex).length>=10],
 ['wp1','はじめての武器','武器を手に入れる',c=>Object.keys(PS().weapons).length>=1],
 ['wp5','武器コレクター','武器を5種類集める',c=>Object.keys(PS().weapons).length>=5],
 ['wp15','武器コンプリート','武器を15種類すべて集める',c=>Object.keys(PS().weapons).length>=15],
 ['wev1','武器しんか！','武器を進化させる',c=>Object.values(PS().weapons).some(w=>w.form>=1)],
 ['wev3','最終武器','武器を第3形態にする',c=>Object.values(PS().weapons).some(w=>w.form>=2)]
];
function achCtx(){
  let correct=0;for(const k in stats)correct+=stats[k].c||0;
  let streak=0;const d=new Date();
  if(!(stats[dkey(d)]&&stats[dkey(d)].a))d.setDate(d.getDate()-1);
  while(stats[dkey(d)]&&stats[dkey(d)].a){streak++;d.setDate(d.getDate()-1)}
  let mastered=0;for(const id in srs)if(srs[id].b>=5&&byId[id])mastered++;
  return{correct,streak,mastered};
}
function achCheck(){
  const c=achCtx();let ch=false;
  for(const [id,name,desc,f] of ACH){
    if(!game.ach[id]&&f(c)){game.ach[id]=Date.now();game.coins=(game.coins||0)+25;ch=true;toast('実績解除: '+name+'（+25コイン）','ach')}
  }
  if(ch)saveGame();
}
function achHtml(){
  const n=Object.keys(game.ach).length;
  return`<h2>実績（${n} / ${ACH.length}）</h2><div class="achs">${ACH.map(([id,name,desc])=>game.ach[id]?`<div class="ach on"><b>${esc(name)}</b><span>${esc(desc)}</span></div>`:`<div class="ach"><b>？？？</b><span>${esc(desc)}</span></div>`).join('')}</div>`;
}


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
  setHint(w,()=>{
    if(fin)return false;
    const rest=target.filter(c=>!used.has(c));if(!rest.length)return false;
    const c=rest[Math.floor(Math.random()*rest.length)];
    used.add(c);
    keys.forEach(b=>{if(b.dataset.k===c){b.disabled=true;b.classList.add('ok')}});
    draw(false);check();return true;
  });
  draw(false);
}

/* ===== モンスターバトル ===== */
const MONS=['👾','👻','🐲','🦖','🧟','👹','🦑','🐉','🤖','🦄'];
function bt(){
  if(S.stage===undefined){S.stage=1;S.mmax=5;S.mhp=5;S.hmax=3;S.hearts=S.hmax;S.kills=0}
  const w=S.list[S.i];
  if(!w)return btEnd(true);
  const ej=S.dir==='ej',q=ej?w.en:w.ja,k=ej?'ja':'en';
  const opts=shuffle([w,...distract(w,k,3)]);
  const hearts=n=>'♥'.repeat(Math.max(0,n))+'♡'.repeat(Math.max(0,S.hmax-n));
  app.innerHTML=head()+`<div class="bt-mon"><div class="bt-em" id="btem">${MONS[(S.stage-1)%MONS.length]}</div><div class="bt-bar"><i id="btb" style="width:${S.mhp/S.mmax*100}%"></i></div><div class="bt-info">Stage ${S.stage}　モンスターHP <b id="bthp">${S.mhp}</b> / ${S.mmax}　　あなた <span class="hm-life" style="font-size:20px;letter-spacing:2px">${hearts(S.hearts)}</span></div></div><div class="q">${esc(q)}${ej?spk(w.en):''}</div><div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[k])}</button>`).join('')}</div>`;
  if(ej)autoSpeak(w.en);
  let ans=false;const SS=S;
  setHint(w,()=>hint4(app,w.id));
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
  const lnN=(cfg.listen&&TTS.ok&&!TTS.noListen)?Math.round(ordered.length*0.3):0;
  const lset=new Set(shuffle(ordered.map((_,i)=>i)).slice(0,lnN));
  return ordered.map((w,i)=>{
    const k=lset.has(i)?'ls':(cfg.dir==='mix'?(Math.random()<0.5?'ej':'je'):cfg.dir);
    const key=k==='je'?'en':'ja';
    const ds=[],u=new Set([w[key]]);
    distract(w,key,3).forEach(x=>ds.push(x));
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
  <label class="chk"><input type="checkbox" id="exl"${cfg.listen&&TTS.ok&&!TTS.noListen?' checked':''}${TTS.ok&&!TTS.noListen?'':' disabled'}>リスニング問題を3割まぜる${TTS.noListen?'（音声スキップ設定がオンです）':''}</label>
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
  clearHint();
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


/* ===== コインとショップ ===== */
let TTS_OVR=null;
const AVATARS=[[1,'🌱'],[2,'📘'],[3,'🦊'],[4,'🐱'],[5,'🐼'],[6,'🦁'],[8,'🚀'],[10,'🐉'],[13,'🦄'],[16,'🧙'],[20,'👑']];
const TITLE_LIST=[[1,'はじめの一歩'],[3,'見習い'],[5,'単語集め'],[8,'ことばの旅人'],[11,'語彙の冒険者'],[14,'単語ハンター'],[17,'単語の達人'],[20,'言葉の魔術師'],[25,'語彙の賢者'],[30,'単語王']];
const EFFECTS=[[3,'sparkle','きらきら',['✨','⭐']],[7,'confetti','紙吹雪',['🎉','🎊']],[12,'fire','花火',['🎆','🎇']],[18,'hearts','ハート',['💖','💗']],[24,'rainbow','にじ',['🌈','☀️']]];
const SOUNDS=[[2,'pico','ピコン'],[6,'chime','チャイム'],[10,'bit','8ビット'],[15,'harp','ハープ']];
const SND_DEF={
  pico:{w:'sine',ok:[880],cb:[660,880,1100],ng:[200],lv:[523,659,784,1047],n:0.09},
  chime:{w:'triangle',ok:[1047,1319],cb:[784,1047,1319],ng:[392,330],lv:[523,659,784,1047,1319],n:0.16},
  bit:{w:'square',ok:[659,988],cb:[523,659,784,1047],ng:[196,147],lv:[392,523,659,784,1047],n:0.08},
  harp:{w:'sine',ok:[523,659,784],cb:[523,659,784,1047],ng:[262],lv:[392,523,659,784,1047,1319],n:0.14}
};
const owned=key=>!!game.own[key];
const LV_ALL=()=>[...AVATARS.filter(a=>a[0]>1).map(a=>[a[0],'アバター '+a[1]]),...TITLE_LIST.filter(t=>t[0]>1).map(t=>[t[0],'称号「'+t[1]+'」']),...EFFECTS.map(e=>[e[0],'演出「'+e[2]+'」']),...SOUNDS.map(x=>[x[0],'効果音「'+x[2]+'」'])];
function curTitle(l){
  const un=TITLE_LIST.filter(t=>t[0]<=l);
  const hit=game.title&&un.find(t=>t[1]===game.title);
  return hit?hit[1]:un[un.length-1][1];
}
const curEffect=()=>EFFECTS.find(e=>e[1]===game.eff&&e[0]<=lvOf(game.xp))||null;
function burst(big){
  const e=curEffect();if(!e)return;
  let wrap=document.getElementById('burst');
  if(!wrap){wrap=document.createElement('div');wrap.id='burst';document.body.appendChild(wrap)}
  const n=big?22:5;
  for(let i=0;i<n;i++){
    const p=document.createElement('span');
    p.className='pt';p.textContent=e[3][i%e[3].length];
    p.style.left=(big?Math.random()*100:35+Math.random()*30)+'vw';
    p.style.setProperty('--dx',(Math.random()*80-40)+'px');
    p.style.setProperty('--dur',(big?1.4+Math.random()*0.8:0.9+Math.random()*0.4)+'s');
    p.style.fontSize=(big?22+Math.random()*18:20+Math.random()*10)+'px';
    wrap.appendChild(p);
    setTimeout(()=>p.remove(),2400);
  }
}
let SAC=null;
function playSnd(ev){
  const id=game.snd;if(!id||id==='off')return;
  const d=SND_DEF[id],x=SOUNDS.find(q=>q[1]===id);
  if(!d||!d[ev]||!x||x[0]>lvOf(game.xp))return;
  try{
    if(!SAC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;SAC=new C()}
    if(SAC.state==='suspended')SAC.resume();
    d[ev].forEach((f,i)=>{
      const t=SAC.currentTime+i*d.n,o=SAC.createOscillator(),g=SAC.createGain();
      o.type=d.w;o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.18,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d.n*1.6);
      o.connect(g);g.connect(SAC.destination);o.start(t);o.stop(t+d.n*1.7);
    });
  }catch(e){}
}
const celebrate=()=>{burst(true);playSnd('lv');charaReact('joy')};
function unlockLabel(){return''}
const FX=[
 {id:'robot',name:'ロボット',price:60,pitch:0.2,rate:0.8},
 {id:'kid',name:'ちびっこ',price:60,pitch:2,rate:1.1},
 {id:'oji',name:'おじさん',price:60,pitch:0.4,rate:0.85},
 {id:'whisper',name:'ひそひそ',price:80,pitch:1.1,rate:0.9,vol:0.35},
 {id:'hero',name:'ヒーロー',price:100,pitch:0.65,rate:1.05},
 {id:'alien',name:'宇宙人',price:120,pitch:2,rate:0.55}
];
const THEMES=[
 {id:'def',name:'標準（端末に合わせる）',price:0,v:null},
 {id:'sakura',name:'さくら',price:100,v:{bg:'#fbeff1',panel:'#fff8f9',ink:'#4a2f36',sub:'#8a6a72',line:'#ead3d8',acc:'#c2607a',accbg:'#f6dde3',bad:'#b0634f',badbg:'#f2e1dc'}},
 {id:'sky',name:'そら',price:100,v:{bg:'#e8f1f8',panel:'#f5fafd',ink:'#243649',sub:'#62798e',line:'#cbdbe8',acc:'#3a78b5',accbg:'#d6e6f4',bad:'#b0634f',badbg:'#f2e1dc'}},
 {id:'sunset',name:'ゆうやけ',price:120,v:{bg:'#fbeee0',panel:'#fff8f0',ink:'#43301f',sub:'#8a7058',line:'#ecd6bf',acc:'#d0702d',accbg:'#f8dfc6',bad:'#b04a4a',badbg:'#f3dcdc'}},
 {id:'lavender',name:'ラベンダー',price:150,v:{bg:'#efeaf7',panel:'#f8f5fd',ink:'#342a4a',sub:'#77709a',line:'#d9d0ec',acc:'#7a5fbf',accbg:'#e3dbf4',bad:'#b0634f',badbg:'#f2e1dc'}},
 {id:'midnight',name:'ミッドナイト',price:200,v:{bg:'#12161f',panel:'#1b212d',ink:'#e6eaf2',sub:'#8e99ad',line:'#2c3547',acc:'#7aa7ff',accbg:'#26324d',bad:'#ff9a8a',badbg:'#43302c'}},
 {id:'forest',name:'フォレスト',price:200,v:{bg:'#141f1a',panel:'#1c2a23',ink:'#dfeae2',sub:'#93a89b',line:'#2f4338',acc:'#7fd1a0',accbg:'#25402f',bad:'#e09882',badbg:'#44302a'}},
 {id:'gold',name:'ゴールド',price:250,v:{bg:'#f6f0dc',panel:'#fcf8ea',ink:'#3e3517',sub:'#857a55',line:'#e4d9b2',acc:'#b8891b',accbg:'#f0e3b8',bad:'#b0634f',badbg:'#f2e1dc'}}
];
function applyTheme(){
  const t=THEMES.find(x=>x.id===game.theme)||THEMES[0];
  const st=document.documentElement.style;
  ['bg','panel','ink','sub','line','acc','accbg','bad','badbg'].forEach(k=>{if(t.v)st.setProperty('--'+k,t.v[k]);else st.removeProperty('--'+k)});
}
function coinAdd(n,why,quiet){
  if(!(n>0))return;
  game.coins=(game.coins||0)+n;saveGame();
  if(!quiet)toast('+'+n+' コイン'+(why?'（'+why+'）':''),'coin');
}
function buyItem(id,price,after){
  if(owned(id)){if(after)after();return}
  if((game.coins||0)<price){toast('コインが足りません','dm');return}
  game.coins-=price;game.own[id]=1;saveGame();
  toast('購入しました！','cb');
  if(after)after();
}
function shopView(tab){
  tab=['voice','item'].includes(tab)?tab:'theme';
  let items=[];
  let body='';
  if(tab==='theme'){
    body=`<div class="shop-grid">${THEMES.map(t=>{
      const own=t.price===0||owned('th:'+t.id),cur=(game.theme||'def')===t.id;
      const v=t.v||{bg:'#eef0e8',panel:'#f7f8f3',acc:'#5b7f6a',ink:'#2f3a34'};
      return`<div class="shop-card${cur?' cur':''}"><div class="swatch" style="background:${v.bg};border-color:${v.acc}"><i style="background:${v.panel};border:1px solid ${v.acc}"></i><i style="background:${v.acc}"></i><i style="background:${v.ink}"></i></div><b>${esc(t.name)}</b><button type="button" data-th="${t.id}" class="${own?'':'main'}"${cur?' disabled':''}>${cur?'使用中':own?'つかう':'買う（'+t.price+'）'}</button></div>`;
    }).join('')}</div>`;
  }else if(tab==='item'){
    const row=it=>`<div><div style="flex:1"><b>${esc(it.n)}</b><br><span>EXP +${it.exp}　もっている ${itemCount(it.id)}個</span></div><div class="shop-act"><button type="button" class="main" data-buy="${it.id}" data-n="1">1個（${it.price}）</button><button type="button" class="main" data-buy="${it.id}" data-n="10">10個（${it.price*9}）</button></div></div>`;
    body=`<h2>ペット用</h2><div class="list">${ITEMS.filter(x=>x.kind==='pet'&&!x.rare).map(row).join('')}</div><h2>武器用</h2><div class="list">${ITEMS.filter(x=>x.kind==='weapon'&&!x.rare).map(row).join('')}</div><p class="lvsub">ざいりょうは、ペットや武器の画面で 使うと 経験値に なります。10個セットは 1個ぶん おとくです。</p>`;
  }else{
    const novel=[],seenN=new Set();
    if(TTS.ok)speechSynthesis.getVoices().forEach(v=>{const b=voiceBase(v);if(/^en/i.test(v.lang)&&VOICE_NOVELTY.has(b)&&!seenN.has(b)){seenN.add(b);novel.push(v)}});
    items=[...FX.map(f=>({id:'fx:'+f.id,sel:'fx:'+f.id,name:f.name,desc:'声の高さと速さを変えた加工ボイス',price:f.price})),
           ...novel.map(v=>({id:'v:'+v.voiceURI,sel:v.voiceURI,name:voiceBase(v),desc:'この端末の特殊ボイス',price:80}))];
    body=TTS.ok?`<div class="list">${items.map((it,k)=>{
      const own=owned(it.id),cur=TTS.voice===it.sel;
      return`<div><div style="flex:1"><b>${esc(it.name)}</b><br><span>${esc(it.desc)}</span></div><div class="shop-act"><button type="button" data-pv="${k}">試し聞き</button><button type="button" data-vb="${k}" class="${own?'':'main'}"${cur?' disabled':''}>${cur?'使用中':own?'つかう':'買う（'+it.price+'）'}</button></div></div>`;
    }).join('')}</div>${novel.length?'':'<p style="color:var(--sub);font-size:15px">この端末には端末の特殊ボイスがありません。加工ボイスは使えます。</p>'}<p style="color:var(--sub);font-size:14px">使う声は、ホームの「音声設定」の「声」でも切り替えられます。</p>`:'<p class="msg bad">この端末は音声に対応していません。</p>';
  }
  app.innerHTML=`<div class="head"><span>ショップ　コイン <b>${game.coins||0}</b></span><button onclick="home()">戻る</button></div>
  <div class="shop-tabs"><button type="button" id="stheme" class="${tab==='theme'?'cur':''}">背景テーマ</button><button type="button" id="svoice" class="${tab==='voice'?'cur':''}">特殊な声</button><button type="button" id="sitem" class="${tab==='item'?'cur':''}">育成素材</button></div>
  <p style="color:var(--sub);font-size:14px;margin:0 0 10px">コインで買います。コインは、正解・コンボ・クリア・レベルアップ・実績・模擬テストなどで貯まります。</p>
  ${body}`;
  document.getElementById('stheme').onclick=()=>shopView('theme');
  document.getElementById('svoice').onclick=()=>shopView('voice');
  document.getElementById('sitem').onclick=()=>shopView('item');
  app.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
    if(buyPack(b.dataset.buy,+b.dataset.n)){playSnd('ok');shopView('item')}
  });
  app.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{
    const t=THEMES.find(x=>x.id===b.dataset.th);if(!t)return;
    const use=()=>{game.theme=t.id;saveGame();applyTheme();shopView('theme')};
    if(t.price===0||owned('th:'+t.id))use();else buyItem('th:'+t.id,t.price,use);
  });
  app.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{
    const it=items[+b.dataset.pv];if(!it)return;
    TTS_OVR=it.sel;speak('Hello! This is my new voice.');TTS_OVR=null;
  });
  app.querySelectorAll('[data-vb]').forEach(b=>b.onclick=()=>{
    const it=items[+b.dataset.vb];if(!it)return;
    const use=()=>{TTS.voice=it.sel;ttsSave();toast('「'+it.name+'」を使います');shopView('voice')};
    if(owned(it.id))use();else buyItem(it.id,it.price,use);
  });
}

/* ===== レベル報酬(アバター・称号・演出・効果音) ===== */
function lvView(tab){
  tab=['avatar','title','eff','snd'].includes(tab)?tab:'avatar';
  const lv=lvOf(game.xp);
  const tabs=[['avatar','アバター'],['title','称号'],['eff','演出'],['snd','効果音']];
  let body='';
  if(tab==='avatar'){
    body=`<div class="shop-grid" style="grid-template-columns:repeat(4,1fr)">${AVATARS.map(([need,em])=>{
      const ok=lv>=need,cur=(game.avatar||'🌱')===em;
      return`<div class="shop-card${cur?' cur':''}" style="align-items:center"><div style="font-size:40px;line-height:1.2">${ok?em:'🔒'}</div><span class="lvsub">${ok?'':'Lv.'+need}</span><button type="button" data-av="${em}"${ok&&!cur?'':' disabled'}>${cur?'使用中':ok?'つかう':'未解放'}</button></div>`;
    }).join('')}</div>`;
  }else if(tab==='title'){
    const cur=curTitle(lv);
    body=`<div class="list">${TITLE_LIST.map(([need,name])=>{
      const ok=lv>=need,isCur=cur===name;
      return`<div><div style="flex:1"><b>${esc(name)}</b><br><span>${ok?'':'Lv.'+need+' で解放'}</span></div><div class="shop-act"><button type="button" data-ti="${esc(name)}"${ok&&!isCur?'':' disabled'}>${isCur?'使用中':ok?'つかう':'未解放'}</button></div></div>`;
    }).join('')}</div><div class="row"><button type="button" id="tiauto">いちばん新しい称号にする</button></div>`;
  }else if(tab==='eff'){
    const cur=curEffect();
    const rows=[[0,'none','なし',[]],...EFFECTS];
    body=`<p style="color:var(--sub);font-size:14px;margin:0 0 8px">正解・コンボ・クリアのときに画面に降ってくる演出です。</p><div class="list">${rows.map(([need,id,name,em])=>{
      const ok=lv>=need,isCur=(id==='none'&&!cur)||(cur&&cur[1]===id);
      return`<div><div style="flex:1"><b>${esc(name)}</b> ${em.join('')}<br><span>${ok?'':'Lv.'+need+' で解放'}</span></div><div class="shop-act">${id!=='none'&&ok?`<button type="button" data-etry="${id}">ためす</button>`:''}<button type="button" data-ef="${id}"${ok&&!isCur?'':' disabled'}>${isCur?'使用中':ok?'つかう':'未解放'}</button></div></div>`;
    }).join('')}</div>`;
  }else{
    const cur=SOUNDS.find(x=>x[1]===game.snd&&x[0]<=lv);
    const rows=[[0,'off','なし'],...SOUNDS];
    body=`<p style="color:var(--sub);font-size:14px;margin:0 0 8px">正解・不正解・コンボ・レベルアップの効果音です。端末のマナーモードや音量の影響を受けます。</p><div class="list">${rows.map(([need,id,name])=>{
      const ok=lv>=need,isCur=(id==='off'&&!cur)||(cur&&cur[1]===id);
      return`<div><div style="flex:1"><b>${esc(name)}</b><br><span>${ok?'':'Lv.'+need+' で解放'}</span></div><div class="shop-act">${id!=='off'&&ok?`<button type="button" data-stry="${id}">ためす</button>`:''}<button type="button" data-sn="${id}"${ok&&!isCur?'':' disabled'}>${isCur?'使用中':ok?'つかう':'未解放'}</button></div></div>`;
    }).join('')}</div>`;
  }
  const nx=nextUnlock(lv);
  app.innerHTML=`<div class="head"><span>レベル報酬　Lv.${lv}</span><button onclick="home()">戻る</button></div>
  <div class="shop-tabs">${tabs.map(([k,n])=>`<button type="button" data-tab="${k}" class="${k===tab?'cur':''}">${n}</button>`).join('')}</div>
  <p style="color:var(--sub);font-size:14px;margin:0 0 10px">レベルが上がると解放されます。${nx?'次の解放: Lv.'+nx[0]+' '+esc(nx[1]):'すべて解放済みです。'}</p>
  ${body}`;
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>lvView(b.dataset.tab));
  app.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{game.avatar=b.dataset.av;saveGame();lvView('avatar')});
  app.querySelectorAll('[data-ti]').forEach(b=>b.onclick=()=>{game.title=b.dataset.ti;saveGame();lvView('title')});
  const ta=document.getElementById('tiauto');if(ta)ta.onclick=()=>{game.title='';saveGame();lvView('title')};
  app.querySelectorAll('[data-ef]').forEach(b=>b.onclick=()=>{game.eff=b.dataset.ef;saveGame();lvView('eff')});
  app.querySelectorAll('[data-etry]').forEach(b=>b.onclick=()=>{const old=game.eff;game.eff=b.dataset.etry;burst(true);game.eff=old});
  app.querySelectorAll('[data-sn]').forEach(b=>b.onclick=()=>{game.snd=b.dataset.sn;saveGame();lvView('snd')});
  app.querySelectorAll('[data-stry]').forEach(b=>b.onclick=()=>{
    const old=game.snd;game.snd=b.dataset.stry;playSnd('ok');
    setTimeout(()=>{game.snd=b.dataset.stry;playSnd('cb');game.snd=old},350);game.snd=old;
  });
}


/* ===== ペット(ガチャ・育成・バトル) ===== */
// タイプ: ほのお→くさ / みず→ほのお / くさ→みず / ひかり⇄やみ
const PTYPES={fire:['ほのお','🔥','#e8602c'],water:['みず','💧','#3b8fd8'],grass:['くさ','🌿','#4a9d4f'],dark:['やみ','🌙','#7a5fc0'],light:['ひかり','✨','#d8a63a'],normal:['ノーマル','⚪','#8a8f8c'],rainbow:['にじ','🌈','#c06bd8']};
const TSTRONG={fire:['grass'],water:['fire'],grass:['water'],dark:['light'],light:['dark']};
const TROW={fire:0,water:1,grass:2,dark:3,light:4};
// 役割: こうげき→サポート→たいきゅう→こうげき
const ROLES={atk:['こうげき特化','⚔️'],tank:['たいきゅう特化','🛡️'],buff:['バフ・デバフ特化','🔮'],all:['オールラウンド','🌈']};
const RCOL={atk:0,tank:3,buff:6};
const RSTRONG={atk:'buff',tank:'atk',buff:'tank'};
const RMUL={atk:[0.9,1.25,0.85],tank:[1.3,0.8,1.35],buff:[1,0.95,1],all:[2.6,2.6,2.6]};
function typeMul(a,d){
  if((TSTRONG[a]||[]).includes(d))return 1.5;
  if((TSTRONG[d]||[]).includes(a))return 0.67;
  return 1;
}
function roleMul(a,d){
  if(RSTRONG[a]===d)return 1.3;
  if(RSTRONG[d]===a)return 0.8;
  return 1;
}
const TMOVES={fire:['ひのこ','かえんほうしゃ'],water:['みずでっぽう','なみのり'],grass:['はっぱカッター','ソーラーブレード'],dark:['かげうち','あんこくのつめ'],light:['ひかりのたま','ホーリーレイ']};
// [タイプ, 役割, レア度, 3形態の名前, 固有技, 必殺技]
const SPDEF=[
 ['fire','atk',1,['ヒノコ','ホムラギツネ','ブレイズドラゴ'],'フレアファング','ブレイズバースト'],
 ['water','atk',1,['ミズクラ','ウォータードレイク','オルカドラゴ'],'アクアファング','ハイドロストーム'],
 ['grass','atk',1,['フタバン','ウッドスタッグ','ツリービースト'],'ウッドクロー','ワールドツリーブレイク'],
 ['fire','tank',1,['ガンマグ','マグマゴーレム','ボルケーノタイタン'],'マグマプレス','ボルケーノスタンプ'],
 ['water','tank',1,['コガメン','ガンコガメ','ダイアーマードン'],'シェルクラッシュ','タイダルウォール'],
 ['grass','tank',2,['コケゴン','ウッドゴーレム','エンシェントツリー'],'ルートバインド','ジャイアントウッド'],
 ['fire','buff',2,['ホノビ','フレイムメイジ','インフェルノセージ'],'ほのおのまじない','インフェルノハウル'],
 ['water','buff',2,['シズク','ミズノセイレイ','リヴァイアセージ'],'みずのまじない','オーシャンブレス'],
 ['grass','buff',2,['ツボミン','フラワーフェアリー','フローラエンジェル'],'はなのまじない','フラワーストーム'],
 ['dark','atk',2,['ヤミコウ','シャドウウルフ','ナイトキメラ'],'シャドウファング','ナイトメアクロー'],
 ['dark','tank',3,['ヤミダマ','ダークナイト','アビスベヒモス'],'ダークプレス','アビスクラッシュ'],
 ['light','atk',3,['ヒカリヒヨ','ホーリーペガサ','セラフィムビースト'],'ホーリーファング','セラフィムダイブ'],
 ['light','tank',3,['ハロゴン','ホーリーゴーレム','ガーディアンエンジェル'],'ホーリーウォール','ガーディアンスマッシュ'],
 ['dark','buff',4,['ヤミビ','シャドウサーペント','ナイトメアプリースト'],'やみのまじない','ブラックホール'],
 ['light','buff',4,['ヒカリン','エンジェルプリズム','アークセラフ'],'ひかりのまじない','ジャッジメントレイ']
];
const PETS=SPDEF.map(([t,role,r0,f,sp,ult])=>({id:t+'_'+role,t,role,r:1,r0,f,sp,ult,name:f[0],row:TROW[t],col:RCOL[role]}));
const starsF=f=>'★'.repeat((f||0)+1);
const PETS_BY=Object.fromEntries(PETS.map(p=>[p.id,p]));
const CHARA_NAME='ゆめ';
const CEX={normal:0,joy:1,smile:2,sad:3,pout:4,tired:5,wow:6,dizzy:7,sleep:8};
// ひみつのペット: ガチャにも図鑑にも出ない。専用コードを入れた人だけ。進化なし・最強
PETS_BY.niji={id:'niji',t:'rainbow',role:'all',r:1,r0:1,f:[CHARA_NAME,CHARA_NAME,CHARA_NAME],name:CHARA_NAME,sp:'',ult:'',img:true,hidden:true,row:0,col:0};
const OLD_R={hiyo:1,sakana:1,mushi:1,neko:1,kuma:2,kitsune:2,tako:2,usagi:2,fukurou:3,kuro:3,rai:3,ryu:3,sui:4,hou:4};
// ---- 武器(キャラと同じ15種。第1〜第3形態) ----
const WNAMES={
 fire_atk:['炎の剣','烈炎の剣','煉獄の大剣'],fire_tank:['溶岩の盾','熔鉄の盾','火山の大盾'],fire_buff:['業火の杖','業火の宝杖','獄炎の神杖'],
 water_atk:['水の槍','蒼波の槍','大海の三叉槍'],water_tank:['海の盾','珊瑚の盾','深海の大盾'],water_buff:['潮流の杖','渦潮の杖','大海原の神杖'],
 grass_atk:['蔦の弓','若葉の弓','世界樹の大弓'],grass_tank:['大樹の盾','古木の盾','世界樹の大盾'],grass_buff:['生命の杖','花咲く杖','生命樹の神杖'],
 dark_atk:['影の刃','闇夜の刃','虚無の大刃'],dark_tank:['呪いの盾','魔眼の盾','深淵の大盾'],dark_buff:['呪縛の杖','闇紡ぎの杖','呪界の神杖'],
 light_atk:['聖剣','光輝の聖剣','天界の大聖剣'],light_tank:['聖なる盾','加護の盾','天使の大盾'],light_buff:['祝福の杖','天翼の杖','熾天使の神杖']
};
const WMV={
 atk:{fire:['炎斬り','煉獄斬'],water:['水流突き','大渦の槍'],grass:['蔦の矢','世界樹の矢'],dark:['影斬り','虚無斬'],light:['聖斬','天裁の一閃']},
 tank:{fire:['溶岩のかべ','火山の大盾'],water:['潮のかべ','深海の大盾'],grass:['大樹のかべ','世界樹の大盾'],dark:['呪いのかべ','深淵の大盾'],light:['聖なるかべ','天使の大盾']},
 buff:{fire:['業火のちから','獄炎の儀式'],water:['潮流のちから','大海の儀式'],grass:['生命のちから','世界樹の儀式'],dark:['呪縛のちから','呪界の儀式'],light:['祝福のちから','天空の儀式']}
};
const ITEMS=[
 {id:'p1',n:'おやつ',price:10,exp:20,kind:'pet'},{id:'p2',n:'ごちそう',price:50,exp:120,kind:'pet'},{id:'p3',n:'とくせいフード',price:200,exp:600,kind:'pet'},
 {id:'w1',n:'みがき粉',price:10,exp:20,kind:'weapon'},{id:'w2',n:'はがね',price:50,exp:120,kind:'weapon'},{id:'w3',n:'神鋼',price:200,exp:600,kind:'weapon'},
 {id:'p4',n:'ごくじょうフード',price:0,exp:3000,kind:'pet',rare:true},{id:'w4',n:'ごくじょう鋼',price:0,exp:3000,kind:'weapon',rare:true},
 {id:'kira',n:'キラ化チケット',price:0,exp:0,kind:'kira',rare:true}
];
const ITEM_BY=Object.fromEntries(ITEMS.map(x=>[x.id,x]));
const itemCount=id=>((game.items||{})[id])||0;
// 育成素材を使う(kind: 'pet' か 'weapon')。使えたら個数を返す
function useItemOn(kind,targetId,itemId,n){
  const it=ITEM_BY[itemId];if(!it||it.kind!==kind)return 0;
  const use=Math.min(n,itemCount(itemId));
  if(use<1)return 0;
  game.items[itemId]-=use;
  if(kind==='pet')petGain(it.exp*use,targetId,true);
  else weaponGain(it.exp*use,targetId);
  saveGame();
  return use;
}
// キラ化(色違い): 全ステータス +20%
function useKira(kind,targetId){
  const P=PS(),t=kind==='pet'?P.own[targetId]:P.weapons[targetId];
  if(!t||t.shiny||itemCount('kira')<1)return false;
  game.items.kira--;t.shiny=true;saveGame();celebrate();
  return true;
}
function buyPack(itemId,n){
  const it=ITEM_BY[itemId];if(!it)return false;
  const cost=n===10?it.price*9:it.price*n;
  if((game.coins||0)<cost){toast('コインが足りません','dm');return false}
  game.coins-=cost;game.items=game.items||{};game.items[itemId]=(game.items[itemId]||0)+n;
  saveGame();
  return true;
}
const itemRows=(kind,maxed)=>ITEMS.filter(x=>x.kind===kind&&(!x.rare||itemCount(x.id)>0)).map(it=>{
  const n=itemCount(it.id);
  return`<div><div style="flex:1"><b>${esc(it.n)}</b>${it.rare?' <span class="gtag">レア</span>':''}<br><span>EXP +${it.exp}　もっている ${n}個</span></div><div class="shop-act"><button type="button" data-use="${it.id}" data-n="1"${maxed||n<1?' disabled':''}>1個</button><button type="button" data-use="${it.id}" data-n="5"${maxed||n<1?' disabled':''}>5個</button></div></div>`;
}).join('');

const RAR=[null,{n:'★',refund:20},{n:'★★',refund:50},{n:'★★★',refund:120},{n:'★★★★',refund:300}];
const DK={1:'e',2:'j',3:'l',4:'sh',5:'s',6:'dx',7:'s2'};
const QNAME={e:'英→日（4択）',j:'日→英（4択）',l:'リスニング',sh:'スペル（ヒントあり）',s:'スペル入力',dx:'リスニング書き取り（20秒）',s2:'2語スペル（40秒）'};
const dots=d=>'●'.repeat(d)+'○'.repeat(Math.max(0,5-d));
const GACHA_COST=100,MAXLV=60;

function PS(){
  game.pets=game.pets||{};
  const P=game.pets;
  P.own=P.own||{};P.active=P.active||'';P.pity=P.pity||0;P.dex=P.dex||{};P.wins=P.wins||0;P.free=!!P.free;P.cfg=P.cfg||{diff:1,block:true};P.weapons=P.weapons||{};P.wdex=P.wdex||{};P.bc=P.bc||0;game.items=game.items||{};
  // 旧バージョン(絵文字ペット)のデータを、新ペットに引き継ぐ
  const olds=Object.keys(P.own).filter(id=>!PETS_BY[id]);
  if(olds.length){
    olds.forEach(oid=>{
      const o=P.own[oid];delete P.own[oid];
      const r=OLD_R[oid]||1;
      const pool0=PETS.filter(s=>s.r0===r),pool=pool0.length?pool0:PETS;
      const free=pool.filter(s=>!P.own[s.id]);
      const tgt=(free.length?free:pool)[0];
      const cur=P.own[tgt.id];
      if(!cur)P.own[tgt.id]={id:tgt.id,lv:o.lv||1,xp:o.xp||0,dup:o.dup||0,form:Math.min(o.form||0,formOf(o.lv||1))};
      else cur.dup=Math.min(5,(cur.dup||0)+1+(o.dup||0));
      if(P.active===oid)P.active=tgt.id;
    });
    P.dex=Object.fromEntries(Object.keys(P.own).map(id=>[id,1]));
    if(!P.own[P.active])P.active=Object.keys(P.own)[0]||'';
    saveGame();
  }
  Object.keys(P.dex).forEach(id=>{if(!PETS_BY[id])delete P.dex[id]});
  // 武器のそうび: キャラと武器を自由に組み合わせられる(キャラID→武器ID)
  if(!P.eqmap){P.eqmap={};Object.keys(P.weapons).forEach(wid=>{if(P.own[wid]&&P.weapons[wid].eq!==false)P.eqmap[wid]=wid})}
  Object.keys(P.eqmap).forEach(pid=>{if(!P.own[pid]||!P.weapons[P.eqmap[pid]])delete P.eqmap[pid]});
  return P;
}
function weaponOf(petId){const P=PS(),wid=P.eqmap[petId];return wid&&P.weapons[wid]?P.weapons[wid]:null}
function holderOf(wid){const P=PS();for(const pid in P.eqmap)if(P.eqmap[pid]===wid&&P.own[pid])return pid;return null}
function equipWeapon(petId,wid){
  const P=PS();
  if(wid){const h=holderOf(wid);if(h)delete P.eqmap[h];P.eqmap[petId]=wid}
  else delete P.eqmap[petId];
  saveGame();
}
// 新しく手に入れたキャラ・武器で、同じ種類どうしの空きがあれば自動でそうびする
function autoEquip(){
  const P=PS();
  Object.keys(P.own).forEach(pid=>{
    if(P.eqmap[pid]&&P.weapons[P.eqmap[pid]])return;
    if(P.weapons[pid]&&!holderOf(pid))P.eqmap[pid]=pid;
  });
}
const petNeed=lv=>20+8*lv;
const formOf=lv=>lv>=36?2:lv>=16?1:0;
const petName=p=>PETS_BY[p.id].f[p.form];
const petCanEvolve=p=>p.id!=='niji'&&formOf(p.lv)>p.form;
function petStat(p){
  const sp=PETS_BY[p.id],m=RMUL[sp.role];
  const fm=[1,1.22,1.5][p.form],dm=1+0.08*(p.dup||0),sh=p.shiny?1.2:1;
  return{
    hp:Math.floor((40+5.5*p.lv)*m[0]*fm*dm*sh),
    atk:Math.floor((8.5+1.7*p.lv)*m[1]*fm*dm*sh),
    def:Math.floor((6+1.2*p.lv)*m[2]*fm*dm*sh)
  };
}
const weaponCanEvolve=w=>formOf(w.lv)>w.form;
function weaponStat(wp,spW,spPet){
  if(!wp)return null;
  const fm=[1,1.3,1.7][wp.form],dm=1+0.1*(wp.dup||0),sh=wp.shiny?1.2:1;
  // キャラと同じタイプ・同じ役割なら ボーナス +10%ずつ
  const match=spPet?(spPet.t===spW.t?1.1:1)*(spPet.role===spW.role?1.1:1):1;
  const base=(6+1.2*wp.lv)*fm*dm*sh*match,R=spW.role;
  if(R==='atk')return{atk:base,def:0,hp:0,crit:0.04*(wp.form+1),pot:0,turns:0,heal:0};
  if(R==='tank')return{atk:0,def:base*0.9,hp:base*4.5,crit:0,pot:0,turns:0,heal:0};
  return{atk:base*0.5,def:base*0.5,hp:0,crit:0,pot:0.1*(wp.form+1),turns:wp.form,heal:0.05*(wp.form+1)};
}
function petStatTotal(p){
  const st=petStat(p),wp=weaponOf(p.id);
  const ws=wp?weaponStat(wp,PETS_BY[wp.id],PETS_BY[p.id]):null;
  if(!ws)return st;
  return{hp:st.hp+Math.round(ws.hp),atk:st.atk+Math.round(ws.atk),def:st.def+Math.round(ws.def)};
}
function weaponSprite(id,form,size,dup,shiny){
  const sp=PETS_BY[id],c=PTYPES[sp.t][2],col=sp.col+form;
  return`<span class="petbox f${form}${shiny?' shiny':''}" style="--pc:${c}"><span class="pspr wspr" style="--s:${size}px;background-position:${col/8*100}% ${sp.row/4*100}%"></span>${(dup||0)>=5?'<span class="crown">👑</span>':''}${shiny?'<span class="kira">✨</span>':''}</span>`;
}
function weaponGain(n,id){
  const wp=PS().weapons[id];
  if(!wp||!(n>0))return null;
  const from=wp.lv;
  if(wp.lv<MAXLV){
    wp.xp+=n;
    while(wp.lv<MAXLV&&wp.xp>=petNeed(wp.lv)){wp.xp-=petNeed(wp.lv);wp.lv++}
    if(wp.lv>=MAXLV)wp.xp=0;
  }
  if(wp.lv>from){
    toast(WNAMES[id][wp.form]+' が Lv.'+wp.lv+' に なった！','lv');
    if(weaponCanEvolve(wp))toast(WNAMES[id][wp.form]+' は しんか できる！','ach');
  }
  saveGame();
  return{from,to:wp.lv};
}
function weaponEvolve(id){
  const wp=PS().weapons[id];if(!wp||!weaponCanEvolve(wp))return;
  const old=wp.form,oldName=WNAMES[id][old];
  wp.form++;saveGame();
  const sp=PETS_BY[id];
  const got=weaponMoves(sp).filter(m=>m.wf===wp.form);
  celebrate();achCheck();
  app.innerHTML=`<h1>武器が しんか！</h1>
  <div class="evo"><div>${weaponSprite(id,old,130,wp.dup)}</div><div class="evo-arrow">▶</div><div class="evo-new">${weaponSprite(id,wp.form,150,wp.dup)}</div></div>
  <p style="text-align:center"><b>${esc(oldName)}</b> は <b>${esc(WNAMES[id][wp.form])}</b> に しんかした！</p>
  <p style="text-align:center;color:var(--sub)">ボーナスが 大きく アップ${got.length?'　新しい わざ: '+got.map(m=>esc(m.n)).join('、'):''}</p>
  <div class="row"><button class="main" id="evb">武器を見る</button></div>`;
  document.getElementById('evb').onclick=()=>weaponDetail(id);
}
function weaponBonusText(wp,spW,spPet){
  const ws=weaponStat(wp,spW,spPet);
  if(spW.role==='atk')return`こうげき +${Math.round(ws.atk)}　きゅうしょ率 +${Math.round(ws.crit*100)}%`;
  if(spW.role==='tank')return`ぼうぎょ +${Math.round(ws.def)}　HP +${Math.round(ws.hp)}`;
  return`こうげき・ぼうぎょ +${Math.round(ws.atk)}　バフ・デバフ効果 +${Math.round(ws.pot*100)}%　持続 +${ws.turns}ターン　かいふく +${Math.round(ws.heal*100)}%`;
}
function weaponDetail(id){
  const P=PS(),wp=P.weapons[id];if(!wp)return petHub('weapon');
  const sp=PETS_BY[id],need=petNeed(wp.lv),maxed=wp.lv>=MAXLV;
  const pct=maxed?100:Math.round(wp.xp/need*100);
  const nextEvo=wp.form<2?(wp.form===0?16:36):0;
  const hid=holderOf(id),holder=hid?P.own[hid]:null,kira=itemCount('kira');
  const hsel=`<select id="wdhold"><option value="">（だれにも そうびしない）</option>${Object.values(P.own).map(p=>{const ps=PETS_BY[p.id];const mt=(ps.t===sp.t?'◎タイプ一致 ':'')+(ps.role===sp.role?'◎役割一致':'');return`<option value="${p.id}"${hid===p.id?' selected':''}>${esc(petName(p))}　Lv.${p.lv}　${esc(PTYPES[ps.t][0])}・${esc(ROLES[ps.role][0])}　${mt}</option>`}).join('')}</select>`;
  app.innerHTML=`<div class="head"><span>${esc(WNAMES[id][wp.form])}</span><button id="wdback">戻る</button></div>
  <div style="text-align:center;margin:6px 0">${weaponSprite(id,wp.form,170,wp.dup,wp.shiny)}</div>
  <div style="text-align:center"><b style="font-size:22px">${esc(WNAMES[id][wp.form])}${wp.shiny?' ✨キラ':''}</b>　<span class="rar">${starsF(wp.form)}</span><br>${typeChip(sp.t)} ${roleChip(sp.role)}<br><span class="lvsub">${WNAMES[id].map((n,i)=>i===wp.form?'<b>'+esc(n)+'</b>':'<span style="opacity:.5">'+esc(n)+'</span>').join(' ▶ ')}</span></div>
  <div class="lvbox" style="margin-top:10px"><div><b>Lv.${wp.lv}</b>${maxed?'　MAX':'　あと '+(need-wp.xp)+' EXP'}<span style="float:right">凸 ${stars(wp.dup)}</span></div><div class="lvbar"><i style="width:${pct}%"></i></div><div class="lvsub">${esc(weaponBonusText(wp,sp,holder?PETS_BY[holder.id]:null))}</div></div>
  ${weaponCanEvolve(wp)?'<div class="row"><button class="main" id="wdevo">武器を しんかさせる！（★が ふえる）</button></div>':(nextEvo?`<p class="lvsub">Lv.${nextEvo} で しんか できます（★が ふえます）</p>`:'<p class="lvsub">さいしゅう しんかを おえています（★★★）</p>')}
  ${kira>0&&!wp.shiny?`<div class="row"><button type="button" id="wdkira">キラ化チケットを つかう（もっている ${kira}）</button></div>`:''}
  <p class="lvsub">凸の こうか: ボーナス +10%/凸（5で 覚醒👑）。同じ武器が ガチャで 出ると 凸が 上がります。</p>
  <h2>そうびする キャラ</h2>
  <label for="wdhold">好きな キャラに つけられます（◎ は タイプ・役割が 同じで ボーナス）</label>${hsel}
  <p class="lvsub">そうびした キャラは、この武器の わざ（${esc(PTYPES[sp.t][0])}タイプ・${esc(ROLES[sp.role][0])}）が つかえます。</p>
  <h2>この武器で 覚える わざ</h2>
  <div class="list">${weaponMoves(sp).map(m=>`<div style="${wp.form>=m.wf?'':'opacity:.45'}"><div style="flex:1"><b>${PTYPES[m.t][1]} ${esc(m.n)}</b><br><span>${mvKind(m)}　むずかしさ ${dots(m.d)}　${QNAME[DK[m.d]]}　PP ${m.pp}${wp.form>=m.wf?'':'　／　武器が 第'+(m.wf+1)+'形態で 習得'}</span></div></div>`).join('')}</div>
  <h2>きたえる ざいりょう</h2>
  <div class="list">${itemRows('weapon',maxed)}</div>
  <div class="row"><button type="button" id="wdshop">ショップで ざいりょうを 買う</button></div>
  <p class="lvsub">武器は、そうびしている キャラが 経験値を もらうと いっしょに 育ちます。</p>`;
  document.getElementById('wdback').onclick=()=>petHub('weapon');
  const ev=document.getElementById('wdevo');if(ev)ev.onclick=()=>weaponEvolve(id);
  const wk=document.getElementById('wdkira');if(wk)wk.onclick=()=>{if(useKira('weapon',id))weaponDetail(id)};
  document.getElementById('wdhold').onchange=e=>{
    if(e.target.value)equipWeapon(e.target.value,id);
    else if(hid)equipWeapon(hid,null);
    weaponDetail(id);
  };
  document.getElementById('wdshop').onclick=()=>shopView('item');
  app.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{
    if(!useItemOn('weapon',id,b.dataset.use,+b.dataset.n)){toast('ざいりょうが ありません','dm');return}
    playSnd('ok');weaponDetail(id);
  });
}

// むずかしさ d(1-5)は、威力が高いほど大きい。DK[d]がタスクの種類
function weaponMoves(sp){
  const T=sp.t,R=sp.role,n=WMV[R][T];
  const M=(id,name,pow,d,pp,k,wf,x)=>Object.assign({id,n:name,t:T,pow,d,pp,k,lv:0,src:'weapon',wf},x||{});
  if(R==='atk')return[M('w1',n[0],100,4,5,'atk',1),M('w2',n[1],160,5,2,'atk',2)];
  if(R==='tank')return[M('w1',n[0],0,2,4,'guard',1,{g:0.85}),M('w2',n[1],0,3,3,'multi',2,{fx:[{who:'me',stat:'def',v:1.8,turns:4}],g:0.5,label:'ぼうぎょ大UP＋まもり'})];
  return[M('w1',n[0],0,3,4,'multi',1,{fx:[{who:'me',stat:'atk',v:1.3,turns:3},{who:'me',stat:'def',v:1.3,turns:3}],label:'こうげき・ぼうぎょUP'}),
         M('w2',n[1],0,4,3,'multi',2,{fx:[{who:'me',stat:'atk',v:1.6,turns:4},{who:'en',stat:'atk',v:0.6,turns:4},{who:'en',stat:'def',v:0.7,turns:4}],label:'じぶんUP＋あいてDOWN'})];
}
function nijiMoves(p,noW){
  const M=(id,n,pow,d,pp,k,x)=>Object.assign({id,n,t:'rainbow',pow,d,pp,k,lv:1,have:true},x||{});
  const out=[
    M('n1','にじいろスパーク',130,6,9999,'atk'),
    M('n2','うさぎのおまじない',0,6,5,'multi',{fx:[{who:'me',stat:'atk',v:1.6,turns:4},{who:'me',stat:'def',v:1.6,turns:4},{who:'en',stat:'atk',v:0.6,turns:4}],heal:0.3,label:'じぶんUP＋あいてDOWN'}),
    M('n3','ハートのバリア',0,6,6,'guard',{g:0.9,heal:0.15}),
    M('n4','ゆめのつづき',260,7,2,'atk')
  ];
  if(!noW){const wp=weaponOf(p.id);if(wp)weaponMoves(PETS_BY[wp.id]).forEach(m=>out.push({...m,have:wp.form>=m.wf}))}
  return out;
}
function petMoves(p,noW){
  if(p.id==='niji')return nijiMoves(p,noW);
  const sp=PETS_BY[p.id],T=sp.t,R=sp.role,tm=TMOVES[T],pp=(p.dup||0)>=2?2:0;
  const M=(id,n,t,pow,d,ppb,k,lv,x)=>Object.assign({id,n,t,pow,d,pp:ppb+pp,k,lv},x||{});
  const L=[M('tackle','たいあたり','normal',45,1,99,'atk',1)];
  if(R==='atk'){
    L.push(M('t1',tm[0],T,55,2,12,'atk',1),M('heal','いやしのいのり','light',0,1,4,'heal',8),M('t2',tm[1],T,85,3,8,'atk',12),
      M('focus','きあいだめ','normal',0,2,4,'buff',18,{stat:'atk',v:1.35,turns:3}),M('sp',sp.sp,T,105,4,5,'atk',22),M('ult',sp.ult,T,150,5,2,'atk',36,{form:2}));
  }else if(R==='tank'){
    L.push(M('t1',tm[0],T,50,2,12,'atk',1),M('guard','まもりのかまえ','normal',0,1,5,'guard',5),M('heal','いやしのいのり','light',0,1,5,'heal',8),M('t2',tm[1],T,70,3,8,'atk',12),
      M('harden','てっぺき','normal',0,2,4,'buff',16,{stat:'def',v:1.5,turns:3}),M('sp',sp.sp,T,90,4,5,'atk',22),M('ult',sp.ult,T,125,5,2,'atk',36,{form:2}));
  }else{
    L.push(M('t1',tm[0],T,55,2,12,'atk',1),M('power','ちからのうた','normal',0,2,4,'buff',5,{stat:'atk',v:1.4,turns:3}),M('scare','おびえさせる','dark',0,2,4,'debuff',9,{stat:'atk',v:0.7,turns:3}),
      M('t2',tm[1],T,75,3,8,'atk',12),M('heal','いやしのいのり','light',0,1,4,'heal',14),M('break','ぼうぎょくずし','dark',0,3,4,'debuff',16,{stat:'def',v:0.65,turns:3}),
      M('sp',sp.sp,T,95,4,5,'atk',22),M('ult',sp.ult,T,130,5,2,'atk',36,{form:2}));
  }
  const out=L.map(m=>({...m,have:p.lv>=m.lv&&(!m.form||p.form>=m.form)}));
  if(noW)return out;
  // 装備した武器が進化すると、武器ごとの専用技を覚える
  const wp=weaponOf(p.id);
  if(wp)weaponMoves(PETS_BY[wp.id]).forEach(m=>out.push({...m,pp:m.pp+pp,have:wp.form>=m.wf}));
  return out;
}
const mvKindBase=m=>m.k==='atk'?'威力'+m.pow:m.k==='heal'?'かいふく':m.k==='guard'?'ぼうぎょ'+(m.g?'（'+Math.round(m.g*100)+'%カット）':''):m.k==='multi'?m.label:m.k==='buff'?(m.stat==='atk'?'こうげきUP':'ぼうぎょUP'):(m.stat==='atk'?'あいてのこうげきDOWN':'あいてのぼうぎょDOWN');
const mvKind=m=>mvKindBase(m)+(m.heal?'＋かいふく':'');
function typeChip(t){const x=PTYPES[t];return`<span class="tchip" style="background:${x[2]}">${x[1]}${x[0]}</span>`}
function roleChip(r){const x=ROLES[r];return`<span class="tchip" style="background:#5b6b7a">${x[1]}${x[0]}</span>`}
function petSprite(id,form,size,dup,shiny,expr){
  const sp=PETS_BY[id],c=PTYPES[sp.t][2];
  if(sp.img){
    const i=CEX[expr||'normal']||0;
    return`<span class="petbox f2${shiny?' shiny':''}" style="--pc:${c}"><span class="pspr chara" style="--s:${size}px;background-position:${(i%3)*50}% ${Math.floor(i/3)*50}%"></span>${shiny?'<span class="kira">✨</span>':''}</span>`;
  }
  const col=sp.col+form;
  return`<span class="petbox f${form}${shiny?' shiny':''}" style="--pc:${c}"><span class="pspr" style="--s:${size}px;background-position:${col/8*100}% ${sp.row/4*100}%"></span>${(dup||0)>=5?'<span class="crown">👑</span>':''}${shiny?'<span class="kira">✨</span>':''}</span>`;
}
const stars=d=>'★'.repeat(d||0)+'☆'.repeat(5-(d||0));

/* ---- 経験値・進化 ---- */
function petGain(n,id,noW){
  const P=PS();id=id||P.active;const p=P.own[id];
  if(!p||!(n>0))return null;
  const info={lvUp:0,from:p.lv};
  if(p.lv<MAXLV){
    p.xp+=n;
    while(p.lv<MAXLV&&p.xp>=petNeed(p.lv)){p.xp-=petNeed(p.lv);p.lv++;info.lvUp++}
    if(p.lv>=MAXLV)p.xp=0;
  }
  if(info.lvUp){
    toast(petName(p)+' が Lv.'+p.lv+' に なった！','lv');
    if(petCanEvolve(p))toast(petName(p)+' は しんか できる！','ach');
  }
  if(!noW){const wp=weaponOf(id);if(wp)weaponGain(Math.max(1,Math.round(n/2)),wp.id)}
  saveGame();
  return info;
}
function petEvolve(id){
  const p=PS().own[id];if(!p||!petCanEvolve(p))return;
  const old=p.form,oldName=petName(p),before=petMoves({...p,form:old});
  p.form++;saveGame();
  const newName=petName(p);
  const gained=petMoves(p).filter(m=>m.have&&!before.find(o=>o.id===m.id&&o.have));
  celebrate();achCheck();
  app.innerHTML=`<h1>しんか！</h1>
  <div class="evo"><div>${petSprite(id,old,130,p.dup)}</div><div class="evo-arrow">▶</div><div class="evo-new">${petSprite(id,p.form,150,p.dup)}</div></div>
  <p style="text-align:center"><b>${esc(oldName)}</b> は <b>${esc(newName)}</b> に しんかした！</p>
  <p style="text-align:center;color:var(--sub)">ステータスが 大きく アップ${gained.length?'　新しい わざ: '+gained.map(m=>esc(m.n)).join('、'):''}</p>
  <div class="row"><button class="main" id="evb">ペットを見る</button></div>`;
  document.getElementById('evb').onclick=()=>petDetail(id);
}

/* ---- ガチャ ---- */
const GACHA_RARE=0.06,GACHA_PITY=60,GACHA_REFUND=30;
function gachaOnce(){
  const P=PS();P.pity=(P.pity||0)+1;
  game.items=game.items||{};
  if(P.pity>=GACHA_PITY||Math.random()<GACHA_RARE){
    P.pity=0;
    const x=Math.random(),id=x<0.4?'kira':x<0.7?'p4':'w4';
    game.items[id]=(game.items[id]||0)+1;
    return{kind:'rare',item:id,isNew:false,dup:0,refund:0};
  }
  const sp=PETS[Math.floor(Math.random()*PETS.length)];
  const kind=Math.random()<0.5?'pet':'weapon';
  const store=kind==='pet'?P.own:P.weapons;
  const res={sp,kind,isNew:false,dup:0,refund:0},own=store[sp.id];
  if(!own){
    store[sp.id]=kind==='pet'?{id:sp.id,lv:1,xp:0,dup:0,form:0}:{id:sp.id,lv:1,xp:0,dup:0,form:0};
    res.isNew=true;
    if(kind==='pet'&&!P.active)P.active=sp.id;
  }else if(own.dup<5){own.dup++;res.dup=own.dup}
  else{res.refund=GACHA_REFUND;game.coins=(game.coins||0)+res.refund}
  if(kind==='pet')P.dex[sp.id]=1;else P.wdex[sp.id]=1;
  autoEquip();
  return res;
}
function gachaRun(n){
  const P=PS();
  const cost=n===1?(P.free?GACHA_COST:0):GACHA_COST*10;
  if((game.coins||0)<cost){toast('コインが足りません','dm');return}
  game.coins=(game.coins||0)-cost;
  if(n===1&&!P.free)P.free=true;
  const out=[];
  for(let i=0;i<n;i++)out.push(gachaOnce());
  saveGame();achCheck();
  app.innerHTML=`<div class="head"><span>ガチャ</span></div><div class="egg shake">🥚</div><p style="text-align:center;color:var(--sub)">なにが でるかな…</p>`;
  playSnd('cb');
  setTimeout(()=>gachaResult(out),1100);
}
function gachaResult(list){
  const rare=list.some(o=>o.kind==='rare');
  if(rare)celebrate();else playSnd('ok');
  const P=PS();
  app.innerHTML=`<div class="head"><span>ガチャ結果　コイン <b>${game.coins||0}</b></span><button id="gback">戻る</button></div>
  <div class="gres">${list.map(o=>{
    if(o.kind==='rare')return`<div class="gcard r4"><span style="font-size:60px;line-height:1.3">✨</span><b>${esc(ITEM_BY[o.item].n)}</b><span class="rar">RARE!</span><span class="gtag">+1</span></div>`;
    const wp=o.kind==='weapon';
    return`<div class="gcard r1">${wp?weaponSprite(o.sp.id,0,92):petSprite(o.sp.id,0,92)}<b>${esc(wp?WNAMES[o.sp.id][0]:o.sp.f[0])}</b><span class="rar">★</span><span><span class="tchip" style="background:${wp?'#8a6d3b':'#3b7a8a'}">${wp?'武器':'キャラ'}</span> ${typeChip(o.sp.t)}</span><span class="gtag">${o.isNew?'NEW!':o.dup?'凸'+o.dup+'！':'かけら +'+o.refund+'コイン'}</span></div>`;
  }).join('')}</div>
  <div class="row"><button class="main" id="g1b">${P.free?'もう1回（'+GACHA_COST+'）':'もう1回（無料）'}</button><button class="main" id="g10b">10連（${GACHA_COST*10}）</button></div>`;
  document.getElementById('gback').onclick=()=>petHub('gacha');
  document.getElementById('g1b').onclick=()=>gachaRun(1);
  document.getElementById('g10b').onclick=()=>gachaRun(10);
}

/* ---- ハブ(育成・ガチャ・バトル・図鑑) ---- */
let PBP=[];
function petHub(tab,pool){
  if(pool&&pool.length)PBP=pool;
  const P=PS(),have=Object.keys(P.own).length;
  tab=['grow','weapon','gacha','battle','dex'].includes(tab)?tab:(have?'grow':'gacha');
  const tabs=[['grow','育成'],['weapon','武器'],['gacha','ガチャ'],['battle','バトル'],['dex','図鑑']];
  let body='';
  if(tab==='grow'){
    body=have?`<div class="shop-grid">${Object.values(P.own).map(p=>{
      const sp=PETS_BY[p.id],wp=weaponOf(p.id);
      return`<div class="shop-card pcard${P.active===p.id?' cur':''}" data-pd="${p.id}" style="align-items:center;cursor:pointer">${petSprite(p.id,p.form,104,p.dup,p.shiny)}<b>${esc(petName(p))}${p.shiny?' ✨':''}</b><span class="rar">${starsF(p.form)}</span><span class="lvsub">Lv.${p.lv}　凸 ${stars(p.dup)}</span><span>${typeChip(sp.t)} ${roleChip(sp.role)}</span>${wp?`<span class="lvsub">武器: ${esc(WNAMES[wp.id][wp.form])}</span>`:''}${petCanEvolve(p)?'<span class="gtag">しんか できる！</span>':''}${P.active===p.id?'<span class="lvsub">あいぼう</span>':''}</div>`;
    }).join('')}</div>`:'<p style="color:var(--sub)">まだ ペットがいません。「ガチャ」で なかまを むかえよう。</p>';
  }else if(tab==='weapon'){
    body=`<p class="lvsub">武器は、どのキャラにも そうびできます（ほかのタイプ・役割の わざも つかえます）。同じタイプ・同じ役割だと ボーナスです。（持っている武器 ${Object.keys(P.weapons).length} / ${PETS.length}）</p><div class="shop-grid">${PETS.map(sp=>{
      const w=P.weapons[sp.id];
      if(!w)return`<div class="shop-card" style="align-items:center"><span class="petbox"><span class="pspr unk" style="--s:96px"></span></span><b>？？？</b><span class="lvsub">${esc(sp.name)} 系の武器</span></div>`;
      const h=holderOf(sp.id);
      return`<div class="shop-card pcard" data-wd="${sp.id}" style="align-items:center;cursor:pointer">${weaponSprite(sp.id,w.form,96,w.dup,w.shiny)}<b>${esc(WNAMES[sp.id][w.form])}${w.shiny?' ✨':''}</b><span class="rar">${starsF(w.form)}</span><span class="lvsub">Lv.${w.lv}　凸 ${stars(w.dup)}</span><span>${typeChip(sp.t)} ${roleChip(sp.role)}</span><span class="lvsub">${h?'そうび: '+esc(petName(P.own[h])):'そうびなし'}</span>${weaponCanEvolve(w)?'<span class="gtag">しんか できる！</span>':''}</div>`;
    }).join('')}</div>`;
  }else if(tab==='gacha'){
    body=`<div class="egg">🥚</div>
    <p style="text-align:center">所持コイン <b>${game.coins||0}</b></p>
    <p class="lvsub" style="text-align:center">1回 ${GACHA_COST}コイン。<b>キャラ 約47% ／ 武器 約47% ／ レア景品 6%</b>。キャラも武器も 出るのは 第1形態（★）です。育てて しんかすると ★が 増えます。</p>
    <p class="lvsub" style="text-align:center">レア景品: キラ化チケット（全ステータス+20%・色違い）／ ごくじょうフード／ ごくじょう鋼。${GACHA_PITY}回のうちに かならず 1つ 出ます（あと最大 ${GACHA_PITY-P.pity}回）。</p>
    <div class="row"><button class="main" id="g1">${P.free?'1回（'+GACHA_COST+'）':'初回 無料 1回'}</button><button class="main" id="g10">10連（${GACHA_COST*10}）</button></div>
    <p class="lvsub" style="margin-top:12px">同じキャラ・同じ武器が出ると「凸」が上がります（最大5）。凸が最大のあとは、かけらが ${GACHA_REFUND}コインに変わります。</p>`;
  }else if(tab==='battle'){
    body=have?'<div id="pbprep"></div>':'<p style="color:var(--sub)">バトルには ペットが必要です。「ガチャ」で なかまを むかえよう。</p>';
  }else{
    body=`<p class="lvsub">キャラ 発見 ${Object.keys(P.dex).length} / ${PETS.length}　　バトル勝利 ${P.wins}回</p><div class="shop-grid">${PETS.map(sp=>{
      const seen=P.dex[sp.id],own=P.own[sp.id];
      return`<div class="shop-card" style="align-items:center">${seen?petSprite(sp.id,own?own.form:0,96,own?own.dup:0,own&&own.shiny):'<span class="petbox"><span class="pspr unk" style="--s:96px"></span></span>'}<b>${seen?esc(sp.name):'？？？'}</b>${seen?`<span class="rar">${starsF(own?own.form:0)}</span><span>${typeChip(sp.t)} ${roleChip(sp.role)}</span>`:''}${own?`<span class="lvsub">${sp.f.join(' ▶ ')}</span>`:''}</div>`;
    }).join('')}</div>`;
  }
  app.innerHTML=`<div class="head"><span>ペット　コイン <b>${game.coins||0}</b></span><button onclick="home()">戻る</button></div>
  <div class="shop-tabs">${tabs.map(([k,n])=>`<button type="button" data-tab="${k}" class="${k===tab?'cur':''}">${n}</button>`).join('')}</div>
  ${body}`;
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>petHub(b.dataset.tab));
  app.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>petDetail(b.dataset.pd));
  app.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>weaponDetail(b.dataset.wd));
  if(tab==='gacha'){document.getElementById('g1').onclick=()=>gachaRun(1);document.getElementById('g10').onclick=()=>gachaRun(10)}
  if(tab==='battle'&&have)pbPrep();
}

function petDetail(id){
  const P=PS(),p=P.own[id];if(!p)return petHub('grow');
  const sp=PETS_BY[id],st=petStatTotal(p),mv=petMoves(p),need=petNeed(p.lv);
  const canEvo=petCanEvolve(p),maxed=p.lv>=MAXLV;
  const pct=maxed?100:Math.round(p.xp/need*100);
  const nextEvo=sp.hidden?0:(p.form<2?(p.form===0?16:36):0);
  const wp=weaponOf(id),kira=itemCount('kira');
  const wsel=`<select id="pdwsel"><option value="">（そうびしない）</option>${Object.values(P.weapons).map(w=>{const h=holderOf(w.id),ws=PETS_BY[w.id];return`<option value="${w.id}"${wp&&wp.id===w.id?' selected':''}>${esc(WNAMES[w.id][w.form])}　Lv.${w.lv}　${esc(PTYPES[ws.t][0])}・${esc(ROLES[ws.role][0])}${h&&h!==id?'（'+esc(petName(P.own[h]))+' がそうび中）':''}</option>`}).join('')}</select>`;
  app.innerHTML=`<div class="head"><span>${esc(petName(p))}</span><button id="pdback">戻る</button></div>
  <div style="text-align:center;margin:6px 0">${petSprite(id,p.form,170,p.dup,p.shiny)}</div>
  <div style="text-align:center"><b style="font-size:22px">${esc(petName(p))}${p.shiny?' ✨キラ':''}</b>　<span class="rar">${starsF(p.form)}</span><br>${typeChip(sp.t)} ${roleChip(sp.role)}<br><span class="lvsub">${(sp.hidden?[sp.f[0]]:sp.f).map((f,i)=>i===p.form?'<b>'+esc(f)+'</b>':'<span style="opacity:.5">'+esc(f)+'</span>').join(' ▶ ')}</span></div>
  <div class="lvbox" style="margin-top:10px"><div><b>Lv.${p.lv}</b>${maxed?'　MAX':'　あと '+(need-p.xp)+' EXP'}<span style="float:right">凸 ${stars(p.dup)}</span></div><div class="lvbar"><i style="width:${pct}%"></i></div><div class="lvsub">HP ${st.hp}　こうげき ${st.atk}　ぼうぎょ ${st.def}${wp?'（武器のボーナスこみ）':''}</div></div>
  ${canEvo?'<div class="row"><button class="main" id="pdevo">しんかさせる！（★が ふえる）</button></div>':(nextEvo?`<p class="lvsub">Lv.${nextEvo} で しんか できます（★が ふえます）</p>`:(sp.hidden?'<p class="lvsub">ひみつの なかま。しんかは しません（さいきょう）</p>':'<p class="lvsub">さいしゅう しんかを おえています（★★★）</p>'))}
  ${kira>0&&!p.shiny?`<div class="row"><button type="button" id="pdkira">キラ化チケットを つかう（もっている ${kira}）</button></div>`:''}
  <p class="lvsub">凸の こうか: 全ステータス +8%/凸　凸2: わざのPP +2　凸4: きゅうしょ(15%)　凸5: 覚醒（👑）</p>
  <h2>そうびの 武器</h2>
  ${wp?`<div class="lvbox" style="display:flex;gap:12px;align-items:center;cursor:pointer" id="pdw">${weaponSprite(wp.id,wp.form,76,wp.dup,wp.shiny)}<div style="flex:1"><b>${esc(WNAMES[wp.id][wp.form])}</b>　Lv.${wp.lv}　${starsF(wp.form)}<div class="lvsub">${esc(weaponBonusText(wp,PETS_BY[wp.id],sp))}</div></div><span class="lvsub">くわしく ▶</span></div>`:'<p class="lvsub">いま 武器は そうびしていません。</p>'}
  <label for="pdwsel">武器を えらぶ（どの武器でも そうびできます）</label>${wsel}
  <p class="lvsub">ほかの タイプ・役割の 武器でも、その武器の わざ（${wp?esc(PTYPES[PETS_BY[wp.id].t][0])+'の わざ など':'魔法・技'}）が つかえるように なります。同じタイプ・同じ役割だと ボーナス ×1.1 ずつ。</p>
  <h2>わざ</h2>
  <p class="lvsub">こうげきに こたえる 問題は、わざが 強いほど むずかしくなります。こたえられないと わざは しっぱいし、あいての ターンです。</p>
  <div class="list">${mv.map(m=>`<div style="${m.have?'':'opacity:.45'}"><div style="flex:1"><b>${PTYPES[m.t][1]} ${esc(m.n)}</b>${m.src==='weapon'?' <span class="gtag">武器</span>':''}<br><span>${mvKind(m)}　むずかしさ ${dots(m.d)}　${QNAME[DK[m.d]]}　PP ${m.pp>=90?'∞':m.pp}${m.have?'':'　／　'+(m.src==='weapon'?'武器が 第'+(m.wf+1)+'形態で 習得':(m.form?'しんか2回目 + Lv.'+m.lv:'Lv.'+m.lv)+' で習得')}</span></div></div>`).join('')}</div>
  <h2>そだてる ざいりょう</h2>
  <div class="list">${itemRows('pet',maxed)}</div>
  <div class="row"><button type="button" id="pdshop">ショップで ざいりょうを 買う</button></div>
  <div class="row"><button type="button" id="pdact"${P.active===id?' disabled':''}>${P.active===id?'いま あいぼう':'あいぼうに する'}</button></div>
  <p class="lvsub">あいぼうは、どのモードで正解しても少しずつ経験値をもらえます。</p>`;
  document.getElementById('pdback').onclick=()=>petHub('grow');
  document.getElementById('pdact').onclick=()=>{P.active=id;saveGame();petDetail(id)};
  const ev=document.getElementById('pdevo');if(ev)ev.onclick=()=>petEvolve(id);
  const pw=document.getElementById('pdw');if(pw)pw.onclick=()=>weaponDetail(wp.id);
  const pk=document.getElementById('pdkira');if(pk)pk.onclick=()=>{if(useKira('pet',id))petDetail(id)};
  document.getElementById('pdwsel').onchange=e=>{equipWeapon(id,e.target.value||null);petDetail(id)};
  document.getElementById('pdshop').onclick=()=>shopView('item');
  app.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{
    if(!useItemOn('pet',id,b.dataset.use,+b.dataset.n)){toast('ざいりょうが ありません','dm');return}
    playSnd('ok');petDetail(id);
  });
}

/* ---- バトル ---- */
let PB=null;
function calcDamage(att,def,m,mult){
  const tm=typeMul(m.t,def.type),rm=roleMul(att.role,def.role),stab=m.t===att.type?1.2:1;
  const a=att.st.atk*att.mod.atk,d=def.st.def*def.mod.def;
  let v=a*(m.pow/60)*(30/(d+30))*0.9*tm*rm*stab*mult*(0.92+Math.random()*0.16);
  let crit=false;
  if(att.crit&&Math.random()<att.crit){v*=1.5;crit=true}
  return{dmg:Math.max(1,Math.round(v)),tm,rm,crit};
}
function mkBattler(p,enemy,mul){
  const sp=PETS_BY[p.id],k=enemy?(mul||1):1;
  const st=enemy?petStat(p):petStatTotal(p);
  const wp=enemy?null:weaponOf(p.id);
  const ws=wp?weaponStat(wp,PETS_BY[wp.id],sp):null;
  const moves=petMoves(p,enemy).filter(x=>x.have).map(x=>({...x,max:x.id==='tackle'?9999:x.pp,left:x.id==='tackle'?9999:x.pp}));
  return{id:p.id,name:sp.f[p.form],form:p.form,type:sp.t,role:sp.role,lv:p.lv,dup:p.dup||0,shiny:!!p.shiny,
    st:{atk:Math.round(st.atk*k),def:Math.round(st.def*k)},max:Math.round(st.hp*k),hp:Math.round(st.hp*k),
    moves,guard:0,mod:{atk:1,def:1},mt:{atk:0,def:0},
    crit:((p.dup||0)>=4?0.15:0)+(ws?ws.crit:0),wpot:ws?ws.pot:0,wturn:ws?ws.turns:0,wheal:ws?ws.heal:0,
    weapon:wp?{id:wp.id,form:wp.form,shiny:!!wp.shiny}:null};
}
const DIFFS=[
 {n:'やさしい',lv:-3,st:0.95,hpx:0.8,dm:1.3,rw:0.8},
 {n:'ふつう',lv:0,st:1.0,hpx:1.0,dm:1.7,rw:1},
 {n:'つよい',lv:3,st:1.1,hpx:1.15,dm:2.1,rw:1.5},
 {n:'おに（ほぼ全問正解・ミス2回でまけ・HP2倍）',lv:0,st:1.0,hpx:2.0,dm:2.4,rw:3,miss:2}
];
function rollEnemy(){
  const bag=[];PETS.forEach(s=>{for(let i=0;i<[0,5,3,2,1][s.r];i++)bag.push(s)});
  return{en:bag[Math.floor(Math.random()*bag.length)].id,off:Math.floor(Math.random()*3)-1};
}
const enemyLv=(ref,diff,off)=>Math.max(1,Math.min(MAXLV,ref+DIFFS[diff].lv+off));
const isBossNext=()=>((PS().bc||0)+1)%5===0;
// あいてのHPは「自分のペットのHP」を基準にする(強すぎないように)。ボスは やさしいの強さ
function mkEnemyFrom(id,lv,diff,myMax,boss){
  const d=boss?DIFFS[0]:DIFFS[diff];
  const b=mkBattler({id,lv,dup:0,form:formOf(lv)},true,d.st);
  b.max=Math.max(10,Math.round(myMax*(boss?1.3:d.hpx)));b.hp=b.max;
  b.dmgMul=d.dm;b.boss=!!boss;
  return b;
}
const wlen=w=>w.en.replace(/[^a-zA-Z]/g,'').length;
// むずかしさに合わせて、短い単語〜長い単語を選ぶ
function pbWord(d){
  if(!PB.q.length)PB.q=shuffle([...PB.pool]).sort((a,b)=>(game.seen[a.id]||0)-(game.seen[b.id]||0));
  const fit=w=>{const n=wlen(w);return d<=1?n<=6:d===2?n<=9:d===3?true:d===4?(n>=4&&n<=10):d===5?n>=7:d===6?n>=8:n>=9};
  let idx=PB.q.findIndex((w,i)=>i<40&&fit(w));
  if(idx<0)idx=0;
  return PB.q.splice(idx,1)[0];
}
function modChips(b){
  const c=[];
  if(b.mod.atk>1)c.push('<span class="mchip up">こうげき↑</span>');if(b.mod.atk<1)c.push('<span class="mchip dn">こうげき↓</span>');
  if(b.mod.def>1)c.push('<span class="mchip up">ぼうぎょ↑</span>');if(b.mod.def<1)c.push('<span class="mchip dn">ぼうぎょ↓</span>');
  if(b.guard)c.push('<span class="mchip up">まもり</span>');
  return c.join('');
}
let PREP=null;
const tmW=m=>m>1?'ばつぐん ×1.5':m<1?'いまひとつ ×0.67':'ふつう';
const rmW=m=>m>1?'有利 ×1.3':m<1?'不利 ×0.8':'ふつう';
function pbPrep(){
  const P=PS(),box=document.getElementById('pbprep');if(!box)return;
  const owned=Object.values(P.own);
  if(!P.own[P.active])P.active=owned[0].id;
  const pool=PBP.length?PBP:W;
  if(!PREP||!PETS_BY[PREP.en])PREP=rollEnemy();
  P.cfg.diff=Math.min(DIFFS.length-1,P.cfg.diff||0);
  const boss=isBossNext();
  const render=()=>{
    const my=P.own[P.active],spM=PETS_BY[my.id];
    const d=boss?DIFFS[0]:DIFFS[P.cfg.diff];
    // あいてのレベルは「えらんだペット」に合わせる
    const lvE=Math.max(1,Math.min(MAXLV,my.lv+d.lv+PREP.off)),formE=formOf(lvE),spE=PETS_BY[PREP.en];
    const myHp=petStatTotal(my).hp,enHp=Math.max(10,Math.round(myHp*(boss?1.3:d.hpx)));
    const score=p=>{const a=PETS_BY[p.id];return typeMul(a.t,spE.t)*roleMul(a.role,spE.role)/(typeMul(spE.t,a.t)*roleMul(spE.role,a.role))};
    const sym=p=>{const v=score(p);return v>=1.45?'◎':v>=1.1?'○':v<=0.7?'×':v<0.95?'△':'－'};
    const mine=typeMul(spM.t,spE.t),mineR=roleMul(spM.role,spE.role),theirs=typeMul(spE.t,spM.t),theirsR=roleMul(spE.role,spM.role);
    const wp=weaponOf(my.id);
    box.innerHTML=`${boss?'<div class="boss-banner">ボス戦！　ごほうび 豪華（コイン5倍・経験値3倍・とくべつな ざいりょう）</div>':`<p class="lvsub" style="margin:0 0 6px">ボスまで あと ${4-((P.bc||0)%5)}戦</p>`}
    <div class="pb-vs">
      <div class="pb-side">${petSprite(my.id,my.form,120,my.dup,my.shiny)}<b>${esc(petName(my))}</b><span class="pb-tag">Lv.${my.lv}　HP ${myHp}${wp?'　武器: '+esc(WNAMES[wp.id][wp.form]):''}</span><span>${typeChip(spM.t)} ${roleChip(spM.role)}</span><span class="pb-tag">じぶんの ペット</span></div>
      <div class="pb-vsmark">VS</div>
      <div class="pb-side foe${boss?' bossside':''}">${petSprite(spE.id,formE,120)}<b>${boss?'<span class="bosschip">BOSS</span> ':''}${esc(spE.f[formE])}</b><span class="pb-tag">Lv.${lvE}　HP ${enHp}</span><span>${typeChip(spE.t)} ${roleChip(spE.role)}</span><span class="pb-tag">つぎの あいて</span></div>
    </div>
    <div class="adv">こちらの こうげき: タイプ ${tmW(mine)}／役割 ${rmW(mineR)}<br>あいての こうげき: タイプ ${tmW(theirs)}／役割 ${rmW(theirsR)}</div>
    <div class="row"><button type="button" id="pbre">べつの あいてを さがす</button></div>
    <label for="pbsel">たたかう ペット（◎ とても有利 ／ ○ 有利 ／ △ 不利 ／ × とても不利）</label>
    <select id="pbsel">${owned.map(p=>`<option value="${p.id}"${p.id===P.active?' selected':''}>${sym(p)} ${esc(petName(p))}　Lv.${p.lv}　凸${p.dup||0}　${esc(PTYPES[PETS_BY[p.id].t][0])}・${esc(ROLES[PETS_BY[p.id].role][0])}</option>`).join('')}</select>
    ${boss?'<p class="lvsub">ボス戦では あいての つよさは 固定です。</p>':`<label for="pbd">あいての つよさ</label>
    <select id="pbd">${DIFFS.map((x,i)=>`<option value="${i}"${i===P.cfg.diff?' selected':''}>${x.n}</option>`).join('')}</select>`}
    <label class="chk"><input type="checkbox" id="pbb"${P.cfg.block?' checked':''}>ブロック問題（あいての こうげきを 英単語で ふせぐ）</label>
    <p class="lvsub">出題範囲: ホームで選んだ範囲（${pool.length}語）。わざを使うたびに英単語の問題が出ます。強いわざほど むずかしい問題で、こたえられないと わざは しっぱいし、あいての ターンになります。あいての HPは じぶんの ペットと同じくらい。こうげきは とても いたいので、ブロックと ペット選びが だいじです。</p>
    <div class="lvbox"><b>相性</b><div class="lvsub">タイプ: ほのお→くさ／みず→ほのお／くさ→みず／ひかり⇄やみ（ばつぐん ×1.5）<br>役割: こうげき特化→バフ・デバフ特化→たいきゅう特化→こうげき特化（×1.3）</div></div>
    <button class="main" id="pbgo" style="margin-top:10px">バトル開始！</button>`;
    document.getElementById('pbsel').onchange=e=>{P.active=e.target.value;saveGame();render()};
    const dsel=document.getElementById('pbd');if(dsel)dsel.onchange=e=>{P.cfg.diff=parseInt(e.target.value,10)||0;saveGame();render()};
    document.getElementById('pbb').onchange=e=>{P.cfg.block=e.target.checked;saveGame()};
    document.getElementById('pbre').onclick=()=>{PREP=rollEnemy();render()};
    document.getElementById('pbgo').onclick=()=>{
      const spec={id:PREP.en,lv:lvE,boss};
      PREP=null;
      pbStart(pool,spec);
    };
  };
  render();
}
function pbStart(pool,spec){
  const P=PS(),p=P.own[P.active];if(!p)return;
  if(W.length<4){alert('バトルには4語以上のデータが必要です');return}
  const boss=spec?!!spec.boss:isBossNext();
  const d=boss?DIFFS[0]:DIFFS[P.cfg.diff];
  const me=mkBattler(p,false);
  const id=spec?spec.id:rollEnemy().en;
  const lv=spec?spec.lv:Math.max(1,Math.min(MAXLV,p.lv+d.lv));
  P.bc=(P.bc||0)+1;saveGame();
  PB={myId:p.id,me,en:mkEnemyFrom(id,lv,P.cfg.diff,me.max,boss),pool:[...pool],q:[],turn:1,block:P.cfg.block,ok:0,ng:0,wrong:[],fx:{},startLv:p.lv,
    boss,diff:P.cfg.diff,rw:boss?5:d.rw,maxMiss:boss?0:(d.miss||0),cb:1,cc:0.04};
  S={mode:'pb',list:[],i:0,ok:0,wrong:[],dir:'ej',fromWrong:false,pool:[...pool]};
  COMBO=0;
  PS().dex[PB.en.id]=1;
  const e=PB.en;
  if(boss)charaReact('wow');
  pbMenu((boss?'ボスが あらわれた！ ':'やせいの ')+e.name+(boss?'！':' が あらわれた！')+'（'+PTYPES[e.type][0]+'・'+ROLES[e.role][0]+'）');
}
function nijiExpr(b){
  if(b.hp<=0)return 'tired';
  if(PB&&PB.fx&&PB.fx.me)return 'sad';
  if(b.hp<b.max*0.3)return 'dizzy';
  return 'normal';
}
function pbField(){
  const card=(b,side)=>`<div class="pb-card ${side}"><div class="pb-name">${b.boss?'<span class="bosschip">BOSS</span> ':''}${esc(b.name)} <span class="pb-lv">Lv.${b.lv}</span>${b.weapon?' <span class="wico">'+weaponSprite(b.weapon.id,b.weapon.form,34,0,b.weapon.shiny)+'</span>':''}</div><div>${typeChip(b.type)} ${roleChip(b.role)}</div><div class="pb-hp"><i class="${b.hp/b.max<0.25?'low':''}" style="width:${Math.max(0,b.hp)/b.max*100}%"></i></div><div class="pb-hpt">${Math.max(0,b.hp)} / ${b.max}　${modChips(b)}</div></div>`;
  const e=PB.en,m=PB.me,fx=PB.fx||{};
  return`<div class="pb-field"><div class="pb-row">${card(e,'en')}<div class="pb-sprite${fx.en?' hit':''}${e.boss?' boss':''}">${petSprite(e.id,e.form,118,0,false)}</div></div><div class="pb-row me"><div class="pb-sprite${fx.me?' hit':''}">${petSprite(m.id,m.form,118,m.dup,m.shiny,m.id==='niji'?nijiExpr(m):undefined)}</div>${card(m,'me')}</div></div>`;
}
function pbScreen(panel){
  app.innerHTML=`<div class="head"><span>ペットバトル　ターン${PB.turn}　COMBO ${COMBO}${PB.maxMiss?'　ミス '+PB.ng+'/'+PB.maxMiss:''}</span><button id="pbquit">やめる</button></div>${pbField()}<div id="pbp">${panel}</div>`;
  document.getElementById('pbquit').onclick=()=>{if(confirm('バトルを やめますか？（ごほうびは もらえません）')){document.onkeydown=null;PB=null;petHub('battle')}};
  PB.fx={};
}
function pbMenu(msg){
  const grid=PB.me.moves.map((mv,i)=>{
    let eff='';
    if(mv.k==='atk'){const tm=typeMul(mv.t,PB.en.type)*roleMul(PB.me.role,PB.en.role);eff=tm>1.15?'<b class="eff up">こうかばつぐん</b>':tm<0.9?'<b class="eff dn">いまひとつ</b>':''}
    return`<button type="button" class="pb-mv" data-mv="${i}"${mv.left<=0?' disabled':''} style="border-color:${PTYPES[mv.t][2]}"><span class="mvn">${PTYPES[mv.t][1]} ${esc(mv.n)}</span><span class="mvs">${mvKind(mv)}　PP ${mv.max>=90?'∞':mv.left+'/'+mv.max}</span><span class="mvs">むずかしさ ${dots(mv.d)}　${QNAME[DK[mv.d]]}</span>${eff}</button>`;
  }).join('');
  pbScreen(`<div class="pb-msg">${esc(msg||'どうする？ わざを えらぼう')}</div><div class="pb-moves">${grid}</div>`);
  app.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>pbPlayMove(+b.dataset.mv));
}
function pbShowResult(lines,w,ok,next){
  const ws=w?(Array.isArray(w)?w:[w]):[];
  const learn=ws.map(x=>`<div class="pb-learn ${ok?'ok':'ng'}"><b>${esc(x.en)}</b>${spk(x.en)}　${esc(x.ja)}${nt(x)}</div>`).join('');
  pbScreen(`<div class="pb-msg">${lines.map(esc).join('<br>')}</div>${learn}<div class="row"><button class="main" id="pbnx">つぎへ</button></div>`);
  if(ws.length)autoSpeak(ws[0].en);
  document.getElementById('pbnx').onclick=next;
}
function pbQuestion(kind,w,title,cb){
  const panel=document.getElementById('pbp');
  let answered=false,timer=0;
  const clr=()=>{clearInterval(timer);timer=0};
  const finishList=res=>{
    if(answered)return;answered=true;clr();document.onkeydown=null;
    res.forEach(([ww,ok])=>{
      mark(ww,ok);
      if(ok)PB.ok++;else{PB.ng++;if(!PB.wrong.includes(ww.id))PB.wrong.push(ww.id)}
    });
    cb(res.every(r=>r[1]));
  };
  const finish=ok=>finishList([[w,ok]]);
  const nz=t=>String(t).toLowerCase().replace(/[()（）]/g,' ').replace(/\s+/g,' ').trim();
  // 制限時間つきの問題(ひみつのペットの技)
  const timed=(sec,onTime)=>{
    const t0=Date.now();
    timer=setInterval(()=>{
      const bar=document.getElementById('pbtm');
      if(!bar||answered){clr();return}
      const left=Math.max(0,sec*1000-(Date.now()-t0));
      bar.style.width=(left/(sec*10))+'%';
      if(left<=0){clr();onTime()}
    },100);
  };
  const bar='<div class="bar"><i id="pbtm" style="width:100%;background:var(--bad)"></i></div>';
  const inputHtml=(id,ph)=>`<input type="text" id="${id}" placeholder="${ph}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">`;
  if(kind==='s2'){
    const [a,b]=w;
    panel.innerHTML=`<div class="pb-msg">${esc(title)}</div>${bar}<div class="pb-q"><div class="q">1）${esc(a.ja)}</div>${inputHtml('pbin1','1つめの 英単語')}<div class="q">2）${esc(b.ja)}</div>${inputHtml('pbin2','2つめの 英単語')}<div class="row"><button id="pbno">わからない</button><button class="main" id="pbgo2">こうげき！</button></div></div>`;
    const i1=document.getElementById('pbin1'),i2=document.getElementById('pbin2');
    const go=()=>finishList([[a,nz(i1.value)===nz(a.en)],[b,nz(i2.value)===nz(b.en)]]);
    document.getElementById('pbgo2').onclick=go;
    document.getElementById('pbno').onclick=()=>finishList([[a,false],[b,false]]);
    timed(40,go);
    setHint(w,n=>hintType(nz(i1.value)===nz(a.en)?i2:i1,nz(i1.value)===nz(a.en)?b:a,n));
    i1.focus();
    return;
  }
  if(kind==='dx'||kind==='s'||kind==='sh'){
    const chars=[...w.en];
    const canHear=TTS.ok&&!TTS.noListen;
    let head='',sec=0;
    if(kind==='dx'){
      sec=20;
      head=canHear?`<div class="row">${spkL(w.en,'聞く')}${spkL(w.en,'ゆっくり','slow')}</div><p class="lvsub" style="text-align:center">聞こえた 英単語を 書こう</p>`:`<div class="q">${esc(w.ja)}</div>`;
    }else{
      head=`<div class="q">${esc(w.ja)}</div>`+(kind==='sh'?`<div class="hint-box" style="font-size:26px;letter-spacing:4px;text-align:center">${esc(chars.map((c,i)=>(i===0||!/[a-zA-Z]/.test(c))?c:'_').join(' '))}</div>`:'');
    }
    panel.innerHTML=`<div class="pb-msg">${esc(title)}</div>${sec?bar:''}<div class="pb-q">${head}${inputHtml('pbin','英単語を入力')}<div class="row"><button id="pbno">わからない</button><button class="main" id="pbgo2">こうげき！</button></div></div>`;
    const go=()=>finish(nz(document.getElementById('pbin').value)===nz(w.en));
    document.getElementById('pbgo2').onclick=go;
    document.getElementById('pbno').onclick=()=>finish(false);
    document.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
    if(kind==='dx'&&canHear)speak(w.en);
    if(sec)timed(sec,go);
    setHint(w,n=>hintType(document.getElementById('pbin'),w,n));
    document.getElementById('pbin').focus();
    return;
  }
  const toJa=kind==='e'||kind==='l',key=toJa?'ja':'en';
  const opts=shuffle([w,...distract(w,key,3)]);
  const qHtml=kind==='l'?`<div class="row">${spkL(w.en,'聞く')}${spkL(w.en,'ゆっくり','slow')}</div>`:`<div class="q">${esc(toJa?w.en:w.ja)}${toJa?spk(w.en):''}</div>`;
  panel.innerHTML=`<div class="pb-msg">${esc(title)}</div>${qHtml}<div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[key])}</button>`).join('')}</div>${kind==='l'?'<div class="row"><button type="button" id="pbskip">音が聞けない（べつの問題にする）</button></div>':''}`;
  if(kind==='l'&&TTS.ok)speak(w.en);else if(toJa)autoSpeak(w.en);
  setHint(w,()=>hint4(panel,w.id));
  const sk=document.getElementById('pbskip');
  if(sk)sk.onclick=()=>{answered=true;pbQuestion('j',w,title,cb)};
  panel.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.i===w.id;
    b.classList.add(ok?'ok':'ng');
    if(!ok)panel.querySelectorAll('.opts button').forEach(x=>{if(+x.dataset.i===w.id)x.classList.add('ok')});
    panel.querySelectorAll('.opts button').forEach(x=>{x.disabled=true});
    setTimeout(()=>finish(ok),ok?250:700);
  });
}
function applyMod(b,stat,v,turns){b.mod[stat]=v;b.mt[stat]=turns}
function tickMods(b){['atk','def'].forEach(s=>{if(b.mt[s]>0){b.mt[s]--;if(b.mt[s]===0)b.mod[s]=1}})}
function pbNextRound(){tickMods(PB.me);tickMods(PB.en);PB.turn++;pbMenu()}
function pbPlayMove(i){
  const mv=PB.me.moves[i];if(!mv||mv.left<=0)return;
  let kind=DK[mv.d];
  if(kind==='l'&&(!TTS.ok||TTS.noListen))kind='j';
  const w=kind==='s2'?[pbWord(6),pbWord(7)]:pbWord(mv.d);
  pbQuestion(kind,w,mv.n+'！（むずかしさ '+dots(mv.d)+'）ことばに こたえて わざを はなて！',ok=>pbResolveMine(mv,ok,w));
}
// こたえられなかった場合は、わざが しっぱいして あいての ターンになる
const potV=(v,pot)=>v>=1?1+(v-1)*(1+pot):1-(1-v)*(1+pot);
function pbFx(me,en,fx){
  const out=[];
  fx.forEach(f=>{
    const tgt=f.who==='me'?me:en;
    const v=potV(f.v,me.wpot||0),turns=f.turns+(me.wturn||0);
    applyMod(tgt,f.stat,v,turns+1);
    out.push(tgt.name+' の '+(f.stat==='atk'?'こうげき':'ぼうぎょ')+' が '+(v>=1?'ぐーんと あがった！':'さがった！')+'（'+turns+'ターン）');
  });
  return out;
}
// こたえられなかった場合は、わざが しっぱいして あいての ターンになる
function pbResolveMine(mv,ok,w){
  const me=PB.me,en=PB.en;mv.left--;
  const lines=[];
  if(!ok){
    lines.push('こたえられず '+mv.n+' は しっぱいした…');
    lines.push(en.name+' の ターンだ！');
  }else if(mv.k==='atk'){
    const r=calcDamage(me,en,mv,(PB.cb||1)+(PB.cc||0.04)*Math.min(COMBO,10));
    en.hp=Math.max(0,en.hp-r.dmg);PB.fx={en:true};
    lines.push(me.name+' の '+mv.n+'！ '+en.name+' に '+r.dmg+' ダメージ！');
    if(r.tm>1)lines.push('タイプ相性は ばつぐんだ！');
    if(r.tm<1)lines.push('タイプ相性は いまひとつ…');
    if(r.rm>1)lines.push('役割相性も ばつぐんだ！');
    if(r.rm<1)lines.push('役割相性が わるい…');
    if(r.crit)lines.push('きゅうしょに あたった！');
  }else if(mv.k==='heal'){
    const h=Math.round(me.max*(0.35+(me.wheal||0)));me.hp=Math.min(me.max,me.hp+h);
    lines.push(me.name+' は '+h+' かいふくした！');
  }else if(mv.k==='guard'){
    me.guard=mv.g||0.6;
    lines.push(me.name+' は みを まもっている！（つぎの ダメージ '+Math.round(me.guard*100)+'%カット）');
    if(mv.heal){const h=Math.round(me.max*mv.heal);me.hp=Math.min(me.max,me.hp+h);lines.push(h+' かいふくした！')}
  }else if(mv.k==='buff'){
    pbFx(me,en,[{who:'me',stat:mv.stat,v:mv.v,turns:mv.turns}]).forEach(l=>lines.push(l));
  }else if(mv.k==='debuff'){
    pbFx(me,en,[{who:'en',stat:mv.stat,v:mv.v,turns:mv.turns}]).forEach(l=>lines.push(l));
  }else{
    lines.push(me.name+' の '+mv.n+'！');
    pbFx(me,en,mv.fx).forEach(l=>lines.push(l));
    if(mv.g){me.guard=mv.g;lines.push('さらに みを まもっている！')}
    if(mv.heal){const h=Math.round(me.max*mv.heal);me.hp=Math.min(me.max,me.hp+h);lines.push(h+' かいふくした！')}
  }
  pbShowResult(lines,w,ok,()=>{if(en.hp<=0)return pbEnd(true);if(PB.maxMiss&&PB.ng>=PB.maxMiss)return pbEnd(false);pbEnemyTurn()});
}
function pbEnemyPick(){
  const e=PB.en,me=PB.me,ms=e.moves.filter(m=>m.left>0);
  if(e.hp<e.max*0.4&&Math.random()<0.35){const h=ms.filter(m=>m.k==='heal');if(h.length)return h[0]}
  if(Math.random()<0.3){
    const sup=ms.filter(m=>(m.k==='buff'&&e.mt[m.stat]===0)||(m.k==='debuff'&&me.mt[m.stat]===0)||(m.k==='guard'&&!e.guard));
    if(sup.length)return sup[Math.floor(Math.random()*sup.length)];
  }
  const atk=ms.filter(m=>m.k==='atk');
  return atk.length?atk[Math.floor(Math.random()*atk.length)]:{id:'tackle',n:'たいあたり',t:'normal',pow:45,k:'atk',left:1};
}
function pbEnemyTurn(){
  const en=PB.en,me=PB.me,mv=pbEnemyPick();
  mv.left--;
  if(mv.k==='heal'){
    const h=Math.round(en.max*0.3);en.hp=Math.min(en.max,en.hp+h);
    return pbShowResult([en.name+' の '+mv.n+'！ '+h+' かいふくした！'],null,null,pbNextRound);
  }
  if(mv.k==='guard'){
    en.guard=0.5;
    return pbShowResult([en.name+' は みを まもっている！'],null,null,pbNextRound);
  }
  if(mv.k==='buff'){
    applyMod(en,mv.stat,mv.v,mv.turns+1);
    return pbShowResult([en.name+' の '+mv.n+'！ '+(mv.stat==='atk'?'こうげき':'ぼうぎょ')+' が あがった！'],null,null,pbNextRound);
  }
  if(mv.k==='debuff'){
    applyMod(me,mv.stat,mv.v,mv.turns+1);
    return pbShowResult([en.name+' の '+mv.n+'！ '+me.name+' の '+(mv.stat==='atk'?'こうげき':'ぼうぎょ')+' が さがった！'],null,null,pbNextRound);
  }
  if(PB.block){
    const w=pbWord(1);
    pbScreen('');
    pbQuestion(Math.random()<0.5?'e':'j',w,en.name+' の '+mv.n+'！ ブロックしろ！',ok=>pbEnemyHit(mv,ok,w));
  }else pbEnemyHit(mv,null,null);
}
function pbEnemyHit(mv,ok,w){
  const me=PB.me,en=PB.en;
  const r=calcDamage(en,me,mv,(ok===true?0.5:1)*(en.dmgMul||1));
  let d=r.dmg;
  const lines=[en.name+' の '+mv.n+'！'];
  if(ok===true)lines.push('ブロック せいこう！ ダメージが はんげん！');
  if(me.guard){d=Math.max(1,Math.round(d*(1-me.guard)));me.guard=0;lines.push('まもりのかまえで ダメージを おさえた！')}
  me.hp=Math.max(0,me.hp-d);PB.fx={me:true};
  lines.push(me.name+' は '+d+' ダメージを うけた！');
  // たおれそうなとき 10%で HP1で たえる
  if(me.hp<=0&&Math.random()<0.1){me.hp=1;lines.push('ガッツで たえた！ HP 1で のこった！')}
  if(r.tm>1)lines.push('タイプ相性は ばつぐんだ…！');
  if(r.tm<1)lines.push('タイプ相性は いまひとつだ。');
  if(r.rm>1)lines.push('役割相性も ばつぐんだ…！');
  if(r.rm<1)lines.push('役割相性は こちらが 有利だ。');
  pbShowResult(lines,w,ok,()=>{if(me.hp<=0||(PB.maxMiss&&PB.ng>=PB.maxMiss))return pbEnd(false);pbNextRound()});
}
function pbEnd(win){
  document.onkeydown=null;
  const P=PS(),e=PB.en,id=PB.myId,p=P.own[id];
  const wrongWords=PB.wrong.map(i=>byId[i]).filter(Boolean);
  let gain='';
  if(win){
    const rw=PB.rw||1,xrw=PB.boss?3:rw;
    const coins=Math.round((20+e.lv*2)*rw),xp=Math.round((30+e.lv*4+e.form*10)*xrw);
    P.wins++;P.dex[e.id]=1;
    coinAdd(coins,PB.boss?'ボス撃破':'バトル勝利');
    const info=petGain(xp,id);
    let bonus='';
    if(PB.boss){
      const add=(k,n)=>{game.items[k]=(game.items[k]||0)+n};
      add('p3',2);add('w3',2);bonus='<br><b>ボスの ごほうび:</b> とくせいフード ×2・神鋼 ×2';
      if(Math.random()<0.3){add('kira',1);bonus+='・キラ化チケット ×1'}
      if(Math.random()<0.3){const k=Math.random()<0.5?'p4':'w4';add(k,1);bonus+='・'+ITEM_BY[k].n+' ×1'}
    }
    gain=`コイン +${coins}　${esc(petName(p))} EXP +${xp}${info&&info.lvUp?'　Lv.'+info.from+' → Lv.'+p.lv:''}${bonus}${petCanEvolve(p)?'<br><b>しんか できる！ ペット画面で しんかさせよう</b>':''}`;
    achCheck();celebrate();
  }else{
    petGain(8,id);charaReact('tired');
    gain=`${PB.maxMiss&&PB.ng>=PB.maxMiss&&PB.me.hp>0?'ミスが '+PB.maxMiss+'回に なって ちからが つきた…<br>':''}${esc(petName(p))} EXP +8（やられても ことばは おぼえたよ）`;
  }
  saveGame();
  app.innerHTML=`<h1>${win?(PB.boss?'ボスを たおした！':'しょうり！'):'まけてしまった…'}</h1>
  <div style="text-align:center">${petSprite(id,p.form,150,p.dup,p.shiny,win?'joy':'tired')}</div>
  <p style="text-align:center">${gain}</p>
  <p class="lvsub" style="text-align:center">こたえた 英単語: 正解 ${PB.ok} ／ まちがい ${PB.ng}</p>
  ${wrongWords.length?`<h2>まちがえた ことば（復習に 入りました）</h2><div class="list">${wrongWords.map(x=>`<div><div style="flex:1"><b>${esc(x.en)}</b>${spk(x.en)} <span>${esc(x.ja)}</span>${nt(x)}</div></div>`).join('')}</div>`:''}
  <div class="row"><button class="main" id="pbagain">もう一度 たたかう</button></div>
  <div class="row"><button id="pbpet">ペットを見る</button><button id="pbhome">ホームへ</button></div>`;
  document.getElementById('pbagain').onclick=()=>{PB=null;petHub('battle')};
  document.getElementById('pbpet').onclick=()=>{PB=null;petDetail(id)};
  document.getElementById('pbhome').onclick=()=>{PB=null;home()};
  PB=null;
}

/* ===== 常駐キャラ・ヒント・ひみつのペット ===== */
const NIJI_HASH='97fe3c11b64b3424760abe986494e7ef920aa628ff22f23138fb1d36b4b80d78';
const HINT_COST=100;
const CHARA_LINES={
 ok:['やったー！','ナイス！','いいね〜！','せいかーい！','その調子！'],
 combo:['すごっ、連続だよ！？','コンボきてるー！','とまらないね！'],
 ng:['あっ、おしい…','ドンマイ！つぎいこっ','むぅ…まぁいっか','だいじょうぶ、だいじょうぶ！'],
 pout:['もうっ、ちゃんと見てよ〜'],
 tired:['ちょっとつかれた…きゅうけいする？'],
 wow:['えっ、ボス！？','わっ！？'],
 dizzy:['あわわ、じかんがない〜！'],
 sleep:['Zzz…'],
 wake:['わっ、おきてる おきてる！'],
 joy:['やったー！おめでとう！','だいせいこう〜！'],
 hello:['きょうも がんばろっ！','いっしょに やろ〜！'],
 hint:['ヒントだよ〜！','こっそり おしえるね'],
 broke:['コイン たりないよ〜…（100コイン）'],
 none:['いまは ヒントいらないよ〜'],
 used:['もう ヒントは つかいきったよ〜']
};
const pickL=k=>{const a=CHARA_LINES[k];return a[Math.floor(Math.random()*a.length)]};
function CH(){game.chara=game.chara||{hidden:false,size:'m'};if(game.chara.freq===undefined)game.chara.freq=2;return game.chara}
const chSize=()=>({s:72,m:96,l:128}[CH().size]||96);
let chEl=null,chTimer=0,chLast=Date.now(),chSleep=false,chWrong=0,chHello=false,chMenuEl=null;

function charaMount(){
  if(chEl){charaRefresh();return}
  chEl=document.createElement('div');chEl.id='chara';
  chEl.innerHTML='<div class="cb" id="cbub"></div><div class="cf" id="cface"></div>';
  document.body.appendChild(chEl);
  charaDrag();
  charaRefresh();
  charaFace('normal');charaFace('normal');
}
const chMaxPx=()=>Math.max(60,Math.floor((Math.min(innerWidth,innerHeight)-20)/10)*10) // 画面に収まる大きさまで;
// 保存した位置(画面に対する割合)に置き、吹き出しを空いている側に出す
function charaPlace(){
  const f=document.getElementById('cface'),b=document.getElementById('cbub');if(!chEl||!f||!b)return;
  const p=CH().pos,w=f.offsetWidth,h=f.offsetHeight;
  Object.assign(chEl.style,p?{left:p.x*(innerWidth-w)+'px',top:p.y*(innerHeight-h)+'px',right:'auto',bottom:'auto'}:{left:'',top:'',right:'',bottom:''});
  // 吹き出しはキャラの大きさに比例(設定の倍率つき)
  const fs=Math.min(48,Math.max(11,w*0.1*(CH().bubScale||1)));
  Object.assign(b.style,{fontSize:fs+'px',maxWidth:Math.min(innerWidth-20,fs*15)+'px',padding:'.5em .75em'});
  const r=chEl.getBoundingClientRect(),room=Math.max(r.left,innerWidth-r.right);
  Object.assign(b.style,{position:'',top:''});
  if(room<parseFloat(b.style.maxWidth)+12)Object.assign(b.style,{position:'fixed',top:'calc(env(safe-area-inset-top,0px) + 8px)',left:'0',right:'0',bottom:'auto',margin:'0 auto'});
  else if(r.left>=innerWidth-r.right)Object.assign(b.style,{left:'',right:'100%',bottom:'25%',margin:'0 8px 0 0'});
  else Object.assign(b.style,{left:'100%',right:'',bottom:'25%',margin:'0 0 0 8px'});
}
let chMoving=false;
function charaMoveMode(){
  if(chMoving||!chEl)return;
  if(CH().hidden){toast('先にキャラを表示してください');return}
  chMoving=true;charaMenuClose();chEl.style.touchAction='none';chEl.style.outline='3px dashed var(--acc)';
  const b=document.createElement('button');b.type='button';b.className='main';b.textContent='位置を決定';
  b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 10px);z-index:60;width:auto;padding:12px 28px';
  b.onclick=()=>{chMoving=false;chEl.style.touchAction='';chEl.style.outline='';saveGame();b.remove()};
  document.body.appendChild(b);
}
function charaDrag(){
  let d=null,moved=false;
  chEl.onpointerdown=e=>{moved=false;if(!chMoving)return;const r=chEl.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left,t:r.top};moved=false;chEl.setPointerCapture(e.pointerId)};
  chEl.onpointermove=e=>{
    if(!d)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!moved&&Math.hypot(dx,dy)<8)return;
    moved=true;
    const f=document.getElementById('cface'),mx=innerWidth-f.offsetWidth||1,my=innerHeight-f.offsetHeight||1,lim=v=>Math.min(1,Math.max(0,v));
    CH().pos={x:lim((d.l+dx)/mx),y:lim((d.t+dy)/my)};charaPlace();
  };
  chEl.onpointerup=chEl.onpointercancel=()=>{if(d&&moved)saveGame();d=null};
  chEl.onclick=()=>{
    if(!chMoving&&!moved){if(chWakeTap){charaQuiz('寝起きテスト',chDreams);chDreams=[]}else charaMenu()}
    chWakeTap=moved=false;
  };
  addEventListener('resize',charaRefresh);
}
function charaRefresh(){
  if(!chEl)return;
  chEl.style.display=CH().hidden?'none':'block';
  const f=document.getElementById('cface');
  if(f){const s=Math.min(CH().px||chSize(),chMaxPx());f.style.width=s+'px';f.style.height=s+'px'}
  charaPlace();
}
let chAnim=0,chBubAt=0,chNext=0;
// 4x4シートのコマ番号(左上=0)
const ANIM={ok:[0,1,0,2],joy:[4,5,7,5],shake:[3,6],sad:[8,9,10,11],cry:[12,13,14,15],sway:[4,6,7,0]};
function charaStop(){clearInterval(chAnim);chAnim=0}
// chara_anim.jpg は顔が小さめなので、追加の表情に合わせて拡大する
const ANIM_ZOOM=1.33,ANIM_AX=0.58,ANIM_AY=0.33;
const animPos=i=>[[i%4,ANIM_AX],[Math.floor(i/4),ANIM_AY]].map(([c,a])=>(c*ANIM_ZOOM+(ANIM_ZOOM-1)*a)/(4*ANIM_ZOOM-1)*100+'%').join(' ');
// アニメの出る確率と、次に出るまでの最低間隔
const ANIM_RATE=0.7,ANIM_COOL=5000;
const SHAKE_MS=700; // 首振り(右上と、その1つ左下のコマ)の1コマの長さ
let chAnimAt=0;
function charaAnim(name,loops,ms,always){
  const f=document.getElementById('cface');if(!f||CH().hidden)return;
  if(!always){
    if(Date.now()-chAnimAt<ANIM_COOL||Math.random()>=ANIM_RATE)return;
    chAnimAt=Date.now();
  }
  charaStop();chNormal=false;
  const seq=ANIM[name],total=seq.length*(loops||2);let k=0;
  const draw=()=>{f.style.backgroundPosition=animPos(seq[k%seq.length])};
  f.style.backgroundImage='url(chara_anim.jpg)';f.style.backgroundSize=`${400*ANIM_ZOOM}% ${400*ANIM_ZOOM}%`;draw();
  chAnim=setInterval(()=>{k++;if(k>=total){charaStop();return}draw()},name==='shake'?SHAKE_MS:ms||260);
}
function charaFace(ex){
  const f=document.getElementById('cface');if(!f)return;
  charaStop();f.style.backgroundImage='';f.style.backgroundSize='';
  const i=CEX[ex]||0;
  f.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*50+'%';
  chNormal=ex==='normal';
  if(chNormal)charaExtra([7]);
  else if(ex==='sleep')charaExtra([1,2],1200);
}
/* 追加の表情(chara_extra.jpg, 4×3)。0寝起き 1・2寝言 3真剣 4撃破 5寂しい 6再会 7〜9まばたき */
let chNormal=false;
const extraPos=i=>(i%4)*100/3+'% '+Math.floor(i/4)*50+'%';
function charaExtra(seq,ms){
  const f=document.getElementById('cface');if(!f)return;
  charaStop();let k=0;
  const draw=()=>{f.style.backgroundPosition=extraPos(seq[k++%seq.length])};
  f.style.backgroundImage='url(chara_extra.jpg)';f.style.backgroundSize='400% 300%';draw();
  if(seq.length>1)chAnim=setInterval(draw,ms);
}
// まばたき
setInterval(()=>{
  const f=document.getElementById('cface');if(!f||!chNormal||chAnim||CH().hidden)return;
  [8,9,8,7].forEach((i,n)=>setTimeout(()=>{if(chNormal&&!chAnim)f.style.backgroundPosition=extraPos(i)},n*90));
},3500);
function charaSay(ex,text,ms){
  if(!chEl||CH().hidden)return;
  charaFace(ex);
  const b=document.getElementById('cbub');
  if(b){b.textContent=text||'';b.style.opacity=text&&CH().bubble!==false?1:0;if(text)chBubAt=Date.now()}
  clearTimeout(chTimer);
  if(ms!==0)chTimer=setTimeout(()=>{if(!chSleep){charaFace('normal');const bb=document.getElementById('cbub');if(bb)bb.style.opacity=0}},ms||2600);
}
function charaGreet(){
  const h=new Date().getHours(),c=CH(),away=c.last?Math.floor((Date.now()-c.last)/864e5):0;
  c.last=Date.now();saveGame();
  if(away>=2)return `${away}日ぶりだね…さみしかったよ〜`;
  if(h>=5&&h<11)return 'おはよう！朝の暗記は はかどるよ';
  if(h>=11&&h<17)return 'こんにちは！ちょっと 単語やっていこ？';
  if(h>=17&&h<22)return 'こんばんは！今日の復習しよっか';
  return '夜ふかしさんだね。ちょっとだけ やろっか';
}
function charaReact(kind){
  if(chSleep){chSleep=false}
  chLast=Date.now();
  if(kind==='ok'){chWrong=0;charaSay('smile',pickL('ok'));charaAnim('ok',2)}
  else if(kind==='combo'){chWrong=0;charaSay('joy',pickL('combo'));charaAnim('joy',3,200)}
  else if(kind==='ng'){
    chWrong++;
    if(chWrong>=3){charaSay('tired',pickL('tired'),3200);charaAnim('cry',3,300)}
    else if(chWrong===2){charaSay('sad',pickL('pout'),3000);charaAnim('sad',2,330)}
    else{charaSay('sad',pickL('ng'));charaAnim('shake',4,220)}
  }
  else if(kind==='joy'){charaSay('joy',pickL('joy'),3200);charaAnim('joy',4,200)}
  else if(kind==='tired'){charaSay('tired',pickL('tired'),3400);charaAnim('cry',3,300)}
  else if(kind==='wow')charaSay('wow',pickL('wow'),3000);
  else if(kind==='dizzy')charaSay('dizzy',pickL('dizzy'),3000);
  else if(kind==='hello'){const lonely=CH().last&&Date.now()-CH().last>=2*864e5;
    charaSay('smile',charaGreet(),4000);
    if(lonely){charaExtra([5]);setTimeout(()=>{if(!chSleep){charaSay('joy','また会えて うれしい！',4000);charaExtra([6])}},2500)}
    else charaAnim('sway',2,320)}
}
/* ---- 定期的なおしゃべり ---- */
const FREQ_LABELS=['反応だけ（前と同じ）','すくなめ（2〜3分ごと）','ふつう（約1分ごと）','おおめ（約30秒ごと）','おしゃべり（約15秒ごと）'];
const FREQ_RANGE=[null,[120,180],[50,75],[25,35],[12,18]];
function chPlan(){const r=FREQ_RANGE[CH().freq];chNext=r?Date.now()+(r[0]+Math.random()*(r[1]-r[0]))*1000:0}
// キャラがつぶやく単語の選び方
const PICK_LABELS={miss:'苦手が多め',new:'まだやってない単語',rand:'完全ランダム'};
function charaWord(){
  const any=a=>a[Math.floor(Math.random()*a.length)],mode=CH().pick||'miss';
  if(mode==='new'){const a=W.filter(w=>!srs[w.id]&&!store[w.id]);if(a.length)return any(a)}
  if(mode==='miss'){
    // 間違い回数が多いほど出やすい(2割はランダム)
    const a=W.filter(w=>store[w.id]>0);
    if(a.length&&Math.random()<0.8){let r=Math.random()*a.reduce((n,w)=>n+store[w.id],0);for(const w of a){r-=store[w.id];if(r<0)return w}}
  }
  return any(W);
}
function chatterLine(){
  const L=[['smile','いっしょに がんばろ〜！','sway'],['joy','いいかんじ、いいかんじ！','joy'],['normal','ちょっと のび しよっか〜'],['smile','おみず のんだ？こまめにね','ok'],['smile','うさちゃんも おうえんしてるよ！','sway']];
  const h=new Date().getHours();
  if(h>=5&&h<10)L.push(['smile','おはよ〜！朝からえらいね','ok']);
  if(h>=22||h<4)L.push(['normal','もうおそいから、むりしないでね']);
  const t=stats[dkey()];if(t&&t.a>0)L.push(['joy',`今日はもう ${t.a}問こたえたよ！すごい！`,'joy']);
  const due=W.filter(x=>isDue(x.id)).length;if(due)L.push(['normal',`復習が ${due}語たまってるよ〜`]);
  if(W.length){
    for(let k=0;k<4;k++){const w=charaWord();L.push(['smile',`「${w.en}」は「${w.ja}」だよ。おぼえてる？`,'ok'])}
  }
  return L[Math.floor(Math.random()*L.length)];
}
function charaChatter(){const o=chatterLine();charaSay(o[0],o[1],5000);if(o[2])charaAnim(o[2],2,300)}
setInterval(()=>{
  if(!chEl||CH().hidden||chSleep||!CH().freq)return;
  if(!chNext){chPlan();return}
  if(Date.now()<chNext)return;
  if(Date.now()-chBubAt<5000){chNext=Date.now()+5000;return}
  chPlan();charaChatter();
},3000);
// 10秒操作がないと首振り。その後は10秒おきに確率で眠る
const IDLE_MS=10000,SLEEP_RATE=0.25;
let chIdleAt=0; // 前回の放置判定の時刻(0=まだ首振りしていない)
setInterval(()=>{
  const now=Date.now();
  if(chSleep||!chEl||CH().hidden||now-chLast<IDLE_MS){if(now-chLast<IDLE_MS)chIdleAt=0;return}
  if(!chIdleAt){chIdleAt=now;charaAnim('shake',3,SHAKE_MS,true);return}
  if(now-chIdleAt<IDLE_MS)return;
  chIdleAt=now;
  if(Math.random()<SLEEP_RATE){chSleep=true;charaSay('sleep',pickL('sleep'),0)}
},1000);
// ねている間は、夢の中で単語帳をつぶやく
setInterval(()=>{
  if(!chSleep||!chEl||CH().hidden||!W.length)return;
  const w=charaWord();
  chDreams=[w,...chDreams.filter(x=>x!==w)].slice(0,3);
  charaSay('sleep',`むにゃ…「${w.en}」は…「${w.ja}」…zzz`,0);
},6000);
let chDreams=[],chWakeTap=false;
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,ev=>{
  chWakeTap=chSleep&&!!chEl&&chEl.contains(ev.target)&&!chMoving&&chDreams.length>0;
  if(chSleep){chSleep=false;chLast=Date.now();charaSay('wow',pickL('wake'),2200);charaExtra([0])}else chLast=Date.now();
},true));

function charaMenuClose(){if(chMenuEl){try{chMenuEl.remove()}catch(e){}chMenuEl=null}}
function charaMenu(){
  chLast=Date.now();
  if(chMenuEl){charaMenuClose();return}
  const m=document.createElement('div');m.id='charaMenu';chMenuEl=m;
  m.innerHTML=`<b>${CHARA_NAME}</b><button type="button" id="chHint">ヒントを もらう（${HINT_COST}コイン）</button><button type="button" id="chBoss">苦手ボス戦</button><button type="button" id="chPick">つぶやき: ${PICK_LABELS[CH().pick||'miss']}</button><button type="button" id="chHide">かくす</button><button type="button" id="chClose">とじる</button>`;
  document.body.appendChild(m);
  {const r=chEl.getBoundingClientRect(),fit=(v,max)=>Math.max(8,Math.min(v,max-8))+'px';
  Object.assign(m.style,{right:'auto',bottom:'auto',maxHeight:'calc(100% - 16px)',overflowY:'auto'});
  m.style.left=fit(r.right-m.offsetWidth,innerWidth-m.offsetWidth);m.style.top=fit(r.top-m.offsetHeight-8,innerHeight-m.offsetHeight)}
  document.getElementById('chHint').onclick=()=>{charaMenuClose();useHint()};
  document.getElementById('chBoss').onclick=()=>charaBoss();
  document.getElementById('chPick').onclick=e=>{const c=CH(),k=Object.keys(PICK_LABELS);c.pick=k[(k.indexOf(c.pick||'miss')+1)%k.length];saveGame();e.target.textContent='つぶやき: '+PICK_LABELS[c.pick]};
  document.getElementById('chHide').onclick=()=>{CH().hidden=true;saveGame();charaRefresh();charaMenuClose();toast('キャラは ホームの「キャラの 設定」で また出せます')};
  document.getElementById('chClose').onclick=()=>charaMenuClose();
}

/* ---- 寝起きテスト・苦手ボス戦 ---- */
function charaBoss(){
  const list=W.filter(w=>store[w.id]>0).sort((a,b)=>store[b.id]-store[a.id]).slice(0,10);
  if(list.length<3){toast('苦手な単語が3語以上になると挑戦できます');return}
  charaQuiz('苦手ボス戦',list);
}
function charaQuiz(title,list){
  charaMenuClose();
  const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  const q=mix(list),boss=title==='苦手ボス戦';let n=0,good=0;
  const v=document.createElement('div');
  v.style.cssText='position:fixed;inset:0;z-index:100;background:var(--bg);color:var(--ink);overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 20px) 16px 20px;display:flex;flex-direction:column;gap:12px;text-align:center';
  document.body.appendChild(v);
  const end=()=>{v.remove();chLast=Date.now()};
  const add=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn){e.type='button';e.onclick=fn}v.appendChild(e);return e};
  const show=()=>{
    v.innerHTML='';
    const pic=add('div','');
    pic.style.cssText='width:min(180px,45vw);aspect-ratio:1;flex:none;align-self:center;border-radius:16px;background:#fff url(chara_extra.jpg) no-repeat;background-size:400% 300%';
    pic.style.backgroundPosition=extraPos(n>=q.length?(good===q.length?(boss?4:6):5):(boss?3:0));
    if(n>=q.length){
      const all=good===q.length;
      add('h2',all?(boss?'ボス撃破！':'全問正解！'):`${q.length}問中 ${good}問 正解`);
      add('button','とじる',()=>{end();charaSay(all?'joy':'smile',all?'やったね！すごい！':'おつかれさま！また挑戦しよ',4000);if(all)charaExtra([boss?4:6])});
      return;
    }
    const w=q[n],others=mix([...new Set(W.filter(x=>x.ja!==w.ja).map(x=>x.ja))]).slice(0,3);
    add('p',`${title}　${n+1} / ${q.length}`);
    add('h2',w.en);
    const msg=document.createElement('p');let done=false;
    mix([w.ja,...others]).forEach(ja=>add('button',ja,()=>{
      if(done)return;done=true;
      const ok=ja===w.ja;
      if(ok)good++;else{store[w.id]=(store[w.id]||0)+1;save()}
      srsMark(w.id,ok);
      msg.textContent=ok?'⭕ せいかい！':`❌ 正解は「${w.ja}」`;
      add('button',n+1<q.length?'つぎへ':'結果を見る',()=>{n++;show()}).className='main';
    }));
    v.appendChild(msg);
    add('button','やめる',end);
  };
  show();
}

/* ---- ヒント(キャラをタップ) ---- */
const HINT={ids:[],fn:null,left:0,used:false};
let HINTED=false;
function setHint(w,fn){HINT.ids=(Array.isArray(w)?w:[w]).map(x=>x.id);HINT.fn=fn;HINT.left=2;HINT.used=false}
function clearHint(){HINT.ids=[];HINT.fn=null;HINT.left=0;HINT.used=false}
function useHint(){
  charaMount();chLast=Date.now();
  if(!HINT.fn){charaSay('normal',pickL('none'));charaAnim('shake',3,220);return false}
  if(HINT.left<=0){charaSay('normal',pickL('used'));return false}
  if((game.coins||0)<HINT_COST){charaSay('sad',pickL('broke'));return false}
  const r=HINT.fn(3-HINT.left);
  if(r===false){charaSay('normal','もう こたえたみたい…');return false}
  game.coins-=HINT_COST;HINT.left--;HINT.used=true;saveGame();
  toast('-'+HINT_COST+'コイン','dm');playSnd('ok');charaSay('smile',pickL('hint'));
  return true;
}
// 4択: まちがいの選択肢を2つ消す
function hint4(root,correctId){
  const all=[...root.querySelectorAll('.opts button[data-i]')];
  if(!all.length||all.some(b=>b.classList.contains('ok')||b.classList.contains('ng')))return false;
  const wrong=all.filter(b=>+b.dataset.i!==correctId&&!b.disabled);
  if(!wrong.length)return false;
  shuffle(wrong).slice(0,Math.min(2,wrong.length)).forEach(b=>{b.disabled=true;b.classList.add('gone')});
  return true;
}
// 入力: 1回目は先頭の2文字、2回目は先頭の4文字まで書いてくれる
function hintType(el,w,n){
  if(!el||el.disabled)return false;
  const t=w.en,len=Math.min(t.length-1,n===1?2:4);
  if(len<1)return false;
  el.value=t.slice(0,len);
  try{el.focus()}catch(e){}
  return true;
}

/* ---- ひみつのペット(コードを入れた人だけ) ---- */
async function sha256hex(t){
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function trySecret(code){
  try{
    if(!(window.crypto&&crypto.subtle))return 'nocrypto';
    const h=await sha256hex(String(code).trim());
    if(h!==NIJI_HASH)return 'ng';
    const P=PS();
    if(P.own.niji)return 'have';
    P.own.niji={id:'niji',lv:60,xp:0,dup:0,form:0};
    if(!P.active)P.active='niji';
    saveGame();
    return 'ok';
  }catch(e){return 'err'}
}

/* ---- ホーム画面での設定・起動 ---- */
function charaSettingsHtml(){
  const c=CH();
  return`<details class="set"><summary>キャラの 設定</summary>
  <label class="chk"><input type="checkbox" id="chShow"${c.hidden?'':' checked'}>${CHARA_NAME}を 画面に 表示する</label>
  <label for="chPx">わくの おおきさ</label><input type="range" id="chPx" min="60" max="${chMaxPx()}" step="10" value="${Math.min(c.px||150,chMaxPx())}" style="width:100%">
  <label for="chBubScale">吹き出しの 大きさ</label><input type="range" id="chBubScale" min="0.5" max="2" step="0.1" value="${c.bubScale||1}" style="width:100%">
  <div class="row"><button type="button" id="chPosMove">場所を変更する</button><button type="button" id="chPosReset">位置を もどす</button></div>
  <p class="lvsub">${CHARA_NAME}は「場所を変更する」を 押している間だけ、ドラッグで 動かせます。</p>
  <label for="chFreq">ふきだしの ひんど</label><select id="chFreq">${FREQ_LABELS.map((t,i)=>`<option value="${i}"${c.freq===i?' selected':''}>${t}</option>`).join('')}</select>
  <label class="chk"><input type="checkbox" id="chBubShow"${c.bubble!==false?' checked':''}>吹き出しを 出す</label>
  <label>つぶやく単語 <select id="chPickSel">${Object.entries(PICK_LABELS).map(([k,n])=>`<option value="${k}"${(c.pick||'miss')===k?' selected':''}>${n}</option>`).join('')}</select></label>
  <p class="lvsub">${CHARA_NAME}を タップすると、${HINT_COST}コインで ヒントを もらえます（1問に2回まで）。ヒントを使うと コンボは つながらず、経験値は 半分です。</p></details>`;
}
function initCharaUI(){
  charaMount();charaRefresh();
  const g=id=>document.getElementById(id);
  const sh=g('chShow'),px=g('chPx'),pr=g('chPosReset'),fq=g('chFreq'),pk=g('chPickSel'),bb=g('chBubShow');
  if(pk)pk.onchange=()=>{CH().pick=pk.value;saveGame()};
  if(bb)bb.onchange=()=>{CH().bubble=bb.checked;saveGame();const c=document.getElementById('cbub');if(c&&!bb.checked)c.style.opacity=0};
  if(fq)fq.onchange=()=>{CH().freq=parseInt(fq.value,10)||0;saveGame();chPlan()};
  if(sh)sh.onchange=()=>{CH().hidden=!sh.checked;saveGame();charaRefresh()};
  if(px){px.oninput=()=>{CH().px=+px.value;charaRefresh()};px.onchange=()=>saveGame()}
  const bs=g('chBubScale'),mvb=g('chPosMove');
  if(bs){bs.oninput=()=>{CH().bubScale=+bs.value;charaRefresh();charaSay('smile','このくらいの大きさだよ',3000)};bs.onchange=()=>saveGame()}
  if(mvb)mvb.onclick=()=>charaMoveMode();
  if(pr)pr.onclick=()=>{delete CH().pos;saveGame();charaRefresh()};
  // バージョン表示を7回タップすると、コード入力
  const v=g('verTap');let n=0,t0=0;
  if(v)v.onclick=async()=>{
    const now=Date.now();if(now-t0>3000)n=0;t0=now;n++;
    if(n<7)return;
    n=0;
    const code=prompt('ひみつの コードを 入力してください');
    if(!code)return;
    const r=await trySecret(code);
    if(r==='ok'){toast('ひみつの なかまが くわわった！','lv');celebrate();charaSay('joy','えっ、わたし… なかまに なっていいの！？',3500)}
    else if(r==='have')toast('もう なかまに なっています');
    else toast('コードが ちがいます','dm');
  };
  if(!chHello){chHello=true;setTimeout(()=>charaReact('hello'),600)}
}

const APP_VER='2026-12-22 版 5';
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
  clearHint();stopTA();prStop();document.onkeydown=null;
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
  <label for="qlv">問題のむずかしさ（4択の選択肢）</label>
  <select id="qlv"><option value="0">ふつう</option><option value="1">むずかしい（似た選択肢）</option><option value="2">とてもむずかしい（そっくりな選択肢）</option></select>
  <label for="tl">タイムアタック（制限時間。発音練習・一覧以外のモード共通）</label>
  <select id="tl"><option value="0">なし</option><option value="30">30秒</option><option value="60">1分</option><option value="120">2分</option><option value="300">5分</option></select>
  <div class="grid">${Object.entries(TEST_MODES).map(([k,v])=>`<button class="main" data-m="${k}">${v}</button>`).join('')}</div>
  <button class="sub-main" data-m="ls">単語一覧・流し見</button>
  <button class="sub-main" id="petbtn">ペット（ガチャ・育成・バトル）</button>
  <button class="sub-main" id="lvbtn">レベル報酬（アバター・称号・演出・効果音）</button>
  <button class="sub-main" id="shopbtn">ショップ（背景・特殊な声・育成素材）</button>
  <button class="sub-main" id="exbtn">模擬テスト（マークシート）</button>
  <button class="sub-main" id="stbtn">学習記録</button>
  <h2>間違えた問題</h2><button id="rv">一覧を見る(${n}語)</button>${ttsSettingsHtml()}${charaSettingsHtml()}
  ${missingFilesHtml()}<p class="lvsub" style="text-align:center;margin-top:24px"><span id="verTap">バージョン ${APP_VER}</span></p>`;
  document.getElementById('lk').onclick=()=>{
    W=[];byId={};NOTES={};
    lockScreen();
  };
  const r=document.getElementById('rng'),pSel=document.getElementById('pos'),d=document.getElementById('dir'),cb=document.getElementById('cbox'),rf=document.getElementById('rfrom'),rt=document.getElementById('rto');
  if(last.rng&&[...r.options].some(o=>o.value===last.rng))r.value=last.rng;
  pSel.value=last.pos||'all';
  d.value=last.dir;
  document.getElementById('tl').value=String(last.tl||0);
  {const q=document.getElementById('qlv');q.value=String(QLV());q.onchange=()=>{game.qlv=parseInt(q.value,10)||0;saveGame()}}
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
    // ホームに戻っても出題範囲が元に戻らないよう、選択を覚えておく
    last={rng:r.value,pos:pSel.value,dir:d.value,from,to,tl:parseInt(document.getElementById('tl').value,10)||0};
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
  initCharaUI();
}

function start(mode,pool,dir,shuf,fromWrong,initPos='all'){
  if((mode==='qz'||mode==='lc'||mode==='bt')&&W.length<4){alert('4択には4語以上のデータが必要です');return}
  if((mode==='lc'||mode==='lt')&&!TTS.ok){alert('この端末・ブラウザは音声読み上げに対応していません');return}
  if((mode==='lc'||mode==='lt')&&TTS.noListen){alert('「音が出せない（リスニング問題をスキップする）」がオンです。音声設定でオフにすると、リスニングができます');return}
  const ordered=shuf?shuffle(pool).sort((a,b)=>(game.seen[a.id]||0)-(game.seen[b.id]||0)):[...pool].sort((a,b)=>a.id-b.id);
  S={mode,list:ordered,i:0,ok:0,wrong:[],dir,fromWrong,shuf,initPos,pool:[...pool]};
  stopTA();COMBO=0;clearHint();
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
  HINTED=HINT.used&&HINT.ids.includes(w.id);
  game.seen[w.id]=Date.now();
  srsMark(w.id,ok);statAdd(ok);onAnswer(ok);
  HINT.ids=HINT.ids.filter(x=>x!==w.id);if(!HINT.ids.length)clearHint();
  HINTED=false;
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
  const opts=shuffle([w,...distract(w,k,3)]);
  let rev=0;
  app.innerHTML=head()+`<div class="q">${esc(q)}${ej?spk(w.en):initHint(w)}</div>${ej?'':'<div class="hint-box" id="hb"></div>'}<div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[k])}</button>`).join('')}${ej?'':'<button class="hbtn" id="hbtn">ヒント（頭文字）</button>'}<button class="unk" id="unk">わからない</button></div><div id="n"></div>`;
  let ans=false;
  if(ej)autoSpeak(w.en);
  setHint(w,()=>hint4(app,w.id));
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
  app.innerHTML=head()+`${listen?`<div class="listen-box">${spkL(w.en,'もう一度聞く')}${spkL(w.en,'ゆっくり聞く','slow')}</div>`:`<div class="q">${esc(w.ja)}${initHint(w)}</div>`}${listen?'<div class="row"><button type="button" id="skipL">音が聞けない（この問題をスキップ）</button></div>':''}<div class="hint-box" id="hb"></div><input type="text" id="a" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="${listen?'聞こえた英単語を入力':'英単語を入力'}"><div class="row"><button class="hbtn" id="hbtn">ヒント</button><button class="unk" id="unk">わからない</button><button class="main" id="go">答え合わせ</button></div><div id="m"></div>`;
  const a=document.getElementById('a'),unk=document.getElementById('unk'),goBtn=document.getElementById('go'),hbtn=document.getElementById('hbtn'),hb=document.getElementById('hb');
  a.focus();
  if(listen){speak(w.en);document.getElementById('skipL').onclick=()=>{S.i++;ty(listen)}}
  setHint(w,n=>hintType(a,w,n));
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
  const opts=shuffle([w,...distract(w,'ja',3)]);
  app.innerHTML=head()+`<div class="listen-box">${spkL(w.en,'もう一度聞く')}${spkL(w.en,'ゆっくり聞く','slow')}</div><div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o.ja)}</button>`).join('')}<button class="unk" id="unk">わからない</button></div><div class="row"><button type="button" id="skipL">音が聞けない（この問題をスキップ）</button></div><div id="n"></div>`;
  speak(w.en);
  document.getElementById('skipL').onclick=()=>{S.i++;lc()};
  setHint(w,()=>hint4(app,w.id));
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
