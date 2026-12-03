// Page personnelle : onglets, globe ASCII avec les vraies côtes, carnet photo, dessins ASCII animés.
(function(){
const {Grid}=AK,R=AK.reduced,D=window.PERSO;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const todo=o=>o&&o.todo?'<span class="todo">à compléter</span>':'';
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

// ---------- ciel ----------
(()=>{const cv=$('#sky'),x=cv.getContext('2d');let W,H,st=[];
  function seed(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
    const r=rng(9);st=Array.from({length:Math.round(W*H/6000)},()=>({x:r()*W,y:r()*H,p:r()*6.3,s:.5+r()*2,z:.2+r()*.5}))}
  function draw(t){x.clearRect(0,0,W,H);x.font='13px "IBM Plex Mono",monospace';
    const sc=getComputedStyle(document.documentElement).getPropertyValue('--star').trim()||'201,184,255',sea=document.documentElement.dataset.theme!=='dark';
    if(sea){for(let i=0;i<st.length;i+=5){const s=st[i],k=Math.sin(t*s.s*.6+s.p);if(k<.1)continue;x.fillStyle=`rgba(${sc},${k*(.18+s.z*.5)})`;x.fillText(k>.75?'~~':k>.4?'~':'-',s.x,s.y)}return}
    for(const s of st){const k=Math.sin(t*s.s+s.p);x.fillStyle=`rgba(${sc},${.15+s.z*.6})`;x.fillText(k>.8?'*':k>.2?'+':'.',s.x,s.y)}}
  seed();addEventListener('resize',seed);if(R){draw(0);return}(function f(ts){draw(ts/1000);requestAnimationFrame(f)})(0)})();

$('#intro').textContent=D.intro;

// habitant qui salue
(()=>{const el=$('#waver'),A=['  \\ /   ','  [o o]/','  d   b ','        '],B=['  \\ /   ',' \\[o o] ','  d   b ','        '];
  let i=0;const f=()=>{el.textContent=(i++%2?A:B).join('\n')};f();if(!R)setInterval(f,520)})();

// ---------- onglets ----------
const TABS=[['voyages','Voyages',[' .-. ','(-+-)'," '-' "]],['photos','Carnet photo',[' _[]_ ','|(O) |','|____|']],['lecture','Lecture',[' ____ ','|====|','|____|']],
  ['manga','Mangas et animation',['  __  ',' _||_ ','(____)']],['maker','Électronique maker',['.----.','|[::]|',"'-oo-'"]],['enfance','Enfance',['  )  ','  (  ','  |  ']]];
$('#tabs').innerHTML=TABS.map(([id,n,ic],i)=>`<button class="tab" role="tab" id="t-${id}" aria-controls="p-${id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><i>${String(i+1).padStart(2,'0')}</i><pre aria-hidden="true">${ic.join('\n')}</pre><span>${n}</span></button>`).join('');
function show(id,focus){if(!TABS.some(t=>t[0]===id))id='voyages';
  $$('.tab').forEach(b=>{const on=b.id==='t-'+id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});
  $$('.panel').forEach(p=>p.hidden=p.id!=='p-'+id);
  if(location.hash!=='#'+id)history.replaceState(null,'','#'+id)}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)show(b.id.slice(2))});
$('#tabs').addEventListener('keydown',e=>{const i=TABS.findIndex(t=>'t-'+t[0]===document.activeElement.id);if(i<0)return;
  const n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:null;if(n===null)return;e.preventDefault();show(TABS[(n+TABS.length)%TABS.length][0],true)});
show(location.hash.slice(1));
addEventListener('hashchange',()=>show(location.hash.slice(1)));

