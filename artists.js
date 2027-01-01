/* 棚の左上の「レコード / アーティスト」と、集合写真のページを棚に重ねて開く処理。add-artists.py が書き出す。
   URLの末尾は #artists と #artists/<歌手>。棚の app.js とは独立している */
const css=document.createElement('style');css.textContent=`
#seg{position:absolute;left:var(--gut);top:14px;display:flex;gap:22px;background:#0b0b0de0;border:1px solid #6b6b70;border-radius:24px;padding:0 20px;margin-left:-4px;transition:opacity .3s,visibility .3s}
#seg button{padding:0;color:#c9c8c3;font-weight:500;position:relative}#seg [aria-current]{color:var(--ink)}#seg [aria-current]::after{content:"";position:absolute;left:0;right:0;bottom:5px;height:2px;background:var(--ink)}
body:not(.live) #seg{opacity:0}.live #seg{animation:rise 1.2s .15s cubic-bezier(.16,1,.3,1) backwards}
body:has(#back:not(.gone)) #seg,body:has(#door.on) #seg{opacity:0;visibility:hidden}
#people{position:fixed;inset:0;z-index:20;width:100%;height:100%;border:0;background:#0b0b0d;color-scheme:dark;opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}#people.on{opacity:1;visibility:visible}
@media(max-width:759px){#seg{gap:16px;padding:0 16px}#seg button{font-size:15px}}
@media(prefers-reduced-motion:reduce){.live #seg{animation:none}}`;document.head.append(css);
const seg=document.createElement('div');seg.id='seg';seg.innerHTML='<button type="button" aria-current="page">レコード</button><button type="button">アーティスト</button>';document.querySelector('header').prepend(seg);
const btn=seg.lastChild,at=()=>/^#artists(?:\/([\w-]+))?$/.exec(location.hash);let f=null,ready=false,pushed=0;
const show=()=>{if(ready)f.contentWindow.postMessage({rt:'show',slug:at()?.[1]||null},location.origin)};
function sync(){const m=at();if(m&&!f){f=document.createElement('iframe');f.id='people';f.title='アーティスト一覧';f.src='artists/index.html';ready=false;document.body.append(f)}
 else if(!m&&f){const o=f;f=null;o.classList.remove('on');setTimeout(()=>o.remove(),550);btn.focus({preventScroll:true})}else if(f)show()}
const go=h=>{history.pushState(null,'',h);pushed++;sync()},up=h=>{if(pushed>0)history.back();else{history.replaceState(null,'',h||location.pathname+location.search);sync()}};
btn.onclick=()=>go('#artists');
addEventListener('popstate',()=>{pushed=Math.max(0,pushed-1);sync()});
addEventListener('message',e=>{if(!f||e.source!==f.contentWindow||e.origin!==location.origin)return;const{rt,slug}=e.data||{};
 if(rt==='ready'){ready=true;f.classList.add('on');f.focus();show()}else if(rt==='at')go('#artists/'+slug);else if(rt==='swap')history.replaceState(null,'','#artists/'+slug);else if(rt==='back')up('#artists');else if(rt==='home')up('')});
if(at())sync();
