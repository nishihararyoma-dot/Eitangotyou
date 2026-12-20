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
function CH(){game.chara=game.chara||{hidden:false,size:'m'};return game.chara}
const chSize=()=>({s:72,m:96,l:128}[CH().size]||96);
let chEl=null,chTimer=0,chLast=Date.now(),chSleep=false,chWrong=0,chHello=false,chMenuEl=null;

function charaMount(){
  if(chEl){charaRefresh();return}
  chEl=document.createElement('div');chEl.id='chara';
  chEl.innerHTML='<div class="cb" id="cbub"></div><div class="cf" id="cface"></div>';
  document.body.appendChild(chEl);
  chEl.onclick=()=>charaMenu();
  charaRefresh();charaFace('normal');
}
function charaRefresh(){
  if(!chEl)return;
  chEl.style.display=CH().hidden?'none':'block';
  const f=document.getElementById('cface');
  if(f){const s=chSize();f.style.width=s+'px';f.style.height=s+'px'}
}
function charaFace(ex){
  const f=document.getElementById('cface');if(!f)return;
  const i=CEX[ex]||0;
  f.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*50+'%';
}
function charaSay(ex,text,ms){
  if(!chEl||CH().hidden)return;
  charaFace(ex);
  const b=document.getElementById('cbub');
  if(b){b.textContent=text||'';b.style.opacity=text?1:0}
  clearTimeout(chTimer);
  if(ms!==0)chTimer=setTimeout(()=>{if(!chSleep){charaFace('normal');const bb=document.getElementById('cbub');if(bb)bb.style.opacity=0}},ms||2600);
}
function charaReact(kind){
  if(chSleep){chSleep=false}
  chLast=Date.now();
  if(kind==='ok'){chWrong=0;charaSay(Math.random()<0.5?'joy':'smile',pickL('ok'))}
  else if(kind==='combo'){chWrong=0;charaSay('joy',pickL('combo'))}
  else if(kind==='ng'){chWrong++;if(chWrong>=4)charaSay('tired',pickL('tired'));else if(chWrong>=2)charaSay('pout',pickL('pout'));else charaSay('sad',pickL('ng'))}
  else if(kind==='joy')charaSay('joy',pickL('joy'),3200);
  else if(kind==='tired')charaSay('tired',pickL('tired'),3200);
  else if(kind==='wow')charaSay('wow',pickL('wow'),3000);
  else if(kind==='dizzy')charaSay('dizzy',pickL('dizzy'),3000);
  else if(kind==='hello')charaSay('smile',pickL('hello'),3000);
}
// しばらく何もしないと、ねむってしまう
setInterval(()=>{if(!chSleep&&chEl&&!CH().hidden&&Date.now()-chLast>90000){chSleep=true;charaSay('sleep',pickL('sleep'),0)}},5000);
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{
  if(chSleep){chSleep=false;chLast=Date.now();charaSay('wow',pickL('wake'),2200)}else chLast=Date.now();
},true));

function charaMenuClose(){if(chMenuEl){try{chMenuEl.remove()}catch(e){}chMenuEl=null}}
function charaMenu(){
  chLast=Date.now();
  if(chMenuEl){charaMenuClose();return}
  const m=document.createElement('div');m.id='charaMenu';chMenuEl=m;
  m.innerHTML=`<b>${CHARA_NAME}</b><button type="button" id="chHint">ヒントを もらう（${HINT_COST}コイン）</button><button type="button" id="chSize">おおきさ: ${({s:'小',m:'中',l:'大'})[CH().size]||'中'}</button><button type="button" id="chHide">かくす</button><button type="button" id="chClose">とじる</button>`;
  document.body.appendChild(m);
  document.getElementById('chHint').onclick=()=>{charaMenuClose();useHint()};
  document.getElementById('chSize').onclick=()=>{const c=CH();c.size=c.size==='s'?'m':c.size==='m'?'l':'s';saveGame();charaRefresh();charaMenuClose();charaMenu()};
  document.getElementById('chHide').onclick=()=>{CH().hidden=true;saveGame();charaRefresh();charaMenuClose();toast('キャラは ホームの「キャラの 設定」で また出せます')};
  document.getElementById('chClose').onclick=()=>charaMenuClose();
}

/* ---- ヒント(キャラをタップ) ---- */
const HINT={ids:[],fn:null,left:0,used:false};
let HINTED=false;
function setHint(w,fn){HINT.ids=(Array.isArray(w)?w:[w]).map(x=>x.id);HINT.fn=fn;HINT.left=2;HINT.used=false}
function clearHint(){HINT.ids=[];HINT.fn=null;HINT.left=0;HINT.used=false}
function useHint(){
  charaMount();chLast=Date.now();
  if(!HINT.fn){charaSay('normal',pickL('none'));return false}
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
  const o=(v,t)=>`<option value="${v}"${c.size===v?' selected':''}>${t}</option>`;
  return`<details class="set"><summary>キャラの 設定</summary>
  <label class="chk"><input type="checkbox" id="chShow"${c.hidden?'':' checked'}>${CHARA_NAME}を 画面に 表示する</label>
  <label for="chSizeSel">おおきさ</label><select id="chSizeSel">${o('s','小')}${o('m','中')}${o('l','大')}</select>
  <p class="lvsub">${CHARA_NAME}を タップすると、${HINT_COST}コインで ヒントを もらえます（1問に2回まで）。ヒントを使うと コンボは つながらず、経験値は 半分です。</p></details>`;
}
function initCharaUI(){
  charaMount();charaRefresh();
  const g=id=>document.getElementById(id);
  const sh=g('chShow'),sz=g('chSizeSel');
  if(sh)sh.onchange=()=>{CH().hidden=!sh.checked;saveGame();charaRefresh()};
  if(sz)sz.onchange=()=>{CH().size=sz.value;saveGame();charaRefresh()};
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