// ---------- voyages : globe ASCII ----------
(()=>{const el=$('#globe'),C=72,Rw=36,g=new Grid(C,Rw),cx=36,cy=18,RAD=33,W=window.WORLD;AK.fit(el,C);
  let lon0=0,lat0=20,target=null,drag=null,last=0;
  const L=[-.55,.35,.76],LN=Math.hypot(...L);
  const trips=D.trips.filter(t=>!t.todo);
  $('#trips').innerHTML=D.trips.map((t,i)=>t.todo?`<li><span>${t.name}</span>${todo(t)}</li>`:`<li><button type="button" data-i="${i}" aria-pressed="false">${t.name}</button><small>${t.where||''}</small></li>`).join('');
  $('#trips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=D.trips[+b.dataset.i];target={lon:t.lon,lat:Math.max(-50,Math.min(50,t.lat*.8))};
    $$('#trips button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  function draw(t){const dt=Math.min(.1,t-last);last=t;
    if(target){let d=((target.lon-lon0+540)%360)-180;lon0+=d*Math.min(1,dt*3);lat0+=(target.lat-lat0)*Math.min(1,dt*3);if(Math.abs(d)<.3&&Math.abs(target.lat-lat0)<.3)target=null}
    else if(!drag&&!R)lon0+=dt*8;
    g.clear();const phi=lat0*Math.PI/180,cp=Math.cos(phi),sp=Math.sin(phi);
    for(let r=0;r<Rw;r++)for(let c=0;c<C;c++){const x=(c+.5-cx)/RAD,y=-(r+.5-cy)*2/RAD,d2=x*x+y*y;if(d2>1)continue;
      const z=Math.sqrt(1-d2),Y=y*cp+z*sp,Z=-y*sp+z*cp,lat=Math.asin(Y)*180/Math.PI,lon=Math.atan2(x,Z)*180/Math.PI+lon0;
      const mc=((Math.floor((lon+180)/2.5)%144)+144)%144,mr=Math.min(71,Math.max(0,Math.floor((90-lat)/2.5)));
      const lit=Math.max(0,(x*L[0]+y*L[1]+z*L[2])/LN);
      if(W[mr][mc]==='#'){g.pen=3;g.put(c,r,AK.shade(.25+lit*.75,' .:-=+*#%@'))}
      else{g.pen=0;g.put(c,r,(c+r*2)%4===0||d2>.93?(lit>.35?'.':' '):' ')}}
    g.pen=0;
    for(const tp of trips){const la=tp.lat*Math.PI/180,lo=(tp.lon-lon0)*Math.PI/180,X=Math.cos(la)*Math.sin(lo),Y=Math.sin(la),Z=Math.cos(la)*Math.cos(lo);
      const y=Y*cp-Z*sp,z=Y*sp+Z*cp;if(z<=0)continue;const c=cx+X*RAD,r=cy-y*RAD/2;
      g.pen=2;g.put(c,r,Math.sin(t*6)>-.3?'@':'o');g.pen=1;g.text(c+2,r-1,tp.name);g.pen=0}
    el.innerHTML=g.html()}
  AK.scene(el,draw);
  el.style.touchAction='pan-y';el.style.cursor='grab';el.style.pointerEvents='auto';
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lon:lon0,lat:lat0};target=null;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!drag)return;lon0=drag.lon-(e.clientX-drag.x)*.45;lat0=Math.max(-60,Math.min(60,drag.lat+(e.clientY-drag.y)*.45));if(R)draw(0)});
  const up=()=>drag=null;el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
})();

// ---------- carnet photo : paysages ASCII en attendant les vraies photos ----------
const SCENES={
  mountains:(g,t)=>{const r=rng(4);for(let i=0;i<30;i++){const c=r()*g.c|0,w=r()*7|0;g.put(c,w,Math.sin(t*2+i)>.5?'*':'.')}
    AK.sphere(g,{x:g.c*.74,y:4,r:3.2,pen:1});
    for(let c=0;c<g.c;c++){const h=Math.round(9+3*Math.sin(c*.21)+2*Math.sin(c*.53+1)+1.4*Math.sin(c*1.3));const h2=Math.round(9+3*Math.sin((c+1)*.21)+2*Math.sin((c+1)*.53+1)+1.4*Math.sin((c+1)*1.3));
      g.put(c,h,h2<h?'/':h2>h?'\\':'^');for(let w=h+1;w<g.r;w++)g.put(c,w,(c*7+w*3)%5===0?':':(c+w)%3===0?'.':' ')}},
  sea:(g,t)=>{const hz=8;AK.sphere(g,{x:g.c*.3,y:4,r:3.6,pen:1});for(let c=0;c<g.c;c++)g.put(c,hz,'_');
    for(let w=hz+1;w<g.r;w++)for(let c=0;c<g.c;c++){const k=Math.sin(c*.5-t*2.2+w*1.3)+Math.sin(c*.17+t+w);if(k>1)g.put(c,w,'~');else if(k>.4)g.put(c,w,'-')}
    for(let w=hz+1;w<g.r;w++)if((w+Math.floor(t*4))%2)g.put(g.c*.3+Math.sin(w+t*3),w,'=')},
  city:(g,t)=>{const r=rng(8);let c=0;while(c<g.c){const w=3+(r()*4|0),h=5+(r()*8|0),top=g.r-h;
      for(let y=top;y<g.r;y++)for(let x=c;x<c+w&&x<g.c;x++){const edge=x===c||x===c+w-1;g.put(x,y,y===top?'_':edge?'|':((x*13+y*7)%3===0&&Math.sin(t*.7+x*y)>-.2)?'#':' ')}
      c+=w+(r()*2|0)}
    for(let i=0;i<12;i++){const x=(i*11)%g.c;g.put(x,(i*3)%4,Math.sin(t+i)>0?'.':' ')}},
};
$('#photos').innerHTML=D.photos.map((p,i)=>`<figure class="ph" tabindex="0"><div class="fr"><pre aria-hidden="true"></pre>${p.src?`<img src="${p.src}" alt="${p.caption}">`:''}</div><figcaption>${p.caption}${todo(p)}</figcaption></figure>`).join('');
$$('#photos .ph').forEach((f,i)=>{const p=D.photos[i],pre=$('pre',f),C=48,Rw=18;AK.fit(pre,C);
  const img=$('img',f);
  if(img){const go=()=>{const t=AK.image(img,C,Rw);if(t)pre.textContent=t};img.complete&&img.naturalWidth?go():img.addEventListener('load',go)}
  else{const g=new Grid(C,Rw);AK.scene(pre,t=>{g.clear();(SCENES[p.scene]||SCENES.sea)(g,t);pre.innerHTML=g.html()})}});

