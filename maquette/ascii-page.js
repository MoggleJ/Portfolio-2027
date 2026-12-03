// Maquette « tout en ASCII » : chaque décor de la page est dessiné en caractères avec ascii-kit.js.
(function(){
const {Grid}=AK,R=AK.reduced;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

// ---------- thème clair = la mer (pirates, méduses, algues) ; thème sombre = l'espace ----------
const SEA=()=>document.documentElement.dataset.theme!=='dark';
// dessine un sprite (tableau de lignes) centré sur (x,y) ; les espaces restent transparents
const spr=(g,L,x,y,pen=0)=>{const w=Math.max(...L.map(l=>l.length)),h=L.length;g.pen=pen;
  L.forEach((l,j)=>[...l].forEach((ch,i)=>{if(ch!==' ')g.put(Math.round(x-w/2)+i,Math.round(y-h/2)+j,ch)}));g.pen=0};
const JELLY=[['  .-~~~-.  ',' /  . .  \\ ',' \\_.-.-._/ ','  ( ) ( )  ','  ) ( ) (  ','  ( ) ( )  '],
             ['  .-~~~-.  ',' /  . .  \\ ',' \\_.-.-._/ ','  ) ( ) (  ','  ( ) ( )  ','  ) ( ) (  ']];
const OCTO=[['   ___   ','  (o o)  ',' /(___)\\ ','/ / | \\ \\','\\ \\ | / /'],['   ___   ','  (o o)  ',' /(___)\\ ','\\ \\ | / /','/ / | \\ \\']];
const FISH_R='><(((o>',FISH_L='<o)))><';
// une algue qui ondule : base en (x,y), h cases de haut
const weed=(g,x,y,h,t,ph=0,pen=0)=>{g.pen=pen;for(let i=0;i<h;i++){const k=i/h,o=Math.round(Math.sin(t*1.4+i*.45+ph)*1.6*k);g.put(x+o,y-i,(i+Math.round(t*2))%2?'(':')')}g.pen=0};
// bulles qui montent en boucle dans une zone
const bubbles=(g,x0,x1,y0,y1,t,n,seed=1)=>{const r=rng(seed);for(let i=0;i<n;i++){const bx=x0+r()*(x1-x0),sp=1.5+r()*2.5,ph=r()*20;
  const k=((t*sp+ph)%(y1-y0+4))/(y1-y0+4),y=y1-k*(y1-y0);g.put(bx+Math.sin(t*2+i)*1.2,y,k<.3?'.':k<.7?'o':'O')}};
// petites vagues : une rangée de ~ qui défile
const waves=(g,y,x0,x1,t,dense=1)=>{for(let c=x0;c<x1;c++){const k=Math.sin(c*.35-t*2.2)+Math.sin(c*.13+t*1.1)*.6;if(k>1-dense*.5)g.put(c,y,'~');else if(k>.2&&dense>1)g.put(c,y,'-')}};

// ---------- titres, apparitions, phrases tapées ----------
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);
  if(e.target.dataset.say)type(e.target)}),{threshold:.15});
$$('.reveal').forEach(el=>io.observe(el));
function type(el){const s=el.dataset.say;el.setAttribute('aria-label',s);
  if(R){el.textContent=s;return}
  let i=0;const cur='<span class="cur" aria-hidden="true">&nbsp;</span>';
  (function f(){el.innerHTML=s.slice(0,i)+cur;if(i++<s.length)setTimeout(f,28+Math.random()*40)})()}

// ---------- ciel : étoiles en caractères, parallaxe et traînées quand on défile vite ----------
(()=>{const cv=$('#sky'),x=cv.getContext('2d');let W,H,dpr,stars=[],vel=0,lastY=scrollY;
  function seed(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    const r=rng(5);stars=Array.from({length:Math.round(W*H/5200)},()=>({x:r()*W,y:r()*H*3,z:.15+r()*.5,p:r()*6.3,s:.5+r()*2}))}
  function draw(t){const sy=scrollY,sc=getComputedStyle(document.documentElement).getPropertyValue('--star').trim()||'201,184,255';vel+=((sy-lastY)-vel)*.25;lastY=sy;
    x.clearRect(0,0,W,H);x.font='13px "IBM Plex Mono",monospace';x.textBaseline='middle';
    if(SEA()){// des petites vagues éparses qui apparaissent et s'effacent, peu nombreuses pour ne pas gêner la lecture
      for(let i=0;i<stars.length;i+=5){const s=stars[i],y=((s.y-sy*s.z*.6)%(H*3)+H*3)%(H*3)-H*.1;if(y<-20||y>H+20)continue;
        const k=Math.sin(t*s.s*.6+s.p);if(k<.1)continue;x.fillStyle=`rgba(${sc},${k*(.18+s.z*.5)})`;x.fillText(k>.75?'~~':k>.4?'~':'-',s.x,y)}
      return}
    for(const s of stars){const y=((s.y-sy*s.z)%(H*3)+H*3)%(H*3)-H*.1;if(y<-20||y>H+20)continue;
      const k=Math.sin(t*s.s+s.p),ch=k>.8?'*':k>.2?'+':'.';
      x.fillStyle=`rgba(${sc},${(.18+s.z*.7)*(k>.2?1:.7)})`;x.fillText(ch,s.x,y);
      const sp=Math.abs(vel)*s.z;
      if(sp>6){const n=Math.min(6,Math.floor(sp/6)),d=vel>0?1:-1;x.fillStyle=`rgba(${sc},${.12+s.z*.3})`;
        for(let j=1;j<=n;j++)x.fillText(j<3?':':'.',s.x,y+d*j*9)}}}
  seed();addEventListener('resize',seed);
  if(R){draw(0);return}
  (function f(ts){draw(ts/1000);requestAnimationFrame(f)})(0);
})();

