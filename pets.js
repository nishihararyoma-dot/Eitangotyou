/* ===== ペット(ガチャ・育成・バトル) ===== */
const PTYPES={fire:['ほのお','🔥','#e8602c'],water:['みず','💧','#3b8fd8'],grass:['くさ','🌿','#4a9d4f'],elec:['でんき','⚡','#d9b21c'],ice:['こおり','❄️','#4fb3cf'],light:['ひかり','✨','#d8a63a'],dark:['やみ','🌙','#6a52a3'],normal:['ノーマル','⚪','#8a8f8c']};
const TSTRONG={fire:['grass','ice'],water:['fire'],grass:['water','elec'],elec:['water'],ice:['grass'],light:['dark'],dark:['light']};
function typeMul(a,d){
  if((TSTRONG[a]||[]).includes(d))return 1.5;
  if((TSTRONG[d]||[]).includes(a))return 0.67;
  return 1;
}
const TMOVES={fire:['ひのこ','かえんほうしゃ'],water:['みずでっぽう','なみのり'],grass:['はっぱカッター','ソーラーブレード'],elec:['でんきショック','１０まんボルト'],ice:['こなゆき','ふぶき'],light:['ひかりのたま','ホーリーレイ'],dark:['かげうち','あんこくのつめ']};
// r=レア度(1-4) t=タイプ sec=サブ技のタイプ f=[見た目,名前]×3形態 b=[HP,こうげき,ぼうぎょ]の倍率 sp=固有技 ult=最終形態の必殺技
const PETS=[
 {id:'hiyo',name:'ひよっこ',r:1,t:'fire',sec:'elec',f:[['🐣','ピヨ'],['🐥','ピヨバーン'],['🐓','ファイアコック']],b:[1,1.05,0.95],sp:'フレアダンス',ult:'ブレイズバード'},
 {id:'sakana',name:'ぷるる',r:1,t:'water',sec:'ice',f:[['🐟','プルル'],['🐠','ヒレッター'],['🦈','ジョーズキング']],b:[1.05,1,1],sp:'アクアターン',ult:'オーシャンバイト'},
 {id:'mushi',name:'むしむし',r:1,t:'grass',sec:'light',f:[['🐛','ムシィ'],['🦋','ヒラリン'],['🦚','ガーデンクイーン']],b:[1,0.95,1.1],sp:'りんぷんシャワー',ult:'フラワーカーニバル'},
 {id:'neko',name:'ごろにゃ',r:1,t:'elec',sec:'fire',f:[['🐱','ニャッピ'],['🐯','ビリトラ'],['🐅','ライガーゴルド']],b:[0.95,1.1,0.95],sp:'スパークネイル',ult:'サンダーファング'},
 {id:'kuma',name:'ぽーるん',r:2,t:'ice',sec:'water',f:[['🐧','ペンタ'],['🐻‍❄️','シロクマン'],['🦣','マンモスキング']],b:[1.1,1,1.1],sp:'こおりのバウンド',ult:'ブリザードクラッシュ'},
 {id:'kitsune',name:'こんこん',r:2,t:'fire',sec:'dark',f:[['🦊','コンタ'],['🐺','フレアウルフ'],['🐲','ゴウリュウ']],b:[1,1.1,1],sp:'きつねび',ult:'ほむらのおたけび'},
 {id:'tako',name:'ぷくぷく',r:2,t:'water',sec:'dark',f:[['🐙','タコッチ'],['🦑','イカロス'],['🐋','ダイオウホエル']],b:[1.1,1,1.05],sp:'すみのうず',ult:'しおふきストーム'},
 {id:'usagi',name:'ぴょんた',r:2,t:'grass',sec:'light',f:[['🐰','ピョン'],['🐇','ハイラビ'],['🦌','フォレストディア']],b:[1,1.05,1.05],sp:'みどりのダッシュ',ult:'しんりんのさけび'},
 {id:'fukurou',name:'ほーほー',r:3,t:'light',sec:'grass',f:[['🦉','ホホロウ'],['🕊️','ルミナバード'],['🦅','ホーリーイーグル']],b:[1,1.15,1],sp:'ひかりのつばさ',ult:'ジャッジメントダイブ'},
 {id:'kuro',name:'やみねこ',r:3,t:'dark',sec:'ice',f:[['🐈‍⬛','クロニャ'],['🦇','バットナイト'],['🦂','ナイトスコーピオ']],b:[0.95,1.15,1],sp:'かげぬい',ult:'ミッドナイトスティング'},
 {id:'rai',name:'かみなり',r:3,t:'elec',sec:'ice',f:[['🐹','ビリリン'],['🐿️','スパークリス'],['🦁','ライジンレオ']],b:[1,1.15,1],sp:'ほうでんダッシュ',ult:'ライジングボルト'},
 {id:'ryu',name:'ひょうりゅう',r:3,t:'ice',sec:'fire',f:[['🦎','ヒョウトカ'],['🐊','ブリザードワニ'],['🦖','ゼロレックス']],b:[1.1,1.05,1.1],sp:'こおりのしっぽ',ult:'アブソリュートゼロ'},
 {id:'sui',name:'みずのかみ',r:4,t:'water',sec:'ice',f:[['🐳','ホエルン'],['🐬','イルカロード'],['🐉','アクアロード']],b:[1.15,1.15,1.15],sp:'うずしおのうた',ult:'だいかいしょう'},
 {id:'hou',name:'ひかりのかみ',r:4,t:'light',sec:'fire',f:[['🐤','ヒカリン'],['🦢','シャイニースワン'],['🦄','ホーリーコーン']],b:[1.15,1.15,1.15],sp:'めぐみのひかり',ult:'ぜんちのひかり'}
];
const PETS_BY=Object.fromEntries(PETS.map(p=>[p.id,p]));
const RAR=[null,{n:'★',refund:20},{n:'★★',refund:50},{n:'★★★',refund:120},{n:'★★★★',refund:300}];
const QNAME={e:'英→日',j:'日→英',l:'リスニング',s:'スペル'};
const GACHA_COST=100,MAXLV=60;
const FOODS=[['おやつ',10,20],['ごちそう',50,120],['とくせいフード',200,600]];

