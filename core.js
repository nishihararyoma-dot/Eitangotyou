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
  if(window.ENC_DATA2)list.push({id:'2',enc:window.ENC_DATA2,defTitle:'単語帳 2'});
  return list;
}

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