// ---------- profil : planète à anneau, lunes en orbite autour de la photo ----------
(()=>{const el=$('#heroDeco'),C=150,Rw=66,g=new Grid(C,Rw);AK.fit(el,C);
  const PR=37.5,cx=75,cy=33,P={x:cx+.94*PR,y:cy-1.1*PR/2,r:.46*PR,a:.9*PR,b:.24*PR,tilt:-.34};
  const ORB={a:1.42*PR,b:.38*PR,tilt:-.2},MO=[{r:.2*PR,sp:.32,ph:2.2,spin:.9},{r:.12*PR,sp:.5,ph:4.4,spin:1.4}];
  const r=rng(11),stars=[];
  while(stars.length<90){const c=Math.floor(r()*C),w=Math.floor(r()*Rw),dx=(c-cx)/PR,dy=(w-cy)*2/PR;
    if(Math.hypot(dx,dy)<1.08||Math.hypot(c-P.x,(w-P.y)*2)<P.r+4||c<8||w<3||w>Rw-3)continue;stars.push({c,w,p:r()*6.3,s:1+r()*3})}
  AK.scene(el,t=>{g.clear();
    if(SEA()){// méduse, poissons en orbite, algues et bulles autour de la photo
      for(const s of stars.slice(0,30)){const k=Math.sin(t*s.s*.5+s.p);if(k>.6)g.put(s.c,s.w,k>.85?'~':'-')}
      bubbles(g,8,40,14,60,t,7,4);bubbles(g,112,142,20,62,t,5,9);
      spr(g,JELLY[Math.floor(t*2)%2],P.x+4,P.y-2+Math.sin(t*.9)*2.5,1);
      spr(g,JELLY[Math.floor(t*2+1)%2].slice(0,4),22,14+Math.sin(t*1.1+2)*2);
      for(let i=0;i<5;i++)weed(g,cx-PR*1.05+i*3,Rw-2,10+(i*7)%9,t,i);
      for(let i=0;i<4;i++)weed(g,cx+PR*.95+i*3.5,Rw-2,8+(i*5)%8,t,i+3);
      const cs=Math.cos(ORB.tilt),sn=Math.sin(ORB.tilt);
      MO.forEach((m,j)=>{const a=m.ph+t*m.sp,u=ORB.a*Math.cos(a),v=ORB.b*Math.sin(a);if(v<0&&Math.hypot(u,v*2)<PR*1.1)return;
        g.text(cx+u*cs-v*sn-3,cy+(u*sn+v*cs)/2,j?'<><':(-Math.sin(a)>0?FISH_R:FISH_L))});
      el.innerHTML=g.html();return}
    for(const s of stars){const k=Math.sin(t*s.s+s.p);g.put(s.c,s.w,k>.85?'*':k>.3?'+':k>-.4?'.':' ')}
    const cs=Math.cos(ORB.tilt),sn=Math.sin(ORB.tilt);
    for(let i=0;i<220;i+=3){const a=i/220*6.283,u=ORB.a*Math.cos(a),v=ORB.b*Math.sin(a);g.put(cx+u*cs-v*sn,cy+(u*sn+v*cs)/2,'.')}
    // étoile filante toutes les 7 s
    const k=(t%7)/1.1;if(k<=1){g.pen=1;const sx=8+k*80,sy=4+k*20;[...'*=--...'].forEach((ch,i)=>g.put(sx-i*2,sy-i*.5,ch));g.pen=0}
    AK.ringed(g,{...P,spin:t*.5,relief:'planet',t});
    for(const m of MO){const a=m.ph+t*m.sp,u=ORB.a*Math.cos(a),v=ORB.b*Math.sin(a);
      AK.sphere(g,{x:cx+u*cs-v*sn,y:cy+(u*sn+v*cs)/2,r:m.r,spin:t*m.spin,relief:'moon',dim:.75+.25*Math.sin(a),pen:Math.sin(a)>0?1:0})}
    el.innerHTML=g.html()});
})();

// ---------- photo : elle « se développe » depuis sa version ASCII, bouton pour y revenir ----------
(()=>{const me=$('#station'),img=$('#photo'),port=$('#port'),tog=$('#tog');let txt=null;
  const COLS=78,ROWS=39;AK.fit(port,COLS);
  function ready(){txt=AK.image(img,COLS,ROWS);if(!txt)return;tog.hidden=false;
    if(R){port.textContent=txt;return}
    me.classList.add('ascii');const N='@#%*+=-:. ',t0=performance.now();
    (function f(t){const k=(t-t0)/1400;
      port.textContent=[...txt].map((ch,i)=>ch==='\n'?ch:((i%(COLS+1))/COLS+((i/(COLS+1))|0)/ROWS)/2<k?ch:N[(Math.random()*N.length)|0]).join('');
      if(k<1.1)requestAnimationFrame(f);else{port.textContent=txt;setTimeout(()=>{if(tog.getAttribute('aria-pressed')!=='true')me.classList.remove('ascii')},900)}})(t0)}
  img.complete&&img.naturalWidth?ready():img.addEventListener('load',ready);
  $('.ball',me).addEventListener('click',()=>{if(!tog.hidden&&getComputedStyle(tog).display==='none')tog.click()});
  tog.addEventListener('click',()=>{const on=tog.getAttribute('aria-pressed')!=='true';tog.setAttribute('aria-pressed',on);me.classList.toggle('ascii',on);tog.textContent=on?'Version photo':'Version ASCII'});
})();

