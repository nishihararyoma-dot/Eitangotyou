/* ===== ゲーム要素: XP・レベル・コンボ・実績 ===== */
let game={xp:0,ach:{},bt:0,hm:0,bestCombo:0,seen:{}};
let COMBO=0;
const saveGame=()=>{try{localStorage.setItem('vocab-game-'+BOOK_ID,JSON.stringify(game))}catch(e){}};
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
  if(ok){
    COMBO++;if(COMBO>game.bestCombo)game.bestCombo=COMBO;
    game.coins=(game.coins||0)+1;
    const ms=[3,5,10,15,20,30,50].includes(COMBO);
    if(ms){toast(COMBO+' COMBO!　+'+COMBO+' コイン','cb');game.coins+=COMBO}
    playSnd(ms?'cb':'ok');burst(ms);
    petGain(2);
    xpAdd(10+Math.min(COMBO-1,10));
  }else{COMBO=0;playSnd('ng');xpAdd(2)}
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