function PS(){
  game.pets=game.pets||{};
  const P=game.pets;
  P.own=P.own||{};P.active=P.active||'';P.pity=P.pity||0;P.dex=P.dex||{};P.wins=P.wins||0;P.free=!!P.free;P.cfg=P.cfg||{diff:1,block:true};
  return P;
}
const petNeed=lv=>20+8*lv;
const formOf=lv=>lv>=36?2:lv>=16?1:0;
const petName=p=>PETS_BY[p.id].f[p.form][1];
const petCanEvolve=p=>formOf(p.lv)>p.form;
function petStat(p){
  const sp=PETS_BY[p.id],r=sp.r;
  const fm=[1,1.22,1.5][p.form],dm=1+0.08*(p.dup||0);
  return{
    hp:Math.floor((36+r*4+5.5*p.lv)*sp.b[0]*fm*dm),
    atk:Math.floor((7+r*1.5+1.7*p.lv)*sp.b[1]*fm*dm),
    def:Math.floor((5+r+1.2*p.lv)*sp.b[2]*fm*dm)
  };
}
function petMoves(p){
  const sp=PETS_BY[p.id],T=sp.t,pp=(p.dup||0)>=2?2:0;
  const list=[
    {id:'tackle',n:'たいあたり',t:'normal',pow:45,q:'e',pp:20,k:'atk',lv:1},
    {id:'t1',n:TMOVES[T][0],t:T,pow:55,q:'e',pp:12,k:'atk',lv:1},
    {id:'sec',n:TMOVES[sp.sec][0],t:sp.sec,pow:55,q:'e',pp:12,k:'atk',lv:8},
    {id:'heal',n:'いやしのいのり',t:'light',pow:0,q:'e',pp:4,k:'heal',lv:12},
    {id:'t2',n:TMOVES[T][1],t:T,pow:80,q:'j',pp:8,k:'atk',lv:16},
    {id:'guard',n:'まもりのかまえ',t:'normal',pow:0,q:'e',pp:4,k:'guard',lv:18},
    {id:'sp',n:sp.sp,t:T,pow:95,q:'l',pp:5,k:'atk',lv:24},
    {id:'ult',n:sp.ult,t:T,pow:140,q:'s',pp:2,k:'atk',lv:36,form:2}
  ];
  return list.map(m=>({...m,pp:m.pp+pp,have:p.lv>=m.lv&&(!m.form||p.form>=m.form)}));
}
function typeChip(t){const x=PTYPES[t];return`<span class="tchip" style="background:${x[2]}">${x[1]}${x[0]}</span>`}
function petSprite(id,form,size,dup){
  const sp=PETS_BY[id],c=PTYPES[sp.t][2];
  const sz=Math.round(size*(1+0.1*form));
  return`<span class="petbox f${form}" style="--pc:${c}"><span class="pet f${form}" style="font-size:${sz}px">${sp.f[form][0]}</span>${(dup||0)>=5?'<span class="crown">👑</span>':''}</span>`;
}
const stars=d=>'★'.repeat(d||0)+'☆'.repeat(5-(d||0));