// ---------- menu sur téléphone ----------
(()=>{const b=$('#menu'),top=b.closest('.top'),set=v=>{top.classList.toggle('open',v);b.setAttribute('aria-expanded',v);b.textContent=v?'Fermer':'Menu'};
  b.addEventListener('click',()=>set(!top.classList.contains('open')));
  $$('#nav a').forEach(a=>a.addEventListener('click',()=>set(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})})();

// ---------- expérience : étoiles qui scintillent, trajet en pointillés ----------
(()=>{const MK={big:[['   .   ',' --*-- ','   \'   '],['   :   ','-==*==-','   :   ']],small:[['       ','  -+-  ','       '],['   .   ','  -*-  ','   .   ']],ghost:[[' .   . ','   o   ',' \'   \' '],['  . .  ','   o   ','  \' \'  ']]};
  const MS={big:[['  _|_  ',' (_M_) ','~ ~~ ~~'],['  _|_  ',' (_M_) ','~~ ~~ ~']],small:[['       ','  ><>  ','  ~ ~  '],['       ',' ><>   ','  ~ ~  ']],ghost:[['   o   ','  .  O ','  ~~~  '],['  o    ','    .  ',' ~~~   ']]};
  const els=$$('[data-mk]'),mk=(el,f)=>el.textContent=(SEA()?MS:MK)[el.dataset.mk][f].join('\n');els.forEach(el=>mk(el,0));
  if(!R)setInterval(()=>els.forEach(el=>mk(el,Math.random()<.3?1:0)),420);else document.addEventListener('mj-theme',()=>els.forEach(el=>mk(el,0)));
  // le trajet se trace au fil du défilement : la partie visible suit le milieu de l'écran
  const rl=$$('.rail'),seen=new Map();
  function rails(){rl.forEach(el=>{const lh=parseFloat(getComputedStyle(el).lineHeight)||14,n=Math.ceil(el.clientHeight/lh),r=el.getBoundingClientRect();
    const k=R?n:Math.max(0,Math.min(n,Math.floor((innerHeight*.62-r.top)/lh)));
    if(seen.get(el)===k)return;seen.set(el,k);
    const sea=SEA();el.textContent=Array.from({length:n},(_,i)=>i>=k?' ':i%3===2?' ':(i===k-1&&k<n?(sea?'o':'.'):(sea?(i%3?'(':')'):':'))).join('\n')})}
  let rq=0;const rq1=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;rails()})};
  rails();addEventListener('scroll',rq1,{passive:true});addEventListener('resize',()=>{seen.clear();rq1()});addEventListener('load',()=>{seen.clear();rails()});
})();

// ---------- formation : trois planètes ----------
$$('[data-planet]').forEach(el=>{const C=48,Rw=22,g=new Grid(C,Rw),k=el.dataset.planet;AK.fit(el,C);
  AK.scene(el,t=>{g.clear();
    if(SEA()){waves(g,Rw-1,0,C,t,1);
      if(k==='moon'){// un champ d'algues et des bulles
        for(let i=0;i<9;i++)weed(g,8+i*4,Rw-2,6+((i*5)%7)*2,t,i);bubbles(g,6,42,2,Rw-4,t,6,k.length);spr(g,['<><'],36+Math.sin(t*.8)*6,6)}
      if(k==='ensim'){// une grande méduse et ses bulles
        spr(g,JELLY[Math.floor(t*2)%2],24,9+Math.sin(t*1.2)*1.5,0);bubbles(g,4,44,1,Rw-3,t,5,7);
        g.text(Math.round(((t*4)%60)-8),Rw-4,FISH_R)}
      if(k==='goal'){// l'île au trésor : le X marque 2027
        spr(g,['   _\\|//_  ','    \\|//   ','      |     ','      |     ',' .-~~~|~~~-. ','/     X     \\'],24,12,0);
        g.pen=2;g.put(24,14,'X');g.text(22,Rw-3,'2027');g.pen=0;
        const b=Math.sin(t*3)>0;g.put(34,4,b?'*':'.')}
      el.innerHTML=g.html();return}
    if(k==='moon')AK.sphere(g,{x:24,y:11,r:17,spin:t*.35,relief:'moon'});
    if(k==='ensim'){AK.ringed(g,{x:24,y:11,r:13,a:22,b:6,tilt:-.28,spin:t*.6,relief:'bands',t});
      const a=t*.7,u=21*Math.cos(a),v=4*Math.sin(a);AK.sphere(g,{x:24+u,y:11+v/2+u*-.13,r:2.2,pen:v>0?1:0})}
    if(k==='goal'){// planète encore à venir : un contour en tirets qui tourne
      g.pen=2;for(let i=0;i<64;i++){const a=i/64*6.283;if(Math.sin(a*8-t*2)<-.2)continue;const ch=Math.abs(Math.cos(a))>.92?'|':Math.abs(Math.sin(a))>.92?'-':Math.sin(a)*Math.cos(a)>0?'/':'\\';g.put(24+15*Math.cos(a),11+7.5*Math.sin(a),ch)}
      g.pen=1;g.text(22,11,'2027');g.pen=0;
      const b=Math.sin(t*3)>0;g.put(24,4,b?'+':'.');}
    el.innerHTML=g.html()})});

// ---------- projets : index, une mini-planète par projet, fiche au clic ----------
const KINDS=[['pro','Entreprise'],['school','École'],['perso','Personnel']];
const PJ=window.PROJECTS||[];
PJ.forEach((p,i)=>{const r=rng(i*13+5);r();r();p.look={ring:r()<.4,relief:['planet','bands','moon'][Math.floor(r()*3)],tilt:-.5+r(),sp:.3+r()*.6,sea:i%4}});
const thumb=(g,p,t,big)=>{const L=p.look,c=g.c/2,y=g.r/2,r=big?g.r*.62:g.r*.86;
  if(SEA()){const f=Math.floor(t*2)%2;
    if(L.sea===0)spr(g,JELLY[f],c,y-1+Math.sin(t*1.3)*1);
    if(L.sea===1){for(let i=0;i<4;i++){const xx=((t*(3+i)+i*9)%(g.c+10))-5;g.text(i%2?g.c-xx:xx,2+i*(g.r-3)/3,i%2?'<><':'><>')}}
    if(L.sea===2)spr(g,OCTO[f],c,y);
    if(L.sea===3){for(let i=0;i<6;i++)weed(g,c-7+i*3,g.r-1,4+((i*3)%5),t,i);bubbles(g,c-8,c+8,0,g.r-2,t,3,2)}
    if(big)bubbles(g,2,g.c-2,1,g.r-2,t,6,5);
    return}
  if(L.ring)AK.ringed(g,{x:c,y,r:r*.7,a:r*1.25,b:r*.32,tilt:L.tilt*.6,spin:t*L.sp,relief:L.relief,t});
  else AK.sphere(g,{x:c,y,r,spin:t*L.sp,relief:L.relief})};
