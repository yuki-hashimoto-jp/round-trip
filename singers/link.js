/* 歌手ページと棚の連絡。棚の上に重ねて開いたときだけ働き、単独で開いたときは普通のリンクになる */
(()=>{if(parent===self)return;const say=m=>parent.postMessage({rt:m},'*'),t0=Date.now();
const w=setInterval(()=>{if(window.__ready||document.documentElement.classList.contains('flat')||Date.now()-t0>15000){clearInterval(w);say('ready')}},60);
addEventListener('click',e=>{if(e.target.closest?.('.back')){e.preventDefault();say('back')}});
addEventListener('keydown',e=>{if(e.key==='Escape')say('back')})})();
