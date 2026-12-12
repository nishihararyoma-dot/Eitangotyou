/* ===== 音声(発音) ===== */
const TTS_KEY='vocab-tts-v1';
const TTS={ok:'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',auto:false,rate:0.9,slow:0.4,kana:true,voice:''};
try{const o=JSON.parse(localStorage.getItem(TTS_KEY)||'{}');if(typeof o.auto==='boolean')TTS.auto=o.auto;if(typeof o.rate==='number')TTS.rate=o.rate;if(typeof o.voice==='string')TTS.voice=o.voice;if(typeof o.slow==='number')TTS.slow=o.slow;if(typeof o.kana==='boolean')TTS.kana=o.kana}catch(e){}
const ttsSave=()=>{try{localStorage.setItem(TTS_KEY,JSON.stringify({auto:TTS.auto,rate:TTS.rate,slow:TTS.slow,kana:TTS.kana,voice:TTS.voice}))}catch(e){}};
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
  const au=g('tauto'),ka=g('tkana'),ra=g('trate'),sl=g('tslow'),vo=g('tvoice');
  if(!au)return;
  const sample='Hello. This is a pronunciation test.';
  au.onchange=()=>{TTS.auto=au.checked;ttsSave()};
  ka.onchange=()=>{TTS.kana=ka.checked;ttsSave()};
  ra.onchange=()=>{TTS.rate=parseFloat(ra.value)||0.9;ttsSave();speak(sample)};
  sl.onchange=()=>{TTS.slow=parseFloat(sl.value)||0.4;ttsSave();speak(sample,TTS.slow)};
  vo.onchange=()=>{TTS.voice=vo.value;ttsSave();speak(sample)};
  g('ttest').onclick=()=>speak(sample);
  g('ttestslow').onclick=()=>speak(sample,TTS.slow);
  g('ttestkana').onclick=()=>speak(sample,0,true);
}
/* ===== /音声 ===== */