$('#groups').innerHTML=KINDS.map(([k,n])=>{const items=PJ.filter(p=>p.kind===k);
  return `<h3 class="grp reveal"><b>${n}</b>(${items.length})</h3><div class="idx">${items.map((p,j)=>`<button class="pj reveal" type="button" data-i="${PJ.indexOf(p)}"><span class="no">${String(j+1).padStart(2,'0')}</span>${p.img?`<span class="th ph" aria-hidden="true"><img src="${p.img}" alt=""><pre></pre></span>`:'<pre class="th" aria-hidden="true"></pre>'}<span><h4>${p.title}</h4><span class="tg">${(p.tags||[]).slice(0,4).join(' · ')}</span></span><span class="go" aria-hidden="true">--></span></button>`).join('')}</div>`}).join('');
$$('#groups .reveal').forEach(el=>io.observe(el));
// projet avec image : la vignette ronde montre l'image, qui se développe depuis sa version ASCII (comme la photo de profil)
// et repasse en ASCII au survol
const SCR='@#%*+=-:. ';
$$('.pj').forEach(b=>{const th=$('.th',b);if(!th.classList.contains('ph'))return;
  const im=$('img',th),pre=$('pre',th),C=32,Rw=16;AK.fit(pre,C);let txt=null,raf=0;
  const scramble=(ms,done)=>{cancelAnimationFrame(raf);if(R||!txt){pre.textContent=txt||'';done&&done();return}const t0=performance.now();
    (function f(t){const k=(t-t0)/ms;pre.textContent=[...txt].map((ch,i)=>ch==='\n'?ch:((i%(C+1))/C+((i/(C+1))|0)/Rw)/2<k?ch:SCR[(Math.random()*SCR.length)|0]).join('');
      if(k<1.1)raf=requestAnimationFrame(f);else{pre.textContent=txt;done&&done()}})(t0)};
  const on=()=>{b.classList.add('asc');scramble(500)},off=()=>b.classList.remove('asc');
  const ready=()=>{txt=AK.image(im,C,Rw);if(!txt)return;
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();b.classList.add('asc');
      scramble(1100,()=>setTimeout(()=>{if(!b.matches(':hover,:focus-visible'))off()},700))},{threshold:.6}).observe(th);
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on()});b.addEventListener('pointerleave',off);
    b.addEventListener('focus',on);b.addEventListener('blur',off)};
  im.complete&&im.naturalWidth?ready():im.addEventListener('load',ready)});
$$('.pj').forEach(b=>{const p=PJ[+b.dataset.i],el=$('pre.th',b);if(!el)return;const g=new Grid(24,11);AK.fit(el,24);let hover=0;
  b.addEventListener('pointerenter',()=>hover=1);b.addEventListener('pointerleave',()=>hover=0);
  let acc=0,lt=0;AK.scene(el,t=>{acc+=(t-lt)*(hover?3:1);lt=t;g.clear();thumb(g,p,acc,false);el.innerHTML=g.html()})});

const sheet=$('#sheet');let sheetScene=null;
$('#groups').addEventListener('click',e=>{const b=e.target.closest('.pj');if(!b)return;const p=PJ[+b.dataset.i],n=PJ.filter(q=>q.kind===p.kind).indexOf(p)+1,kind=KINDS.find(k=>k[0]===p.kind)[1];
  sheet.innerHTML=`<div class="bar"><span>PROJET ${String(n).padStart(2,'0')} / ${kind}</span><button class="x" type="button">[x] Fermer</button></div>
   <div class="in"><div class="vis">${p.img?`<img src="${p.img}" alt="">`:''}<pre aria-hidden="true"></pre></div><div><small>${[p.where,p.when].filter(Boolean).join(' · ')}</small><h3>${p.title}</h3><p>${p.desc||''}</p>
   ${p.missions&&p.missions.length?`<dl>${p.missions.map(([a,c])=>`<dt>${a}</dt><dd>${c}</dd>`).join('')}</dl>`:''}
   <div class="tags">${(p.tags||[]).map(t=>`<span>${t}</span>`).join('')}</div>${p.link?`<a class="btn" href="${p.link}" target="_blank" rel="noopener">Voir le code</a>`:''}</div></div>`;
  sheet.showModal();
  const vis=$('.vis',sheet),pre=$('pre',vis),C=64,Rw=24;AK.fit(pre,C);
  if(p.img){const im=$('img',vis);const go=()=>{const txt=AK.image(im,C,Rw);if(!txt){vis.classList.add('dev');return}pre.textContent=txt;setTimeout(()=>vis.classList.add('dev'),R?0:1100)};
    im.complete&&im.naturalWidth?go():im.addEventListener('load',go)}
  else{const g=new Grid(C,Rw);if(sheetScene)sheetScene.on=false;
    sheetScene=AK.scene(pre,t=>{g.clear();thumb(g,p,t,true);g.pen=2;g.text(C/2-7,Rw-2,'visuel à venir');g.pen=0;pre.innerHTML=g.html()});sheetScene.on=!R}
});
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('.x'))sheet.close()});
sheet.addEventListener('close',()=>{if(sheetScene)sheetScene.on=false});

