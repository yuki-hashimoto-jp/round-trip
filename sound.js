// 針が下りたら、Appleの30秒の試聴音源を鳴らす部品。使い方は README.md
import {TRACKS} from './tracks.js';

const KEY='roundtrip-sound';
// 0.1秒の無音。タップの中で一度鳴らしておくと、あとから自動で鳴らせる（iPhone対策）
const SILENCE='data:audio/wav;base64,'+btoa(String.fromCharCode(...(()=>{
  const n=800,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),s=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
  s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);return b})()));

/* 状態: idle 何もしていない / ready 針待ち / loading 読み込み中 / playing 再生中 / paused 停止中
        blocked タップが要る / ended 最後まで再生した / error 鳴らせない */
export function makeSound({onState=()=>{},volume=.8}={}){
  const el=new Audio();el.preload='auto';
  let key=null,state='idle',job=0,fade=0,retried=false,on=true;
  try{on=localStorage.getItem(KEY)!=='off'}catch{}
  const track=()=>key?TRACKS[key]:null;
  const set=s=>{if(s===state)return;state=s;onState(s,api)};
  const stopFade=()=>{clearInterval(fade);fade=0;el.volume=volume};

  async function start(){
    const me=++job;stopFade();set('loading');
    try{await el.play()}catch(e){
      if(me!==job||e.name==='AbortError')return;
      if(e.name==='NotAllowedError')return set('blocked');
      return recover(me);
    }
    if(me===job)set('playing');
  }
  // 音源の住所が変わっていたら、曲IDで一度だけ調べ直す
  async function recover(me){
    const tr=track();if(!tr||retried)return set('error');retried=true;
    try{
      const r=await fetch(`https://itunes.apple.com/lookup?id=${tr.id}`),j=await r.json(),src=j.results?.[0]?.previewUrl;
      if(me!==job)return;
      if(!src)return set('error');
      el.src=src;start();
    }catch{if(me===job)set('error')}
  }
  el.addEventListener('ended',()=>{if(state==='playing')set('ended')});
  el.addEventListener('error',()=>{if(state==='playing')recover(++job)});
  el.addEventListener('pause',()=>{if(state==='playing'&&!el.ended&&!fade)set('paused')}); // 電話やイヤホンの操作で止まったとき
  el.addEventListener('playing',()=>{if(state==='paused'&&key&&!el.paused&&!fade)set('playing')}); // そのあと端末側が再開したとき
  addEventListener('pagehide',()=>api.lift(0));

  const api={
    get state(){return state},get on(){return on},get track(){return track()},
    get time(){return state==='playing'||state==='paused'?el.currentTime:0},
    get duration(){return Number.isFinite(el.duration)&&el.duration>1?el.duration:30},
    /* 「開く」を押した処理の中で、待たずに呼ぶ */
    prime(k){
      ++job;stopFade();key=TRACKS[k]?k:null;retried=false;
      if(!key)return set('idle');
      const me=job,load=()=>{if(me===job&&state==='ready'){el.src=track().src;el.load()}};
      el.src=SILENCE;set('ready');el.play().then(load,load);
    },
    /* 針が盤に触れた瞬間に呼ぶ */
    drop(){
      if(!key||state!=='ready')return;
      if(!on)return set('paused');
      if(el.src!==track().src)el.src=track().src;
      start();
    },
    /* ボタンやプレイヤーをタップしたとき。鳴らす・止めるの切り替え */
    toggle(){
      if(!key||state==='ready')return;
      if(state==='playing'||state==='loading'){on=false;++job;set('paused');el.pause()}
      else{on=true;if(state==='error')retried=false;if(el.src!==track().src||state==='error')el.src=track().src;if(state==='ended')el.currentTime=0;start()}
      try{localStorage.setItem(KEY,on?'on':'off')}catch{}
    },
    /* 「棚に戻す」を押したとき。すっと小さくして止める */
    lift(ms=500){
      ++job;const was=state==='playing';key=null;set('idle');clearInterval(fade);fade=0;
      if(!was||!ms){el.pause();el.volume=volume;return}
      const t0=performance.now();
      fade=setInterval(()=>{const k=1-(performance.now()-t0)/ms;if(k>0){el.volume=volume*k;return}el.pause();stopFade()},30);
    }
  };
  el.volume=volume;
  return api;
}

// 鳴っている間は一時停止、それ以外は再生のアイコン
const ICON={play:'<path d="M7 4.6v14.8a.8.8 0 0 0 1.2.7l12-7.4a.8.8 0 0 0 0-1.4l-12-7.4A.8.8 0 0 0 7 4.6z"/>',pause:'<path d="M7 4h3.4v16H7zM13.6 4H17v16h-3.4z"/>'};

/* 曲名、鳴らすボタン、Appleのバッジ（規約で必要）を box の中に作る */
export function mountSound(box,sound){
  box.classList.add('snd');
  box.innerHTML=`<div class="snd-r"><button type="button" class="snd-b"></button><div><p class="snd-t"></p><i class="snd-p" aria-hidden="true"><i></i></i></div></div>
<div class="snd-a"><a target="_blank" rel="noopener"><img alt="Listen on Apple Music" width="101" height="25"></a><small>provided courtesy of iTunes</small></div>`;
  const q=s=>box.querySelector(s),title=q('.snd-t'),btn=q('.snd-b'),bar=q('.snd-p i'),link=q('.snd-a a'),img=q('img');
  img.onerror=()=>{img.replaceWith('Apple Musicで聴く')};
  img.src=BADGE;
  btn.onclick=()=>sound.toggle();
  let raf=0;const step=()=>{bar.style.transform=`scaleX(${sound.state==='ended'?1:Math.min(1,sound.time/sound.duration)})`;raf=sound.state==='playing'?requestAnimationFrame(step):0};
  return()=>{ // onState のたびに呼ぶ
    const tr=sound.track;box.hidden=!tr;if(!tr)return;
    title.textContent=tr.t;link.href=tr.url;
    const on=sound.state==='playing'||sound.state==='loading';btn.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[on?'pause':'play']}</svg>`;btn.setAttribute('aria-label',on?'一時停止':'再生');btn.disabled=sound.state==='ready'||sound.state==='loading';
    cancelAnimationFrame(raf);step();
  };
}
// Appleの公式ロゴ（toolbox.marketingtools.apple.com の mono-white-v2 をそのまま）。高さ25pxが決まりの下限。色や形は変えない
export const BADGE='img/apple-music-lockup.svg';