/* ---- 経験値・進化 ---- */
function petGain(n,id){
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
  saveGame();
  return info;
}
function petEvolve(id){
  const p=PS().own[id];if(!p||!petCanEvolve(p))return;
  const old=p.form,oldName=petName(p);
  p.form++;saveGame();
  const newName=petName(p),sp=PETS_BY[id];
  const gained=petMoves(p).filter(m=>m.have&&!petMoves({...p,form:old}).find(o=>o.id===m.id&&o.have));
  celebrate();achCheck();
  app.innerHTML=`<h1>しんか！</h1>
  <div class="evo"><div>${petSprite(id,old,90,p.dup)}</div><div class="evo-arrow">▶</div><div class="evo-new">${petSprite(id,p.form,90,p.dup)}</div></div>
  <p style="text-align:center"><b>${esc(oldName)}</b> は <b>${esc(newName)}</b> に しんかした！</p>
  <p style="text-align:center;color:var(--sub)">ステータスが 大きく アップ${gained.length?'　新しい わざ: '+gained.map(m=>esc(m.n)).join('、'):''}</p>
  <div class="row"><button class="main" id="evb">ペットを見る</button></div>`;
  document.getElementById('evb').onclick=()=>petDetail(id);
}

/* ---- ガチャ ---- */
function gachaOnce(forceHigh){
  const P=PS();P.pity++;
  let r;
  if(P.pity>=50)r=4;
  else if(forceHigh)r=Math.random()<0.8?3:4;
  else{const x=Math.random()*100;r=x<2?4:x<12?3:x<40?2:1}
  if(r===4)P.pity=0;
  const pool=PETS.filter(p=>p.r===r),sp=pool[Math.floor(Math.random()*pool.length)];
  const res={sp,isNew:false,dup:0,refund:0},own=P.own[sp.id];
  if(!own){P.own[sp.id]={id:sp.id,lv:1,xp:0,dup:0,form:0};res.isNew=true;if(!P.active)P.active=sp.id}
  else if(own.dup<5){own.dup++;res.dup=own.dup}
  else{res.refund=RAR[r].refund;game.coins=(game.coins||0)+res.refund}
  P.dex[sp.id]=1;
  return res;
}
function gachaRun(n){
  const P=PS();
  const cost=n===1?(P.free?GACHA_COST:0):GACHA_COST*9;
  if((game.coins||0)<cost){toast('コインが足りません','dm');return}
  game.coins=(game.coins||0)-cost;
  if(n===1&&!P.free)P.free=true;
  const out=[];
  for(let i=0;i<n;i++)out.push(gachaOnce(n===10&&i===9&&!out.some(o=>o.sp.r>=3)));
  saveGame();achCheck();
  app.innerHTML=`<div class="head"><span>ペットガチャ</span></div><div class="egg shake">🥚</div><p style="text-align:center;color:var(--sub)">なにが うまれるかな…</p>`;
  playSnd('cb');
  setTimeout(()=>gachaResult(out),1100);
}
function gachaResult(list){
  const best=Math.max(...list.map(o=>o.sp.r));
  if(best>=3)celebrate();else playSnd('ok');
  const P=PS();
  app.innerHTML=`<div class="head"><span>ガチャ結果　コイン <b>${game.coins||0}</b></span><button id="gback">戻る</button></div>
  <div class="gres">${list.map(o=>`<div class="gcard r${o.sp.r}">${petSprite(o.sp.id,0,58)}<b>${esc(o.sp.f[0][1])}</b><span class="rar">${RAR[o.sp.r].n}</span>${typeChip(o.sp.t)}<span class="gtag">${o.isNew?'NEW!':o.dup?'凸'+o.dup+'！':'かけら +'+o.refund+'コイン'}</span></div>`).join('')}</div>
  <div class="row"><button class="main" id="g1b">${P.free?'もう1回（'+GACHA_COST+'）':'もう1回（無料）'}</button><button class="main" id="g10b">10連（${GACHA_COST*9}）</button></div>`;
  document.getElementById('gback').onclick=()=>petHub('gacha');
  document.getElementById('g1b').onclick=()=>gachaRun(1);
  document.getElementById('g10b').onclick=()=>gachaRun(10);
}