// ---------- compétences : trois niveaux, la fusée a un étage par niveau ----------
(()=>{const S=(window.SKILLS||[]).filter(c=>c.title!=='Communication'),LANG=(window.SKILLS||[]).find(c=>c.title==='Communication');
  const TIERS=[{k:'***',t:'Spécialités',p:'Ce que je pratique au quotidien, en entreprise comme en projet.',lv:[4]},
    {k:'**',t:'Je maîtrise aussi',p:'Utilisé en projet, je suis autonome dessus.',lv:[3]},
    {k:'*',t:"J'ai aussi des bases en",p:'Découvert en cours ou en projet, prêt à être approfondi.',lv:[1,2]}];
  const nice=s=>(s.charAt(0)+s.slice(1).toLowerCase()).replace('cao','CAO').replace('3d','3D').replace('devops','DevOps');
  $('#doms').innerHTML=TIERS.map((T,i)=>{const rows=S.map(c=>[c.title,c.skills.filter(([,l])=>T.lv.includes(l)).map(([n])=>n)]).filter(([,l])=>l.length);
    return `<div class="dom t${i+1} reveal" data-i="${i}"><h3><i aria-hidden="true">${T.k}</i>${T.t}</h3><p>${T.p}</p><dl>${rows.map(([d,l])=>`<div><dt>${nice(d)}</dt><dd>${l.map(n=>`<span>${n}</span>`).join('')}</dd></div>`).join('')}</dl></div>`}).join('');
  if(LANG)$('#langs').innerHTML='<b>Langues</b>'+LANG.skills.map(([n])=>n.replace(' (Natif)',', langue maternelle').replace('(C1 - 940)','(C1, score 940)')).join(' · ');
  $$('#doms .reveal').forEach(el=>io.observe(el));
  const ship=$('#ship'),IN=12,H=[6,4,3];let on=0;
  const pad=(s,w)=>{const l=Math.floor((w-s.length)/2);return ' '.repeat(l)+s+' '.repeat(w-s.length-l)};
  function draw(){const L=[],o='     ';const B=(s,i)=>i===on?`<b class="on">${s}</b>`:s;
    if(SEA()){// un phare : un étage par niveau, la lumière tourne en haut
      const ph=Math.floor(performance.now()/400)%4;
      L.push(ph===0?'  ---- ':'       ',
        ['     ','  \\  ','  -- ','  /  '][ph]+'    _/\\_'+['','  /','  --','  \\'][ph],
        o+'    |(**)|',o+'    |____|',o+'    |    |',o+'   /======\\');
      const IW=8;TIERS.forEach((T,i)=>{const w=IW+i*2,sp=' '.repeat(Math.max(0,4-i));
        L.push(B(o+sp+'|'+'='.repeat(w)+'|',i));for(let r=0;r<H[i];r++)L.push(B(o+sp+'|'+pad(r===Math.floor(H[i]/2)?T.k:(r%2?'':'  []'),w).slice(0,w)+'|',i))});
      L.push(o+' /'+'_'.repeat(IW+6)+'\\');
      const tw=performance.now()/300;L.push(Array.from({length:26},(_,c)=>Math.sin(c*.5-tw)>.2?'~':' ').join(''),
        Array.from({length:26},(_,c)=>Math.sin(c*.4+tw*.7)>.5?'~':' ').join(''));
      ship.innerHTML=L.join('\n');return}
    L.push(o+'      /\\',o+'     /  \\',o+'    /    \\',o+'   /  MJ  \\',o+'  /        \\');
    TIERS.forEach((T,i)=>{L.push(B(o+' |'+'='.repeat(IN)+'|',i));for(let r=0;r<H[i];r++)L.push(B(o+' |'+pad(r===Math.floor(H[i]/2)?T.k:'',IN)+'|',i))});
    L.push(o+' |'+'='.repeat(IN)+'|',o+'/|  ||    ||  |\\','    / |____________| \\','   /___|  /____\\  |___\\');
    const F='%#*+:.',fl=(n,w)=>Array.from({length:w},()=>F[Math.min(5,n+Math.floor(Math.random()*3))]).join('');
    if(!R)L.push('<span class="fl">'+' '.repeat(12)+fl(0,4)+'</span>','<span class="fl">'+' '.repeat(13)+fl(1,2)+'</span>','<span class="fl">'+' '.repeat(13)+fl(3,2)+'</span>');
    ship.innerHTML=L.join('\n')}
  draw();if(!R)setInterval(draw,90);
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){on=+e.target.dataset.i;$$('.dom').forEach(d=>d.classList.toggle('on',+d.dataset.i===on))}}),{rootMargin:'-45% 0px -45% 0px'});
  $$('.dom').forEach(d=>so.observe(d));
})();

// ---------- planète des habitants ----------
const stage=$('#stage'),planet=$('#planet'),flag=$('#flag');
const PC=120,PRw=58,PX=60,PY=33,PRAD=36,pg=new Grid(PC,PRw);
AK.fit(planet,PC);
// la mer : bateau pirate posé sur l'eau ; WY = ligne d'eau, DY = pont, DX0..DX1 = largeur du pont (en cases)
const WY=40,DY=33,DX0=30,DX1=92,MAST=60,MTOP=5;
function drawShip(t){pg.clear();
  // ciel : quelques mouettes
  for(let i=0;i<3;i++){const x=((t*(2+i)+i*40)%(PC+10))-5;pg.text(x,6+i*4+Math.round(Math.sin(t+i)),Math.sin(t*4+i)>0?'v':'-v-'.slice(0,Math.sin(t*4+i)>-.5?3:1))}
  // mâts et voiles
  pg.pen=0;for(let r=MTOP;r<DY;r++)pg.put(MAST,r,'|');for(let r=MTOP+8;r<DY;r++)pg.put(MAST-22,r,'|');for(let r=MTOP+10;r<DY;r++)pg.put(MAST+20,r,'|');
  pg.text(MAST-3,MTOP+3,'[___]');
  const sail=(x,y0,y1,w)=>{for(let r=y0;r<=y1;r++){const k=(r-y0)/(y1-y0),bw=Math.round(w*(.55+.45*Math.sin(Math.PI*k))+Math.sin(t*1.2)*.6);
    pg.put(x-bw,r,r===y0||r===y1?'_':'(');for(let c=x-bw+1;c<x+bw;c++)if(c!==x)pg.put(c,r,r===y0||r===y1?'_':((r-y0)%3===0?'-':' '));pg.put(x+bw,r,r===y0||r===y1?'_':')')}};
  sail(MAST,MTOP+6,MTOP+15,11);sail(MAST,MTOP+17,DY-3,13);sail(MAST-22,MTOP+11,DY-4,8);sail(MAST+20,MTOP+13,DY-4,8);
  pg.pen=2;pg.text(MAST-2,MTOP+20,'x x');pg.text(MAST-1,MTOP+21,'\\_/');pg.pen=0;
  // coque
  pg.text(DX0-6,DY-1,'__');pg.text(DX1+2,DY-2,'_|');
  for(let r=DY;r<=WY;r++){const k=r-DY,x0=DX0-5+Math.round(k*k*.35),x1=DX1+5-Math.round(k*k*.35);pg.put(x0,r,'\\');pg.put(x1,r,'/');
    for(let c=x0+1;c<x1;c++)pg.put(c,r,r===DY?'=':r===DY+2?((c-x0)%8===4?'O':'-'):r===WY?'~':k%2?'=':'-')}
  for(let c=DX0-6;c<=DX1+6;c++)pg.put(c,DY-1,c<DX0-4||c>DX1+4?pg.get(c,DY-1):(c%3?'_':'|'));
  // eau : vagues en surface, poissons, méduse et algues au fond
  pg.pen=1;waves(pg,WY,0,PC,t,2);waves(pg,WY+2,0,PC,t*1.3+5,1);pg.pen=0;
  for(let i=0;i<3;i++){const x=((t*(5+i*2)+i*37)%(PC+20))-10;pg.text(i%2?PC-x:x,WY+6+i*4,i%2?FISH_L:'><>')}
  spr(pg,JELLY[Math.floor(t*2)%2],18,WY+10+Math.sin(t)*1.5,0);
  for(let i=0;i<7;i++)weed(pg,70+i*5,PRw-1,4+(i*5)%6,t,i);
  bubbles(pg,14,24,WY+2,PRw-2,t,3,6);
  planet.innerHTML=pg.html()}
