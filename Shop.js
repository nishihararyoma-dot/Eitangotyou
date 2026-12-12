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
const celebrate=()=>{burst(true);playSnd('lv')};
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
  tab=tab==='voice'?'voice':'theme';
  let items=[];
  let body='';
  if(tab==='theme'){
    body=`<div class="shop-grid">${THEMES.map(t=>{
      const own=t.price===0||owned('th:'+t.id),cur=(game.theme||'def')===t.id;
      const v=t.v||{bg:'#eef0e8',panel:'#f7f8f3',acc:'#5b7f6a',ink:'#2f3a34'};
      return`<div class="shop-card${cur?' cur':''}"><div class="swatch" style="background:${v.bg};border-color:${v.acc}"><i style="background:${v.panel};border:1px solid ${v.acc}"></i><i style="background:${v.acc}"></i><i style="background:${v.ink}"></i></div><b>${esc(t.name)}</b><button type="button" data-th="${t.id}" class="${own?'':'main'}"${cur?' disabled':''}>${cur?'使用中':own?'つかう':'買う（'+t.price+'）'}</button></div>`;
    }).join('')}</div>`;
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
  <div class="shop-tabs"><button type="button" id="stheme" class="${tab==='theme'?'cur':''}">背景テーマ</button><button type="button" id="svoice" class="${tab==='voice'?'cur':''}">特殊な声</button></div>
  <p style="color:var(--sub);font-size:14px;margin:0 0 10px">コインで買います。コインは、正解・コンボ・クリア・レベルアップ・実績・模擬テストなどで貯まります。</p>
  ${body}`;
  document.getElementById('stheme').onclick=()=>shopView('theme');
  document.getElementById('svoice').onclick=()=>shopView('voice');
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
