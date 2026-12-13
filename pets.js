/* ===== ペット(ガチャ・育成・バトル) ===== */
// タイプ: ほのお→くさ / みず→ほのお / くさ→みず / ひかり⇄やみ
const PTYPES={fire:['ほのお','🔥','#e8602c'],water:['みず','💧','#3b8fd8'],grass:['くさ','🌿','#4a9d4f'],dark:['やみ','🌙','#7a5fc0'],light:['ひかり','✨','#d8a63a'],normal:['ノーマル','⚪','#8a8f8c']};
const TSTRONG={fire:['grass'],water:['fire'],grass:['water'],dark:['light'],light:['dark']};
const TROW={fire:0,water:1,grass:2,dark:3,light:4};
// 役割: こうげき→サポート→たいきゅう→こうげき
const ROLES={atk:['こうげき特化','⚔️'],tank:['たいきゅう特化','🛡️'],buff:['バフ・デバフ特化','🔮']};
const RCOL={atk:0,tank:3,buff:6};
const RSTRONG={atk:'buff',tank:'atk',buff:'tank'};
const RMUL={atk:[0.9,1.25,0.85],tank:[1.3,0.8,1.35],buff:[1,0.95,1]};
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
const PETS=SPDEF.map(([t,role,r,f,sp,ult])=>({id:t+'_'+role,t,role,r,f,sp,ult,name:f[0],row:TROW[t],col:RCOL[role]}));
const PETS_BY=Object.fromEntries(PETS.map(p=>[p.id,p]));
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
const WFOODS=[['みがき粉',10,20],['はがね',50,120],['神鋼',200,600]];
const RAR=[null,{n:'★',refund:20},{n:'★★',refund:50},{n:'★★★',refund:120},{n:'★★★★',refund:300}];
const DK={1:'e',2:'j',3:'l',4:'sh',5:'s'};
const QNAME={e:'英→日（4択）',j:'日→英（4択）',l:'リスニング',sh:'スペル（ヒントあり）',s:'スペル入力'};
const dots=d=>'●'.repeat(d)+'○'.repeat(5-d);
const GACHA_COST=100,MAXLV=60;
const FOODS=[['おやつ',10,20],['ごちそう',50,120],['とくせいフード',200,600]];