function drawPlanet(t){if(SEA())return drawShip(t);pg.clear();const spin=t*.25;
  const r=rng(3);for(let i=0;i<40;i++){const c=Math.floor(r()*PC),w=Math.floor(r()*PRw);if(Math.hypot(c-PX,(w-PY)*2)>PRAD+3){const k=Math.sin(t*(1+r()*2)+i);pg.put(c,w,k>.6?'+':'.')}}
  AK.sphere(pg,{x:PX,y:PY,r:PRAD,spin,relief:'planet'});
  planet.innerHTML=pg.html()}
AK.scene(planet,drawPlanet);

// habitants : sprites ASCII, les « o » sont des yeux qui suivent le pointeur
const SPR=[[' .---. ','( o o )',' \\_v_/ '],['  \\ /  ',' [o o] ',' d   b '],['  ___  ',' ( o ) ',' /|||\\ '],[' /\\_/\\ ','( o.o )','  " "  ']];
const START=[-40,-72,128,200];
const M=SPR.map((s,i)=>{const el=document.createElement('pre');el.className='mon'+(i%2?' b':'');
  el.innerHTML=s.join('\n').replace(/o/g,'<span class="e">o</span>');stage.appendChild(el);
  return{el,mode:'ground',th:(START[i]-90)*Math.PI/180,w:(i%2?1:-1)*(.08+.05*i),hop:0,hv:0,x:0,y:0,vx:0,vy:0,phi:0,eyes:$$('.e',el),w0:0,h0:0}});