/* ---- ハブ(育成・ガチャ・バトル・図鑑) ---- */
let PBP=[];
function petHub(tab,pool){
  if(pool&&pool.length)PBP=pool;
  const P=PS(),have=Object.keys(P.own).length;
  tab=['grow','gacha','battle','dex'].includes(tab)?tab:(have?'grow':'gacha');
  const tabs=[['grow','育成'],['gacha','ガチャ'],['battle','バトル'],['dex','図鑑']];
  let body='';
  if(tab==='grow'){
    body=have?`<div class="shop-grid">${Object.values(P.own).map(p=>{
      const sp=PETS_BY[p.id];
      return`<div class="shop-card pcard${P.active===p.id?' cur':''}" data-pd="${p.id}" style="align-items:center;cursor:pointer">${petSprite(p.id,p.form,60,p.dup)}<b>${esc(petName(p))}</b><span class="lvsub">Lv.${p.lv}　${stars(p.dup)}</span>${typeChip(sp.t)}${petCanEvolve(p)?'<span class="gtag">しんか できる！</span>':''}${P.active===p.id?'<span class="lvsub">あいぼう</span>':''}</div>`;
    }).join('')}</div>`:'<p style="color:var(--sub)">まだ ペットがいません。「ガチャ」で なかまを むかえよう。</p>';
  }else if(tab==='gacha'){
    body=`<div class="egg">🥚</div>
    <p style="text-align:center">所持コイン <b>${game.coins||0}</b></p>
    <p class="lvsub" style="text-align:center">★★★★が出るまで 最大あと${50-P.pity}回（天井）／ 10連は ★★★以上が1体確定</p>
    <div class="row"><button class="main" id="g1">${P.free?'1回（'+GACHA_COST+'）':'初回 無料 1回'}</button><button class="main" id="g10">10連（${GACHA_COST*9}）</button></div>
    <p class="lvsub" style="margin-top:12px">同じペットが出ると「凸」が上がります（最大5）。凸が上がるほど強くなり、5で「覚醒」します。凸が最大のあとは、かけらがコインに変わります。</p>
    <p class="lvsub">出現率: ★ 60% / ★★ 28% / ★★★ 10% / ★★★★ 2%</p>`;
  }else if(tab==='battle'){
    body=have?'<div id="pbprep"></div>':'<p style="color:var(--sub)">バトルには ペットが必要です。「ガチャ」で なかまを むかえよう。</p>';
  }else{
    body=`<p class="lvsub">発見 ${Object.keys(P.dex).length} / ${PETS.length}　　バトル勝利 ${P.wins}回</p><div class="shop-grid">${PETS.map(sp=>{
      const seen=P.dex[sp.id],own=P.own[sp.id];
      return`<div class="shop-card" style="align-items:center">${seen?petSprite(sp.id,own?own.form:0,52,own?own.dup:0):'<span style="font-size:52px;filter:grayscale(1) brightness(.3)">❓</span>'}<b>${seen?esc(sp.name):'？？？'}</b><span class="lvsub">${RAR[sp.r].n}</span>${seen?typeChip(sp.t):''}${own?`<span class="lvsub">${sp.f.map(f=>f[0]).join(' ▶ ')}</span>`:''}</div>`;
    }).join('')}</div>`;
  }
  app.innerHTML=`<div class="head"><span>ペット　コイン <b>${game.coins||0}</b></span><button onclick="home()">戻る</button></div>
  <div class="shop-tabs">${tabs.map(([k,n])=>`<button type="button" data-tab="${k}" class="${k===tab?'cur':''}">${n}</button>`).join('')}</div>
  ${body}`;
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>petHub(b.dataset.tab));
  app.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>petDetail(b.dataset.pd));
  if(tab==='gacha'){document.getElementById('g1').onclick=()=>gachaRun(1);document.getElementById('g10').onclick=()=>gachaRun(10)}
  if(tab==='battle'&&have)pbPrep();
}