// ---------- lecture : une pile de livres ----------
$('#booksText').textContent=D.books.text;
$('#books').innerHTML=D.books.list.map(b=>`<li><span>${b.title}</span>${todo(b)}</li>`).join('');
(()=>{const el=$('#shelf'),L=[];const W=[30,26,32,24];
  W.forEach((w,i)=>{const off=' '.repeat(4+(i%2?3:0));L.push(off+'.'+'-'.repeat(w)+'.',off+'|'+(i===1?' '.repeat(w-6)+'[MJ] ':' '.repeat(w))+'|',off+"'"+'-'.repeat(w)+"'")});
  L.unshift('        ___','       |   |  <- marque-page');el.textContent=L.join('\n')})();

// ---------- mangas : un chapeau de cow-boy ----------
$('#fav').textContent='Coup de cœur : '+D.manga.favorite;$('#mangaText').textContent=D.manga.text;
$('#manga').innerHTML=D.manga.list.map(b=>`<li><span>${b.title}</span>${todo(b)}</li>`).join('');
(()=>{const el=$('#hat');const HAT=['             _.------._','           .\'          \'.','          /   .-\'\'\'\'-.   \\','         |   /        \\   |','    _____|__| :)    :( |__|_____','   (____________________________)'];
  let i=0;const f=()=>{const s=i++%40<20?0:1;el.textContent='\n'.repeat(1+s)+HAT.join('\n')+'\n'.repeat(2-s)};f();if(!R)setInterval(f,60)})();

// ---------- électronique : la console portable joue toute seule ----------
$('#makerText').textContent=D.maker.text;const ml=$('#makerLink');ml.textContent=D.maker.link.label;ml.href=D.maker.link.href;
(()=>{const el=$('#console'),SW=24,SH=8;
  AK.scene(el,t=>{const s=Array.from({length:SH},()=>Array(SW).fill(' '));const ox=Math.round(3+3*Math.sin(t*1.2)),fr=Math.floor(t*3)%2;
    for(let r=0;r<2;r++)for(let k=0;k<5;k++){const x=ox+k*4;if(x+1<SW)[...(fr?'/o\\':'\\o/')].forEach((ch,j)=>{if(x+j<SW)s[r*2][x+j]=ch})}
    const px=Math.round(SW/2+8*Math.sin(t*.9));s[SH-1][px]='A';const sh=SH-2-Math.floor((t*8)%(SH-1));if(sh>=0)s[sh][px]='|';
    const scr=s.map(r=>r.join(''));
    el.textContent=[" .--------------------------------.",' |  .----------------------------.  |',...scr.map(l=>' |  |   '+l.padEnd(SW).slice(0,SW)+' |  |'),
      " |  '----------------------------'  |",' |     _                      (B)   |',' |   _| |_       MJ-27     (A)      |',' |  |_   _|                         |',' |    |_|        [=]  [=]           |'," '-----------------------------------'"].join('\n')})})();

// ---------- enfance : une allumette sous la neige ----------
$('#childText').textContent=D.childhood.text;
$('#child').innerHTML=D.childhood.list.map(b=>`<li><span>${b.title}</span>${todo(b)}</li>`).join('');
(()=>{const el=$('#match'),C=40,Rw=18,g=new Grid(C,Rw);AK.fit(el,C);const r=rng(21),flakes=Array.from({length:40},()=>({x:r()*C,y:r()*Rw,s:.8+r()*1.6}));
  AK.scene(el,t=>{g.clear();for(const f of flakes){g.put(f.x+Math.sin(t+f.y)*.8,(f.y+t*f.s)%Rw,f.s>1.6?'*':'.')}
    const x=20;g.pen=1;for(let w=9;w<16;w++)g.put(x,w,'|');g.pen=2;g.put(x,8,'@');
    const F=')(\'^*';for(let k=0;k<3;k++){g.put(x+(k===1?Math.round(Math.sin(t*9)):0),7-k,F[(Math.random()*F.length)|0])}
    g.pen=0;for(let c=0;c<C;c++)g.put(c,Rw-1,'_');el.innerHTML=g.html()})})();
})();