let C={x:0,y:0},RAD=1,cw=1;
let SG={};
function measure(){const W=planet.getBoundingClientRect().width;cw=W/PC;C={x:(PX)*cw,y:PY*cw*2};RAD=PRAD*cw;
  SG={W,deck:(DY-.2)*cw*2,water:WY*cw*2,x0:DX0*cw,x1:DX1*cw,row:cw*2};
  stage.style.setProperty('--mf',Math.max(11,cw*2.6)+'px');M.forEach(m=>{m.w0=m.el.offsetWidth;m.h0=m.el.offsetHeight});
  if(SEA()){flag.style.left=(MAST*cw+cw*.5)+'px';flag.style.top=(MTOP*cw*2-flag.offsetHeight+cw*6)+'px';return}
  // drapeau planté en haut à droite
  flag.style.left=(C.x+RAD*Math.cos(-1.05))+'px';flag.style.top=(C.y+RAD*Math.sin(-1.05)-flag.offsetHeight)+'px';
}
const flagPre=$('pre',flag);flagPre.textContent=' ______\n|  MJ  \\\n|______/\n|\n|\n|';
measure();addEventListener('resize',()=>setTimeout(measure,120));document.fonts&&document.fonts.ready.then(measure);
let ptr={x:-1e4,y:-1e4},held=null,off={x:0,y:0},hist=[];
addEventListener('pointermove',e=>{ptr={x:e.clientX,y:e.clientY};if(held){const r=stage.getBoundingClientRect();held.x=e.clientX-r.left+off.x;held.y=e.clientY-r.top+off.y;hist.push([performance.now(),held.x,held.y]);if(hist.length>6)hist.shift()}},{passive:true});
M.forEach(m=>{
  m.el.addEventListener('pointerdown',e=>{e.preventDefault();m.el.setPointerCapture(e.pointerId);const r=stage.getBoundingClientRect();
    if(m.mode==='ground'&&!SEA()){m.x=C.x+Math.cos(m.th)*(RAD+m.hop);m.y=C.y+Math.sin(m.th)*(RAD+m.hop)}
    if(SEA()&&m.mode==='ground')m.y=SG.deck-m.hop;
    off={x:m.x-(e.clientX-r.left),y:m.y-(e.clientY-r.top)};held=m;m.mode='held';m.el.classList.add('held');hist=[[performance.now(),m.x,m.y]]});
  const drop=()=>{if(held!==m)return;held=null;m.el.classList.remove('held');m.mode='air';
    const a=hist[0],z=hist[hist.length-1],dt=Math.max(16,z[0]-a[0])/1000,V=RAD*7;m.vx=Math.max(-V,Math.min(V,(z[1]-a[1])/dt));m.vy=Math.max(-V,Math.min(V,(z[2]-a[2])/dt))};
  m.el.addEventListener('pointerup',drop);m.el.addEventListener('pointercancel',drop);
});
// changement de thème : tout le monde revient sur le pont ou sur la planète
document.addEventListener('mj-theme',()=>{measure();M.forEach((m,i)=>{m.mode='ground';m.hop=0;m.hv=0;m.x=SG.x0+(i+.5)*(SG.x1-SG.x0)/M.length;m.y=SG.deck;m.vx=m.vy=0})});
M.forEach((m,i)=>{m.x=SG.x0+(i+.5)*(SG.x1-SG.x0)/M.length;m.y=SG.deck;m.sw=(i%2?1:-1)});
const cheer=()=>M.forEach((m,i)=>{if(m.mode==='ground')setTimeout(()=>{m.hv=SEA()?SG.row*6:RAD*1.6},i*120)});
let last=performance.now();
function step(t){const dt=Math.min(.033,(t-last)/1000);last=t;
  const sea=SEA(),now=t/1000;
  for(const m of M){
    if(sea&&m.mode!=='held'){// l'équipage marche sur le pont ; jeté à l'eau, il nage jusqu'au bateau et remonte par la coque
      const G=SG.row*70,sp=SG.row*2.2;
      if(m.mode==='ground'){m.x+=m.sw*sp*dt;if(m.x<SG.x0+m.w0/2){m.x=SG.x0+m.w0/2;m.sw=1}if(m.x>SG.x1-m.w0/2){m.x=SG.x1-m.w0/2;m.sw=-1}
        if(Math.random()<.004)m.sw=-m.sw;
        if(m.hop<=0&&m.hv<=0&&Math.random()<.003)m.hv=SG.row*(5+Math.random()*4);
        if(m.hv>0||m.hop>0){m.hop+=m.hv*dt;m.hv-=G*.5*dt;if(m.hop<=0){m.hop=0;m.hv=0}}
        m.y=SG.deck-m.hop;m.phi+=(Math.sin(now*6+m.sw)*4-m.phi)*.2}
      else if(m.mode==='air'){const py=m.y;m.vy+=G*dt;m.vx*=.995;m.x+=m.vx*dt;m.y+=m.vy*dt;
        if(m.x<m.w0/2){m.x=m.w0/2;m.vx=Math.abs(m.vx)*.5}if(m.x>SG.W-m.w0/2){m.x=SG.W-m.w0/2;m.vx=-Math.abs(m.vx)*.5}
        m.phi+=m.vx*dt*.8;
        if(m.vy>0&&py<=SG.deck&&m.y>=SG.deck&&m.x>SG.x0&&m.x<SG.x1){m.y=SG.deck;m.mode='ground';m.hop=0;m.hv=0;m.phi=0;m.sw=m.vx>0?1:-1}
        else if(m.y>=SG.water+SG.row*.8){m.mode='swim';m.vx=0;m.vy=0;m.phi=0}}
      else if(m.mode==='swim'){const tx=Math.max(SG.x0-SG.row*2,Math.min(SG.x1+SG.row*2,m.x)),d=tx-m.x;
        m.y+=((SG.water+SG.row*.9+Math.sin(now*3+m.sw)*SG.row*.25)-m.y)*.15;m.phi=Math.sin(now*8)*10;
        if(Math.abs(d)<2){m.mode='climb'}else m.x+=Math.sign(d)*Math.min(Math.abs(d),sp*1.4*dt)}
      else if(m.mode==='climb'){m.y-=SG.row*3*dt;m.phi=Math.sin(now*10)*6;
        const edge=m.x<SG.x0?SG.x0+m.w0/2:m.x>SG.x1?SG.x1-m.w0/2:m.x;
        if(m.y<=SG.deck){m.y=SG.deck;m.x=edge;m.mode='ground';m.phi=0;m.sw=m.x<(SG.x0+SG.x1)/2?1:-1}}
      m.el.style.transform=`translate(${m.x-m.w0/2}px,${m.y-m.h0}px) rotate(${m.phi}deg)`;
      for(const e of m.eyes){const b=e.getBoundingClientRect(),dx=ptr.x-(b.left+b.width/2),dy=ptr.y-(b.top+b.height/2),len=Math.hypot(dx,dy)||1,k=Math.min(2.5,len/40);
        e.style.transform=`translate(${dx/len*k}px,${dy/len*k}px)`}
      continue}
    if(m.mode==='ground'){m.th+=m.w*dt;if(Math.random()<.004)m.w=-m.w;
      if(m.hop<=0&&m.hv<=0&&Math.random()<.003)m.hv=RAD*(.6+Math.random()*.5);
      if(m.hv>0||m.hop>0){m.hop+=m.hv*dt;m.hv-=RAD*6*dt;if(m.hop<=0){m.hop=0;m.hv=0}}
      m.x=C.x+Math.cos(m.th)*(RAD+m.hop);m.y=C.y+Math.sin(m.th)*(RAD+m.hop);
      m.phi+=((m.th*180/Math.PI+90)-m.phi+540)%360-180;
    }else if(m.mode==='held'){m.phi+=(Math.max(-35,Math.min(35,(hist.length>1?(hist[hist.length-1][1]-hist[0][1]):0)*-.6))-m.phi)*.2}
    else{const dx=C.x-m.x,dy=C.y-m.y,d=Math.hypot(dx,dy)||1,g=RAD*9;
      m.vx+=dx/d*g*dt;m.vy+=dy/d*g*dt;const damp=d>RAD*3?.97:.998;m.vx*=damp;m.vy*=damp;m.x+=m.vx*dt;m.y+=m.vy*dt;
      const target=Math.atan2(m.y-C.y,m.x-C.x)*180/Math.PI+90;m.phi+=(((target-m.phi+540)%360)-180)*Math.min(1,dt*6);
      if(d<=RAD){const nx=-dx/d,ny=-dy/d,vr=m.vx*nx+m.vy*ny;m.x=C.x+nx*RAD;m.y=C.y+ny*RAD;
        if(vr<-RAD*2.2){m.vx-=1.45*vr*nx;m.vy-=1.45*vr*ny}
        else{const vt=-m.vx*ny+m.vy*nx;m.th=Math.atan2(ny,nx);m.w=Math.max(-1.2,Math.min(1.2,vt/RAD*.5))||.1;m.mode='ground';m.hop=0;m.hv=0}}}
    m.el.style.transform=`translate(${m.x-m.w0/2}px,${m.y-m.h0}px) rotate(${m.phi}deg)`;
    for(const e of m.eyes){const b=e.getBoundingClientRect(),dx=ptr.x-(b.left+b.width/2),dy=ptr.y-(b.top+b.height/2),a=-m.phi*Math.PI/180;
      const lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a),len=Math.hypot(lx,ly)||1,k=Math.min(2.5,len/40);
      e.style.transform=`translate(${lx/len*k}px,${ly/len*k}px)`}
  }
  requestAnimationFrame(step)}