function petDetail(id){
  const P=PS(),p=P.own[id];if(!p)return petHub('grow');
  const sp=PETS_BY[id],st=petStat(p),mv=petMoves(p),need=petNeed(p.lv);
  const canEvo=petCanEvolve(p),maxed=p.lv>=MAXLV;
  const pct=maxed?100:Math.round(p.xp/need*100);
  const nextEvo=p.form<2?(p.form===0?16:36):0;
  app.innerHTML=`<div class="head"><span>${esc(petName(p))}</span><button id="pdback">戻る</button></div>
  <div style="text-align:center;margin:6px 0">${petSprite(id,p.form,110,p.dup)}</div>
  <div style="text-align:center"><b style="font-size:22px">${esc(petName(p))}</b>　${typeChip(sp.t)}　<span class="rar">${RAR[sp.r].n}</span><br><span class="lvsub">${esc(sp.name)}　${sp.f.map((f,i)=>i===p.form?'<b>'+f[0]+'</b>':'<span style="opacity:.45">'+f[0]+'</span>').join(' ▶ ')}</span></div>
  <div class="lvbox" style="margin-top:10px"><div><b>Lv.${p.lv}</b>${maxed?'　MAX':'　あと '+(need-p.xp)+' EXP'}<span style="float:right">凸 ${stars(p.dup)}</span></div><div class="lvbar"><i style="width:${pct}%"></i></div><div class="lvsub">HP ${st.hp}　こうげき ${st.atk}　ぼうぎょ ${st.def}</div></div>
  ${canEvo?'<div class="row"><button class="main" id="pdevo">しんかさせる！</button></div>':(nextEvo?`<p class="lvsub">Lv.${nextEvo} で しんか できます</p>`:'<p class="lvsub">さいしゅう しんかを おえています</p>')}
  <p class="lvsub">凸の こうか: 全ステータス +8%/凸　凸2: わざのPP +2　凸4: きゅうしょ(15%)　凸5: 覚醒（👑）</p>
  <h2>おぼえた わざ</h2>
  <div class="list">${mv.map(m=>`<div style="${m.have?'':'opacity:.45'}"><div style="flex:1"><b>${PTYPES[m.t][1]} ${esc(m.n)}</b><br><span>${m.k==='atk'?'威力'+m.pow:m.k==='heal'?'かいふく':'ぼうぎょ'}　${QNAME[m.q]}　PP ${m.pp}${m.have?'':'　／　'+(m.form?'しんか2回目 + Lv.'+m.lv:'Lv.'+m.lv)+' で習得'}</span></div></div>`).join('')}</div>
  <h2>えさ</h2>
  <div class="row">${FOODS.map((f,i)=>`<button type="button" data-food="${i}"${maxed||(game.coins||0)<f[1]?' disabled':''}>${f[0]}<br><span class="lvsub">${f[1]}コイン／EXP+${f[2]}</span></button>`).join('')}</div>
  <div class="row"><button type="button" id="pdact"${P.active===id?' disabled':''}>${P.active===id?'いま あいぼう':'あいぼうに する'}</button></div>
  <p class="lvsub">あいぼうは、どのモードで正解しても少しずつ経験値をもらえます。</p>`;
  document.getElementById('pdback').onclick=()=>petHub('grow');
  document.getElementById('pdact').onclick=()=>{P.active=id;saveGame();petDetail(id)};
  const ev=document.getElementById('pdevo');if(ev)ev.onclick=()=>petEvolve(id);
  app.querySelectorAll('[data-food]').forEach(b=>b.onclick=()=>{
    const f=FOODS[+b.dataset.food];
    if((game.coins||0)<f[1]){toast('コインが足りません','dm');return}
    game.coins-=f[1];petGain(f[2],id);saveGame();playSnd('ok');petDetail(id);
  });
}