function PS(){
  game.pets=game.pets||{};
  const P=game.pets;
  P.own=P.own||{};P.active=P.active||'';P.pity=P.pity||0;P.dex=P.dex||{};P.wins=P.wins||0;P.free=!!P.free;P.cfg=P.cfg||{diff:1,block:true};P.weapons=P.weapons||{};P.wdex=P.wdex||{};
  // 旧バージョン(絵文字ペット)のデータを、同じレア度の新ペットに引き継ぐ
  const olds=Object.keys(P.own).filter(id=>!PETS_BY[id]);
  if(olds.length){
    olds.forEach(oid=>{
      const o=P.own[oid];delete P.own[oid];
      const r=OLD_R[oid]||1;
      const pool=PETS.filter(s=>s.r===r);
      const free=pool.filter(s=>!P.own[s.id]);
      const tgt=(free.length?free:pool.filter(s=>true))[0];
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
  return P;
}
const petNeed=lv=>20+8*lv;
const formOf=lv=>lv>=36?2:lv>=16?1:0;
const petName=p=>PETS_BY[p.id].f[p.form];
const petCanEvolve=p=>formOf(p.lv)>p.form;
function petStat(p){
  const sp=PETS_BY[p.id],r=sp.r,m=RMUL[sp.role],rb=1+0.04*(r-1);
  const fm=[1,1.22,1.5][p.form],dm=1+0.08*(p.dup||0);
  return{
    hp:Math.floor((36+r*4+5.5*p.lv)*m[0]*rb*fm*dm),
    atk:Math.floor((7+r*1.5+1.7*p.lv)*m[1]*rb*fm*dm),
    def:Math.floor((5+r+1.2*p.lv)*m[2]*rb*fm*dm)
  };
}
const weaponCanEvolve=w=>formOf(w.lv)>w.form;
function weaponStat(wp,sp){
  if(!wp||wp.eq===false)return null;
  const fm=[1,1.3,1.7][wp.form],dm=1+0.1*(wp.dup||0),rb=1+0.04*(sp.r-1);
  const base=(6+1.2*wp.lv)*fm*dm*rb,R=sp.role;
  if(R==='atk')return{atk:base,def:0,hp:0,crit:0.04*(wp.form+1),pot:0,turns:0,heal:0};
  if(R==='tank')return{atk:0,def:base*0.9,hp:base*4.5,crit:0,pot:0,turns:0,heal:0};
  return{atk:base*0.5,def:base*0.5,hp:0,crit:0,pot:0.1*(wp.form+1),turns:wp.form,heal:0.05*(wp.form+1)};
}
function petStatTotal(p){
  const st=petStat(p),ws=weaponStat(PS().weapons[p.id],PETS_BY[p.id]);
  if(!ws)return st;
  return{hp:st.hp+Math.round(ws.hp),atk:st.atk+Math.round(ws.atk),def:st.def+Math.round(ws.def)};
}
function weaponSprite(id,form,size,dup){
  const sp=PETS_BY[id],c=PTYPES[sp.t][2],col=sp.col+form;
  return`<span class="petbox f${form}" style="--pc:${c}"><span class="pspr wspr" style="--s:${size}px;background-position:${col/8*100}% ${sp.row/4*100}%"></span>${(dup||0)>=5?'<span class="crown">👑</span>':''}</span>`;
}
function weaponGain(n,id){
  const wp=PS().weapons[id];
  if(!wp||wp.eq===false||!(n>0))return null;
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
function weaponBonusText(wp,sp){
  const ws=weaponStat({...wp,eq:true},sp);
  if(sp.role==='atk')return`こうげき +${Math.round(ws.atk)}　きゅうしょ率 +${Math.round(ws.crit*100)}%`;
  if(sp.role==='tank')return`ぼうぎょ +${Math.round(ws.def)}　HP +${Math.round(ws.hp)}`;
  return`こうげき・ぼうぎょ +${Math.round(ws.atk)}　バフ・デバフ効果 +${Math.round(ws.pot*100)}%　持続 +${ws.turns}ターン　かいふく +${Math.round(ws.heal*100)}%`;
}
function weaponDetail(id){
  const P=PS(),wp=P.weapons[id];if(!wp)return petHub('weapon');
  const sp=PETS_BY[id],need=petNeed(wp.lv),maxed=wp.lv>=MAXLV;
  const pct=maxed?100:Math.round(wp.xp/need*100);
  const nextEvo=wp.form<2?(wp.form===0?16:36):0;
  const mine=P.own[id];
  app.innerHTML=`<div class="head"><span>${esc(WNAMES[id][wp.form])}</span><button id="wdback">戻る</button></div>
  <div style="text-align:center;margin:6px 0">${weaponSprite(id,wp.form,170,wp.dup)}</div>
  <div style="text-align:center"><b style="font-size:22px">${esc(WNAMES[id][wp.form])}</b><br>${typeChip(sp.t)} ${roleChip(sp.role)} <span class="rar">${RAR[sp.r].n}</span><br><span class="lvsub">${WNAMES[id].map((n,i)=>i===wp.form?'<b>'+esc(n)+'</b>':'<span style="opacity:.5">'+esc(n)+'</span>').join(' ▶ ')}</span></div>
  <div class="lvbox" style="margin-top:10px"><div><b>Lv.${wp.lv}</b>${maxed?'　MAX':'　あと '+(need-wp.xp)+' EXP'}<span style="float:right">凸 ${stars(wp.dup)}</span></div><div class="lvbar"><i style="width:${pct}%"></i></div><div class="lvsub">${esc(weaponBonusText(wp,sp))}</div></div>
  ${weaponCanEvolve(wp)?'<div class="row"><button class="main" id="wdevo">武器を しんかさせる！</button></div>':(nextEvo?`<p class="lvsub">Lv.${nextEvo} で しんか できます</p>`:'<p class="lvsub">さいしゅう しんかを おえています</p>')}
  <p class="lvsub">凸の こうか: ボーナス +10%/凸（5で 覚醒👑）。同じ武器が ガチャで 出ると 凸が 上がります。</p>
  <h2>この武器で 覚える わざ</h2>
  <div class="list">${weaponMoves(sp).map(m=>`<div style="${wp.form>=m.wf?'':'opacity:.45'}"><div style="flex:1"><b>${PTYPES[m.t][1]} ${esc(m.n)}</b><br><span>${mvKind(m)}　むずかしさ ${dots(m.d)}　${QNAME[DK[m.d]]}　PP ${m.pp}${wp.form>=m.wf?'':'　／　武器が 第'+(m.wf+1)+'形態で 習得'}</span></div></div>`).join('')}</div>
  <h2>きたえる</h2>
  <div class="row">${WFOODS.map((f,i)=>`<button type="button" data-wf="${i}"${maxed||(game.coins||0)<f[1]?' disabled':''}>${f[0]}<br><span class="lvsub">${f[1]}コイン／EXP+${f[2]}</span></button>`).join('')}</div>
  <div class="row"><button type="button" id="wdeq">${wp.eq===false?'そうびする':'そうび中（はずす）'}</button></div>
  <p class="lvsub">${mine?esc(petName(mine))+' に 自動で そうびされます。':esc(sp.name)+'（'+esc(sp.f.join('・'))+'）が まだ いません。ガチャで なかまに しよう。'} 武器は、そのペットが バトルや学習で 経験値を もらうと いっしょに 育ちます。</p>`;
  document.getElementById('wdback').onclick=()=>petHub('weapon');
  const ev=document.getElementById('wdevo');if(ev)ev.onclick=()=>weaponEvolve(id);
  document.getElementById('wdeq').onclick=()=>{wp.eq=wp.eq===false;saveGame();weaponDetail(id)};
  app.querySelectorAll('[data-wf]').forEach(b=>b.onclick=()=>{
    const f=WFOODS[+b.dataset.wf];
    if((game.coins||0)<f[1]){toast('コインが足りません','dm');return}
    game.coins-=f[1];
    const was=wp.eq;wp.eq=true;weaponGain(f[2],id);wp.eq=was;
    saveGame();playSnd('ok');weaponDetail(id);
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
function petMoves(p,noW){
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
  const wp=PS().weapons[p.id];
  weaponMoves(sp).forEach(m=>out.push({...m,pp:m.pp+pp,have:!!(wp&&wp.eq!==false&&wp.form>=m.wf)}));
  return out;
}
const mvKind=m=>m.k==='atk'?'威力'+m.pow:m.k==='heal'?'かいふく':m.k==='guard'?'ぼうぎょ'+(m.g?'（'+Math.round(m.g*100)+'%カット）':''):m.k==='multi'?m.label:m.k==='buff'?(m.stat==='atk'?'こうげきUP':'ぼうぎょUP'):(m.stat==='atk'?'あいてのこうげきDOWN':'あいてのぼうぎょDOWN');
function typeChip(t){const x=PTYPES[t];return`<span class="tchip" style="background:${x[2]}">${x[1]}${x[0]}</span>`}
function roleChip(r){const x=ROLES[r];return`<span class="tchip" style="background:#5b6b7a">${x[1]}${x[0]}</span>`}
function petSprite(id,form,size,dup){
  const sp=PETS_BY[id],c=PTYPES[sp.t][2],col=sp.col+form;
  return`<span class="petbox f${form}" style="--pc:${c}"><span class="pspr" style="--s:${size}px;background-position:${col/8*100}% ${sp.row/4*100}%"></span>${(dup||0)>=5?'<span class="crown">👑</span>':''}</span>`;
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
  if(!noW)weaponGain(Math.max(1,Math.round(n/2)),id);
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
function gachaOnce(forceHigh){
  const P=PS();P.pity++;
  let r;
  if(P.pity>=50)r=4;
  else if(forceHigh)r=Math.random()<0.8?3:4;
  else{const x=Math.random()*100;r=x<2?4:x<12?3:x<40?2:1}
  if(r===4)P.pity=0;
  const pool=PETS.filter(p=>p.r===r),sp=pool[Math.floor(Math.random()*pool.length)];
  const kind=Math.random()<0.5?'pet':'weapon';
  const store=kind==='pet'?P.own:P.weapons;
  const res={sp,kind,isNew:false,dup:0,refund:0},own=store[sp.id];
  if(!own){
    store[sp.id]=kind==='pet'?{id:sp.id,lv:1,xp:0,dup:0,form:0}:{id:sp.id,lv:1,xp:0,dup:0,form:0,eq:true};
    res.isNew=true;
    if(kind==='pet'&&!P.active)P.active=sp.id;
  }else if(own.dup<5){own.dup++;res.dup=own.dup}
  else{res.refund=RAR[r].refund;game.coins=(game.coins||0)+res.refund}
  if(kind==='pet')P.dex[sp.id]=1;else P.wdex[sp.id]=1;
  return res;
}
function gachaRun(n){
  const P=PS();
  const cost=n===1?(P.free?GACHA_COST:0):GACHA_COST*10;
  if((game.coins||0)<cost){toast('コインが足りません','dm');return}
  game.coins=(game.coins||0)-cost;
  if(n===1&&!P.free)P.free=true;
  const out=[];
  for(let i=0;i<n;i++)out.push(gachaOnce(n===10&&i===9&&!out.some(o=>o.sp.r>=3)));
  saveGame();achCheck();
  app.innerHTML=`<div class="head"><span>ガチャ</span></div><div class="egg shake">🥚</div><p style="text-align:center;color:var(--sub)">なにが でるかな…</p>`;
  playSnd('cb');
  setTimeout(()=>gachaResult(out),1100);
}
function gachaResult(list){
  const best=Math.max(...list.map(o=>o.sp.r));
  if(best>=3)celebrate();else playSnd('ok');
  const P=PS();
  app.innerHTML=`<div class="head"><span>ガチャ結果　コイン <b>${game.coins||0}</b></span><button id="gback">戻る</button></div>
  <div class="gres">${list.map(o=>{
    const wp=o.kind==='weapon';
    return`<div class="gcard r${o.sp.r}">${wp?weaponSprite(o.sp.id,0,92):petSprite(o.sp.id,0,92)}<b>${esc(wp?WNAMES[o.sp.id][0]:o.sp.f[0])}</b><span class="rar">${RAR[o.sp.r].n}</span><span><span class="tchip" style="background:${wp?'#8a6d3b':'#3b7a8a'}">${wp?'武器':'キャラ'}</span> ${typeChip(o.sp.t)}</span><span class="gtag">${o.isNew?'NEW!':o.dup?'凸'+o.dup+'！':'かけら +'+o.refund+'コイン'}</span></div>`;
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
      const sp=PETS_BY[p.id],wp=P.weapons[p.id];
      return`<div class="shop-card pcard${P.active===p.id?' cur':''}" data-pd="${p.id}" style="align-items:center;cursor:pointer">${petSprite(p.id,p.form,104,p.dup)}<b>${esc(petName(p))}</b><span class="lvsub">Lv.${p.lv}　${stars(p.dup)}</span><span>${typeChip(sp.t)} ${roleChip(sp.role)}</span>${wp&&wp.eq!==false?`<span class="lvsub">武器: ${esc(WNAMES[p.id][wp.form])}</span>`:''}${petCanEvolve(p)?'<span class="gtag">しんか できる！</span>':''}${P.active===p.id?'<span class="lvsub">あいぼう</span>':''}</div>`;
    }).join('')}</div>`:'<p style="color:var(--sub)">まだ ペットがいません。「ガチャ」で なかまを むかえよう。</p>';
  }else if(tab==='weapon'){
    body=`<p class="lvsub">武器は、同じタイプ・同じ役割の ペットに 自動で そうびされます。ガチャで 手に入れ、きたえて しんかさせよう（持っている武器 ${Object.keys(P.weapons).length} / ${PETS.length}）</p><div class="shop-grid">${PETS.map(sp=>{
      const w=P.weapons[sp.id];
      return w?`<div class="shop-card pcard" data-wd="${sp.id}" style="align-items:center;cursor:pointer">${weaponSprite(sp.id,w.form,96,w.dup)}<b>${esc(WNAMES[sp.id][w.form])}</b><span class="lvsub">Lv.${w.lv}　${stars(w.dup)}</span><span>${typeChip(sp.t)} ${roleChip(sp.role)}</span>${weaponCanEvolve(w)?'<span class="gtag">しんか できる！</span>':''}</div>`
        :`<div class="shop-card" style="align-items:center"><span class="petbox"><span class="pspr unk" style="--s:96px"></span></span><b>？？？</b><span class="lvsub">${esc(sp.name)} 用の武器</span></div>`;
    }).join('')}</div>`;
  }else if(tab==='gacha'){
    body=`<div class="egg">🥚</div>
    <p style="text-align:center">所持コイン <b>${game.coins||0}</b></p>
    <p class="lvsub" style="text-align:center">1回 ${GACHA_COST}コイン。<b>キャラ 50% ／ 武器 50%</b> で 出ます。出るのは どちらも 第1形態です。</p>
    <p class="lvsub" style="text-align:center">★★★★が出るまで 最大あと${50-P.pity}回（天井）／ 10連は ★★★以上が1つ確定</p>
    <div class="row"><button class="main" id="g1">${P.free?'1回（'+GACHA_COST+'）':'初回 無料 1回'}</button><button class="main" id="g10">10連（${GACHA_COST*10}）</button></div>
    <p class="lvsub" style="margin-top:12px">同じキャラ・同じ武器が出ると「凸」が上がります（最大5）。凸が最大のあとは、かけらがコインに変わります。キャラも武器も、育てると 第2・第3形態に しんかします。</p>
    <p class="lvsub">出現率: ★ 60% / ★★ 28% / ★★★ 10% / ★★★★ 2%</p>`;
  }else if(tab==='battle'){
    body=have?'<div id="pbprep"></div>':'<p style="color:var(--sub)">バトルには ペットが必要です。「ガチャ」で なかまを むかえよう。</p>';
  }else{
    body=`<p class="lvsub">キャラ 発見 ${Object.keys(P.dex).length} / ${PETS.length}　　バトル勝利 ${P.wins}回</p><div class="shop-grid">${PETS.map(sp=>{
      const seen=P.dex[sp.id],own=P.own[sp.id];
      return`<div class="shop-card" style="align-items:center">${seen?petSprite(sp.id,own?own.form:0,96,own?own.dup:0):'<span class="petbox"><span class="pspr unk" style="--s:96px"></span></span>'}<b>${seen?esc(sp.name):'？？？'}</b><span class="lvsub">${RAR[sp.r].n}</span>${seen?`<span>${typeChip(sp.t)} ${roleChip(sp.role)}</span>`:''}${own?`<span class="lvsub">${sp.f.join(' ▶ ')}</span>`:''}</div>`;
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
  const nextEvo=p.form<2?(p.form===0?16:36):0;
  app.innerHTML=`<div class="head"><span>${esc(petName(p))}</span><button id="pdback">戻る</button></div>
  <div style="text-align:center;margin:6px 0">${petSprite(id,p.form,170,p.dup)}</div>
  <div style="text-align:center"><b style="font-size:22px">${esc(petName(p))}</b><br>${typeChip(sp.t)} ${roleChip(sp.role)} <span class="rar">${RAR[sp.r].n}</span><br><span class="lvsub">${sp.f.map((f,i)=>i===p.form?'<b>'+esc(f)+'</b>':'<span style="opacity:.5">'+esc(f)+'</span>').join(' ▶ ')}</span></div>
  <div class="lvbox" style="margin-top:10px"><div><b>Lv.${p.lv}</b>${maxed?'　MAX':'　あと '+(need-p.xp)+' EXP'}<span style="float:right">凸 ${stars(p.dup)}</span></div><div class="lvbar"><i style="width:${pct}%"></i></div><div class="lvsub">HP ${st.hp}　こうげき ${st.atk}　ぼうぎょ ${st.def}${P.weapons[id]&&P.weapons[id].eq!==false?'（武器のボーナスこみ）':''}</div></div>
  ${canEvo?'<div class="row"><button class="main" id="pdevo">しんかさせる！</button></div>':(nextEvo?`<p class="lvsub">Lv.${nextEvo} で しんか できます</p>`:'<p class="lvsub">さいしゅう しんかを おえています</p>')}
  <p class="lvsub">凸の こうか: 全ステータス +8%/凸　凸2: わざのPP +2　凸4: きゅうしょ(15%)　凸5: 覚醒（👑）</p>
  ${(()=>{const wp=P.weapons[id];return wp?`<h2>そうびの 武器</h2><div class="lvbox" style="display:flex;gap:12px;align-items:center;cursor:pointer" id="pdw">${weaponSprite(id,wp.form,76,wp.dup)}<div style="flex:1"><b>${esc(WNAMES[id][wp.form])}</b>　Lv.${wp.lv}　${stars(wp.dup)}<div class="lvsub">${wp.eq===false?'（そうび していません）':esc(weaponBonusText(wp,sp))}</div></div><span class="lvsub">くわしく ▶</span></div>`:`<h2>そうびの 武器</h2><p class="lvsub">この子に 合う 武器「${esc(WNAMES[id][0])}」は まだ ありません。ガチャで 手に入れよう（ガチャの 約半分は 武器です）。</p>`})()}
  <h2>わざ</h2>
  <p class="lvsub">こうげきに こたえる 問題は、わざが 強いほど むずかしくなります。こたえられないと わざは しっぱいし、あいての ターンです。</p>
  <div class="list">${mv.map(m=>`<div style="${m.have?'':'opacity:.45'}"><div style="flex:1"><b>${PTYPES[m.t][1]} ${esc(m.n)}</b><br><span>${mvKind(m)}　むずかしさ ${dots(m.d)}　${QNAME[DK[m.d]]}　PP ${m.pp>=90?'∞':m.pp}${m.have?'':'　／　'+(m.src==='weapon'?'武器が 第'+(m.wf+1)+'形態で 習得':(m.form?'しんか2回目 + Lv.'+m.lv:'Lv.'+m.lv)+' で習得')}</span></div></div>`).join('')}</div>
  <h2>えさ</h2>
  <div class="row">${FOODS.map((f,i)=>`<button type="button" data-food="${i}"${maxed||(game.coins||0)<f[1]?' disabled':''}>${f[0]}<br><span class="lvsub">${f[1]}コイン／EXP+${f[2]}</span></button>`).join('')}</div>
  <div class="row"><button type="button" id="pdact"${P.active===id?' disabled':''}>${P.active===id?'いま あいぼう':'あいぼうに する'}</button></div>
  <p class="lvsub">あいぼうは、どのモードで正解しても少しずつ経験値をもらえます。</p>`;
  document.getElementById('pdback').onclick=()=>petHub('grow');
  document.getElementById('pdact').onclick=()=>{P.active=id;saveGame();petDetail(id)};
  const ev=document.getElementById('pdevo');if(ev)ev.onclick=()=>petEvolve(id);
  const pw=document.getElementById('pdw');if(pw)pw.onclick=()=>weaponDetail(id);
  app.querySelectorAll('[data-food]').forEach(b=>b.onclick=()=>{
    const f=FOODS[+b.dataset.food];
    if((game.coins||0)<f[1]){toast('コインが足りません','dm');return}
    game.coins-=f[1];petGain(f[2],id,true);saveGame();playSnd('ok');petDetail(id);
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
  const wp=enemy?null:PS().weapons[p.id];
  const ws=enemy?null:weaponStat(wp,sp);
  const moves=petMoves(p,enemy).filter(x=>x.have).map(x=>({...x,max:x.pp,left:x.pp}));
  return{id:p.id,name:sp.f[p.form],form:p.form,type:sp.t,role:sp.role,lv:p.lv,dup:p.dup||0,
    st:{atk:Math.round(st.atk*k),def:Math.round(st.def*k)},max:Math.round(st.hp*k),hp:Math.round(st.hp*k),
    moves,guard:0,mod:{atk:1,def:1},mt:{atk:0,def:0},
    crit:((p.dup||0)>=4?0.15:0)+(ws?ws.crit:0),wpot:ws?ws.pot:0,wturn:ws?ws.turns:0,wheal:ws?ws.heal:0,
    weapon:ws?{id:wp.id,form:wp.form}:null};
}
function mkEnemy(myLv,diff){
  const bag=[];PETS.forEach(s=>{for(let i=0;i<[0,5,3,2,1][s.r];i++)bag.push(s)});
  const sp=bag[Math.floor(Math.random()*bag.length)];
  const lv=Math.max(1,Math.min(MAXLV,myLv+[-3,0,4][diff]+Math.floor(Math.random()*3)-1));
  return mkBattler({id:sp.id,lv,dup:0,form:formOf(lv)},true,[0.95,1.15,1.35][diff]);
}
const wlen=w=>w.en.replace(/[^a-zA-Z]/g,'').length;
// むずかしさに合わせて、短い単語〜長い単語を選ぶ
function pbWord(d){
  if(!PB.q.length)PB.q=shuffle([...PB.pool]).sort((a,b)=>(game.seen[a.id]||0)-(game.seen[b.id]||0));
  const fit=w=>{const n=wlen(w);return d<=1?n<=6:d===2?n<=9:d===3?true:d===4?(n>=4&&n<=10):n>=7};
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
  <p class="lvsub">出題範囲: ホームで選んだ範囲（${pool.length}語）。わざを使うたびに英単語の問題が出ます。強いわざほど むずかしい問題で、こたえられないと わざは しっぱいし、あいての ターンになります。</p>
  <div class="lvbox"><b>相性</b><div class="lvsub">タイプ: ほのお→くさ／みず→ほのお／くさ→みず／ひかり⇄やみ（ばつぐん ×1.5）<br>役割: こうげき特化→バフ・デバフ特化→たいきゅう特化→こうげき特化（×1.3）</div></div>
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
  const e=PB.en;
  pbMenu('やせいの '+e.name+' が あらわれた！（'+PTYPES[e.type][0]+'・'+ROLES[e.role][0]+'）');
}
function pbField(){
  const card=(b,side)=>`<div class="pb-card ${side}"><div class="pb-name">${esc(b.name)} <span class="pb-lv">Lv.${b.lv}</span>${b.weapon?' <span class="wico">'+weaponSprite(b.weapon.id,b.weapon.form,34)+'</span>':''}</div><div>${typeChip(b.type)} ${roleChip(b.role)}</div><div class="pb-hp"><i class="${b.hp/b.max<0.25?'low':''}" style="width:${Math.max(0,b.hp)/b.max*100}%"></i></div><div class="pb-hpt">${Math.max(0,b.hp)} / ${b.max}　${modChips(b)}</div></div>`;
  const e=PB.en,m=PB.me,fx=PB.fx||{};
  return`<div class="pb-field"><div class="pb-row">${card(e,'en')}<div class="pb-sprite${fx.en?' hit':''}">${petSprite(e.id,e.form,118)}</div></div><div class="pb-row me"><div class="pb-sprite${fx.me?' hit':''}">${petSprite(m.id,m.form,118,m.dup)}</div>${card(m,'me')}</div></div>`;
}
function pbScreen(panel){
  app.innerHTML=`<div class="head"><span>ペットバトル　ターン${PB.turn}　COMBO ${COMBO}</span><button id="pbquit">やめる</button></div>${pbField()}<div id="pbp">${panel}</div>`;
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
  if(kind==='s'||kind==='sh'){
    const chars=[...w.en];
    const pat=kind==='sh'?`<div class="hint-box" style="font-size:26px;letter-spacing:4px;text-align:center">${esc(chars.map((c,i)=>(i===0||!/[a-zA-Z]/.test(c))?c:'_').join(' '))}</div>`:'';
    panel.innerHTML=`<div class="pb-msg">${esc(title)}</div><div class="pb-q"><div class="q">${esc(w.ja)}</div>${pat}<input type="text" id="pbin" placeholder="英単語を入力" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"><div class="row"><button id="pbno">わからない</button><button class="main" id="pbgo2">こうげき！</button></div></div>`;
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
function applyMod(b,stat,v,turns){b.mod[stat]=v;b.mt[stat]=turns}
function tickMods(b){['atk','def'].forEach(s=>{if(b.mt[s]>0){b.mt[s]--;if(b.mt[s]===0)b.mod[s]=1}})}
function pbNextRound(){tickMods(PB.me);tickMods(PB.en);PB.turn++;pbMenu()}
function pbPlayMove(i){
  const mv=PB.me.moves[i];if(!mv||mv.left<=0)return;
  let kind=DK[mv.d];
  if(kind==='l'&&!TTS.ok)kind='j';
  const w=pbWord(mv.d);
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
    const r=calcDamage(me,en,mv,1+0.04*Math.min(COMBO,10));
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
  }else if(mv.k==='buff'){
    pbFx(me,en,[{who:'me',stat:mv.stat,v:mv.v,turns:mv.turns}]).forEach(l=>lines.push(l));
  }else if(mv.k==='debuff'){
    pbFx(me,en,[{who:'en',stat:mv.stat,v:mv.v,turns:mv.turns}]).forEach(l=>lines.push(l));
  }else{
    lines.push(me.name+' の '+mv.n+'！');
    pbFx(me,en,mv.fx).forEach(l=>lines.push(l));
    if(mv.g){me.guard=mv.g;lines.push('さらに みを まもっている！')}
  }
  pbShowResult(lines,w,ok,()=>{if(en.hp<=0)return pbEnd(true);pbEnemyTurn()});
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
  const r=calcDamage(en,me,mv,ok===true?0.5:1);
  let d=r.dmg;
  const lines=[en.name+' の '+mv.n+'！'];
  if(ok===true)lines.push('ブロック せいこう！ ダメージが はんげん！');
  if(me.guard){d=Math.max(1,Math.round(d*(1-me.guard)));me.guard=0;lines.push('まもりのかまえで ダメージを おさえた！')}
  me.hp=Math.max(0,me.hp-d);PB.fx={me:true};
  lines.push(me.name+' は '+d+' ダメージを うけた！');
  if(r.tm>1)lines.push('タイプ相性は ばつぐんだ…！');
  if(r.tm<1)lines.push('タイプ相性は いまひとつだ。');
  if(r.rm>1)lines.push('役割相性も ばつぐんだ…！');
  if(r.rm<1)lines.push('役割相性は こちらが 有利だ。');
  pbShowResult(lines,w,ok,()=>{if(me.hp<=0)return pbEnd(false);pbNextRound()});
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
  <div style="text-align:center">${petSprite(id,p.form,150,p.dup)}</div>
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