requestAnimationFrame(step);

// drapeau : on le tire vers le haut pour soulever une part de la planète
// drapeau : on le tire vers le haut, il s'arrache et ouvre la page personnelle
let y0=null,pull=0;
const setPull=v=>{pull=v;flagPre.style.transform=`translateY(${-v}px)`};
function warp(href){const el=$('#warp');if(R){location.href=href;return}
  const cols=Math.ceil(innerWidth/8.4),rows=Math.ceil(innerHeight/16),N=SEA()?'~~-~.o':'.:+*#%@',t0=performance.now();el.classList.add('on');
  (function f(t){const k=(t-t0)/650;let out='';
    for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const d=Math.hypot(c/cols-.5,(r/rows-.5)*.6);out+=d<k*.9?N[(Math.random()*N.length)|0]:' '}out+='\n'}
    el.textContent=out;if(k<1)requestAnimationFrame(f);else location.href=href})(t0)}
flag.addEventListener('pointerdown',e=>{e.preventDefault();y0=e.clientY;flag.setPointerCapture(e.pointerId);flag.classList.add('pulling')});
flag.addEventListener('pointermove',e=>{if(y0===null)return;setPull(Math.min(90,Math.max(0,y0-e.clientY)))});
const rel=()=>{if(y0===null)return;y0=null;flag.classList.remove('pulling');
  if(pull>45){warp(flag.href);return}
  setPull(0);flagPre.animate([{transform:'rotate(0)'},{transform:'rotate(-8deg)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}],{duration:500})};
flag.addEventListener('pointerup',rel);flag.addEventListener('pointercancel',()=>{y0=null;flag.classList.remove('pulling');setPull(0)});
// un clic seul montre qu'il faut tirer ; au clavier, Entrée ouvre la page
flag.addEventListener('click',e=>{if(e.detail>0)e.preventDefault()});
flag.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();warp(flag.href)}});

// ---------- la fusée : elle descend dans la voie de gauche puis se pose sur la planète ----------
(()=>{const rk=$('#rocket'),tr=$('#trail'),main=$('main');
  const UP=['    /\\    ','   /  \\   ','  | () |  ','  | MJ |  ','  |    |  ',' /|    |\\ ','/_|____|_\\','   /__\\   '];
  // tête en bas : le dessin retourné ligne par ligne, obliques inversées
  const DOWN=['   \\--/   ','\\-|----|-/',' \\|    |/ ','  |    |  ','  | MJ |  ','  | () |  ','   \\  /   ','    \\/    '];
  const F='%#*+:.';let vel=0,lastY=scrollY,landed=false,dir=1;
  function frame(){const sy=scrollY;vel+=((sy-lastY)-vel)*.2;lastY=sy;if(Math.abs(vel)>.6)dir=vel>0?1:-1;
    const mr=main.getBoundingClientRect(),gut=parseFloat(getComputedStyle(main).paddingRight);
    const W=rk.offsetWidth,H=13*UP.length;
    const laneX=mr.left+gut+10,baseY=110+Math.min(1,sy/500)*(innerHeight*.42-110);
    const sea=SEA();
    if(sea){// l'ancre : elle descend au bout de sa chaîne avec le défilement et remonte quand on remonte
      const AN=['    O    ','    |    ','  --+--  ','    |    ','\\   |   /',' \\__|__/ '],AH=13*AN.length;
      const pr=planet.getBoundingClientRect(),stop=pr.top+SG.water-AH+13*2,ay=Math.min(baseY+60,stop),ax=laneX;
      rk.innerHTML=AN.join('\n');rk.style.transform=`translate(${ax}px,${ay}px)`;
      const n=Math.max(0,Math.floor((ay-64)/13));
      tr.textContent=Array.from({length:n},(_,i)=>(i+Math.floor(scrollY/13))%2?'    8':'    o').join('\n');
      tr.style.transform=`translate(${ax}px,${ay-n*13}px)`;
      const st=stop<=baseY+60;if(st!==landed){landed=st;if(st)cheer()}return}
    const pr=planet.getBoundingClientRect(),cx=pr.left+C.x,top=pr.top+C.y-RAD-H+4;
    let x=laneX,y=baseY;const dist=top-baseY;
    if(dist<320){const k=Math.max(0,Math.min(1,1-dist/320));x=laneX+(cx-W/2-laneX)*k*k*(3-2*k)}
    if(dist<=0)y=top;
    const now=dist<=0;if(now!==landed){landed=now;if(now)cheer()}
    const down=!landed&&dir>0;
    const thrust=landed?0:Math.min(5,1+Math.floor(Math.abs(vel)/8));
    const fl=[];for(let i=0;i<thrust;i++){const w=Math.max(1,4-i);fl.push(' '.repeat(5-Math.ceil(w/2))+Array.from({length:w},()=>F[Math.min(5,i+Math.floor(Math.random()*2))]).join(''))}
    // la flamme sort toujours à l'arrière : au-dessus quand la fusée pique vers le bas
    if(down){rk.innerHTML=(fl.length?'<span class="fl">'+fl.reverse().join('\n')+'</span>\n':'')+DOWN.join('\n');y-=fl.length*13}
    else rk.innerHTML=UP.join('\n')+(fl.length?'\n<span class="fl">'+fl.join('\n')+'</span>':'');
    rk.style.transform=`translate(${x}px,${y}px)`;
    // traînée derrière la fusée quand elle va vite
    const n=landed?0:Math.min(14,Math.floor(Math.abs(vel)/4));
    tr.textContent=Array.from({length:n},(_,i)=>i%2?'    :':'    .').join('\n');
    tr.style.transform=`translate(${x}px,${down?y-n*13:y+rk.offsetHeight}px)`;
  }
  frame();addEventListener('scroll',frame,{passive:true});addEventListener('resize',frame);
  if(!R)setInterval(frame,90);
})();
})();