/* ---- バトル ---- */
let PB=null;
function calcDamage(att,def,m,mult){
  const tm=typeMul(m.t,def.type),stab=m.t===att.type?1.2:1;
  let d=att.st.atk*(m.pow/60)*(30/(def.st.def+30))*0.9*tm*stab*mult*(0.92+Math.random()*0.16);
  let crit=false;
  if(att.dup>=4&&Math.random()<0.15){d*=1.5;crit=true}
  return{dmg:Math.max(1,Math.round(d)),tm,crit};
}
function mkBattler(p,enemy,mul){
  const sp=PETS_BY[p.id],st=petStat(p),k=enemy?(mul||1):1;
  const moves=petMoves(p).filter(x=>x.have).map(x=>({...x,max:x.pp,left:x.pp}));
  return{id:p.id,name:sp.f[p.form][1],form:p.form,type:sp.t,lv:p.lv,dup:p.dup||0,
    st:{atk:Math.round(st.atk*k),def:Math.round(st.def*k)},max:Math.round(st.hp*k),hp:Math.round(st.hp*k),moves,guard:0};
}
function mkEnemy(myLv,diff){
  const bag=[];PETS.forEach(s=>{for(let i=0;i<[0,5,3,2,1][s.r];i++)bag.push(s)});
  const sp=bag[Math.floor(Math.random()*bag.length)];
  const lv=Math.max(1,Math.min(MAXLV,myLv+[-3,0,4][diff]+Math.floor(Math.random()*3)-1));
  return mkBattler({id:sp.id,lv,dup:0,form:formOf(lv)},true,[0.95,1.15,1.35][diff]);
}
function pbWord(){
  if(!PB.q.length)PB.q=shuffle([...PB.pool]).sort((a,b)=>(game.seen[a.id]||0)-(game.seen[b.id]||0));
  return PB.q.shift();
}
function pbPrep(){
  const P=PS(),box=document.getElementById('pbprep');if(!box)return;
  const owned=Object.values(P.own);
  if(!P.own[P.active])P.active=owned[0].id;
  const pool=PBP.length?PBP:W;
  box.innerHTML=`<label for="pbsel">たたかう ペット</label>
  <select id="pbsel">${owned.map(p=>`<option value="${p.id}"${p.id===P.active?' selected':''}>${esc(petName(p))}　Lv.${p.lv}　凸${p.dup||0}</option>`).join('')}</select>
  <label for="pbd">あいての つよさ</label>
  <select id="pbd"><option value="0">やさしい（Lv-3）</option><option value="1">ふつう</option><option value="2">つよい（Lv+4）</option></select>
  <label class="chk"><input type="checkbox" id="pbb"${P.cfg.block?' checked':''}>ブロック問題（あいての こうげきを 英単語で ふせぐ）</label>
  <p class="lvsub">出題範囲: ホームで選んだ範囲（${pool.length}語）。わざを使うたびに英単語の問題が出ます。</p>
  <div class="lvbox"><b>タイプ相性</b><div class="lvsub">ほのお→くさ・こおり／みず→ほのお／くさ→みず・でんき／でんき→みず／こおり→くさ／ひかり⇄やみ</div></div>
  <button class="main" id="pbgo" style="margin-top:10px">バトル開始！</button>`;
  document.getElementById('pbd').value=String(P.cfg.diff);
  document.getElementById('pbgo').onclick=()=>{
    P.active=document.getElementById('pbsel').value;
    P.cfg.diff=parseInt(document.getElementById('pbd').value,10)||0;
    P.cfg.block=document.getElementById('pbb').checked;
    saveGame();pbStart(pool);
  };
}
function pbStart(pool){
  const P=PS(),p=P.own[P.active];if(!p)return;
  if(W.length<4){alert('バトルには4語以上のデータが必要です');return}
  PB={myId:p.id,me:mkBattler(p,false),en:mkEnemy(p.lv,P.cfg.diff),pool:[...pool],q:[],turn:1,block:P.cfg.block,ok:0,ng:0,wrong:[],fx:{},startLv:p.lv};
  S={mode:'pb',list:[],i:0,ok:0,wrong:[],dir:'ej',fromWrong:false,pool:[...pool]};
  COMBO=0;
  PS().dex[PB.en.id]=1;
  pbMenu('やせいの '+PB.en.name+' が あらわれた！');
}
function pbField(){
  const card=(b,side)=>`<div class="pb-card ${side}"><div class="pb-name">${esc(b.name)} <span class="pb-lv">Lv.${b.lv}</span> ${typeChip(b.type)}${b.guard?' 🛡️':''}</div><div class="pb-hp"><i class="${b.hp/b.max<0.25?'low':''}" style="width:${Math.max(0,b.hp)/b.max*100}%"></i></div><div class="pb-hpt">${Math.max(0,b.hp)} / ${b.max}</div></div>`;
  const e=PB.en,m=PB.me,fx=PB.fx||{};
  return`<div class="pb-field"><div class="pb-row">${card(e,'en')}<div class="pb-sprite${fx.en?' hit':''}">${petSprite(e.id,e.form,84)}</div></div><div class="pb-row me"><div class="pb-sprite${fx.me?' hit':''}">${petSprite(m.id,m.form,84,m.dup)}</div>${card(m,'me')}</div></div>`;
}
function pbScreen(panel){
  app.innerHTML=`<div class="head"><span>ペットバトル　ターン${PB.turn}　COMBO ${COMBO}</span><button id="pbquit">やめる</button></div>${pbField()}<div id="pbp">${panel}</div>`;
  document.getElementById('pbquit').onclick=()=>{if(confirm('バトルを やめますか？（ごほうびは もらえません）')){document.onkeydown=null;PB=null;petHub('battle')}};
  PB.fx={};
}
function pbMenu(msg){
  const grid=PB.me.moves.map((mv,i)=>{
    const tm=mv.k==='atk'?typeMul(mv.t,PB.en.type):1;
    const eff=tm>1?'<b class="eff up">こうかばつぐん</b>':tm<1?'<b class="eff dn">いまひとつ</b>':'';
    return`<button type="button" class="pb-mv" data-mv="${i}"${mv.left<=0?' disabled':''} style="border-color:${PTYPES[mv.t][2]}"><span class="mvn">${PTYPES[mv.t][1]} ${esc(mv.n)}</span><span class="mvs">${mv.k==='atk'?'威力'+mv.pow:mv.k==='heal'?'かいふく':'ぼうぎょ'}　${QNAME[mv.q]}　PP ${mv.left}/${mv.max}</span>${eff}</button>`;
  }).join('');
  pbScreen(`<div class="pb-msg">${esc(msg||'どうする？ わざを えらぼう')}</div><div class="pb-moves">${grid}</div>`);
  app.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>pbPlayMove(+b.dataset.mv));
}
function pbShowResult(lines,w,ok,next){
  const learn=w?`<div class="pb-learn ${ok?'ok':'ng'}"><b>${esc(w.en)}</b>${spk(w.en)}　${esc(w.ja)}${nt(w)}</div>`:'';
  pbScreen(`<div class="pb-msg">${lines.map(esc).join('<br>')}</div>${learn}<div class="row"><button class="main" id="pbnx">つぎへ</button></div>`);
  if(w)autoSpeak(w.en);
  document.getElementById('pbnx').onclick=next;
}
function pbQuestion(kind,w,title,cb){
  const panel=document.getElementById('pbp');
  let answered=false;
  const finish=ok=>{
    if(answered)return;answered=true;document.onkeydown=null;
    mark(w,ok);
    if(ok)PB.ok++;else{PB.ng++;if(!PB.wrong.includes(w.id))PB.wrong.push(w.id)}
    cb(ok);
  };
  if(kind==='s'){
    panel.innerHTML=`<div class="pb-msg">${esc(title)}</div><div class="pb-q"><div class="q">${esc(w.ja)}</div><input type="text" id="pbin" placeholder="英単語を入力" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"><div class="row"><button id="pbno">わからない</button><button class="main" id="pbgo2">こうげき！</button></div></div>`;
    const nz=t=>String(t).toLowerCase().replace(/[()（）]/g,' ').replace(/\s+/g,' ').trim();
    const go=()=>finish(nz(document.getElementById('pbin').value)===nz(w.en));
    document.getElementById('pbgo2').onclick=go;
    document.getElementById('pbno').onclick=()=>finish(false);
    document.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
    document.getElementById('pbin').focus();
    return;
  }
  const toJa=kind==='e'||kind==='l',key=toJa?'ja':'en';
  const opts=shuffle([w,...shuffle(W.filter(x=>x.id!==w.id&&x[key]!==w[key])).slice(0,3)]);
  const qHtml=kind==='l'?`<div class="row">${spkL(w.en,'聞く')}${spkL(w.en,'ゆっくり','slow')}</div>`:`<div class="q">${esc(toJa?w.en:w.ja)}${toJa?spk(w.en):''}</div>`;
  panel.innerHTML=`<div class="pb-msg">${esc(title)}</div>${qHtml}<div class="opts">${opts.map(o=>`<button data-i="${o.id}">${esc(o[key])}</button>`).join('')}</div>`;
  if(kind==='l'&&TTS.ok)speak(w.en);else if(toJa)autoSpeak(w.en);
  panel.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.i===w.id;
    b.classList.add(ok?'ok':'ng');
    if(!ok)panel.querySelectorAll('.opts button').forEach(x=>{if(+x.dataset.i===w.id)x.classList.add('ok')});
    panel.querySelectorAll('.opts button').forEach(x=>{x.disabled=true});
    setTimeout(()=>finish(ok),ok?250:700);
  });
}
function pbPlayMove(i){
  const mv=PB.me.moves[i];if(!mv||mv.left<=0)return;
  const w=pbWord();
  const kind=mv.q==='l'&&!TTS.ok?'j':mv.q;
  pbQuestion(kind,w,mv.n+'！ ことばに こたえて わざを はなて！',ok=>pbResolveMine(mv,ok,w));
}
function pbResolveMine(mv,ok,w){
  const me=PB.me,en=PB.en;mv.left--;
  const lines=[];
  if(mv.k==='atk'){
    if(!ok)lines.push('こたえが あやふやで ちからが でない…');
    const r=calcDamage(me,en,mv,ok?1+0.04*Math.min(COMBO,10):0.35);
    en.hp=Math.max(0,en.hp-r.dmg);PB.fx={en:true};
    lines.push(me.name+' の '+mv.n+'！ '+en.name+' に '+r.dmg+' ダメージ！');
    if(r.tm>1)lines.push('こうかは ばつぐんだ！');
    if(r.tm<1)lines.push('こうかは いまひとつ…');
    if(r.crit)lines.push('きゅうしょに あたった！');
  }else if(mv.k==='heal'){
    const h=Math.round(me.max*(ok?0.35:0.12));me.hp=Math.min(me.max,me.hp+h);
    lines.push(me.name+' は '+h+' かいふくした！');
  }else{
    me.guard=ok?0.6:0.25;
    lines.push(me.name+' は みを まもっている！（つぎの ダメージ '+Math.round(me.guard*100)+'%カット）');
  }
  pbShowResult(lines,w,ok,()=>{if(en.hp<=0)return pbEnd(true);pbEnemyTurn()});
}
function pbEnemyPick(){
  const e=PB.en,ms=e.moves.filter(m=>m.left>0);
  if(e.hp<e.max*0.4&&Math.random()<0.35){const h=ms.find(m=>m.k==='heal');if(h)return h}
  const atk=ms.filter(m=>m.k==='atk');
  return atk.length?atk[Math.floor(Math.random()*atk.length)]:{id:'tackle',n:'たいあたり',t:'normal',pow:45,q:'e',k:'atk',left:1};
}
function pbEnemyTurn(){
  const en=PB.en,mv=pbEnemyPick();
  mv.left--;
  if(mv.k==='heal'){
    const h=Math.round(en.max*0.3);en.hp=Math.min(en.max,en.hp+h);
    pbShowResult([en.name+' の '+mv.n+'！ '+h+' かいふくした！'],null,null,()=>{PB.turn++;pbMenu()});
    return;
  }
  if(mv.k==='guard'){
    pbShowResult([en.name+' は みを まもっている！'],null,null,()=>{PB.turn++;pbMenu()});
    return;
  }
  if(PB.block){
    const w=pbWord();
    pbScreen('');
    pbQuestion(Math.random()<0.5?'e':'j',w,en.name+' の '+mv.n+'！ ブロックしろ！',ok=>pbEnemyHit(mv,ok,w));
  }else pbEnemyHit(mv,null,null);
}
function pbEnemyHit(mv,ok,w){
  const me=PB.me,en=PB.en;
  const r=calcDamage(en,me,mv,ok===true?0.5:1);
  let d=r.dmg;
  const lines=[en.name+' の '+mv.n+'！'];
  if(ok===true)lines.push('ブロック せいこう！ ダメージが はんげん！');
  if(me.guard){d=Math.max(1,Math.round(d*(1-me.guard)));me.guard=0;lines.push('まもりのかまえで ダメージを おさえた！')}
  me.hp=Math.max(0,me.hp-d);PB.fx={me:true};
  lines.push(me.name+' は '+d+' ダメージを うけた！');
  if(r.tm>1)lines.push('こうかは ばつぐんだ…！');
  if(r.tm<1)lines.push('こうかは いまひとつだ。');
  pbShowResult(lines,w,ok,()=>{if(me.hp<=0)return pbEnd(false);PB.turn++;pbMenu()});
}
function pbEnd(win){
  document.onkeydown=null;
  const P=PS(),e=PB.en,id=PB.myId,p=P.own[id];
  const wrongWords=PB.wrong.map(i=>byId[i]).filter(Boolean);
  let gain='';
  if(win){
    const coins=20+e.lv*2,xp=30+e.lv*4+e.form*10;
    P.wins++;P.dex[e.id]=1;
    coinAdd(coins,'バトル勝利');
    const info=petGain(xp,id);
    gain=`コイン +${coins}　${esc(petName(p))} EXP +${xp}${info&&info.lvUp?'　Lv.'+info.from+' → Lv.'+p.lv:''}${petCanEvolve(p)?'<br><b>しんか できる！ ペット画面で しんかさせよう</b>':''}`;
    achCheck();celebrate();
  }else{
    petGain(8,id);
    gain=`${esc(petName(p))} EXP +8（やられても ことばは おぼえたよ）`;
  }
  saveGame();
  app.innerHTML=`<h1>${win?'しょうり！':'まけてしまった…'}</h1>
  <div style="text-align:center">${petSprite(id,p.form,90,p.dup)}</div>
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
