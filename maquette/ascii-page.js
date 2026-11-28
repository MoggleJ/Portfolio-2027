// Maquette « tout en ASCII » : chaque décor de la page est dessiné en caractères avec ascii-kit.js.
(function(){
const {Grid}=AK,R=AK.reduced;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

// ---------- titres, apparitions, phrases tapées ----------
$$('[data-title]').forEach(el=>AK.title(el,el.dataset.title));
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
  function draw(t){const sy=scrollY;vel+=((sy-lastY)-vel)*.25;lastY=sy;
    x.clearRect(0,0,W,H);x.font='13px "IBM Plex Mono",monospace';x.textBaseline='middle';
    for(const s of stars){const y=((s.y-sy*s.z)%(H*3)+H*3)%(H*3)-H*.1;if(y<-20||y>H+20)continue;
      const k=Math.sin(t*s.s+s.p),ch=k>.8?'*':k>.2?'+':'.';
      x.fillStyle=`rgba(201,184,255,${(.18+s.z*.7)*(k>.2?1:.7)})`;x.fillText(ch,s.x,y);
      const sp=Math.abs(vel)*s.z;
      if(sp>6){const n=Math.min(6,Math.floor(sp/6)),d=vel>0?1:-1;x.fillStyle=`rgba(201,184,255,${.12+s.z*.3})`;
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
  tog.addEventListener('click',()=>{const on=tog.getAttribute('aria-pressed')!=='true';tog.setAttribute('aria-pressed',on);me.classList.toggle('ascii',on);tog.textContent=on?'Version photo':'Version ASCII'});
})();

// ---------- expérience : étoiles qui scintillent, trajet en pointillés ----------
(()=>{const MK={big:[['   .   ',' --*-- ','   \'   '],['   :   ','-==*==-','   :   ']],small:[['       ','  -+-  ','       '],['   .   ','  -*-  ','   .   ']],ghost:[[' .   . ','   o   ',' \'   \' '],['  . .  ','   o   ','  \' \'  ']]};
  const els=$$('[data-mk]');els.forEach(el=>el.textContent=MK[el.dataset.mk][0].join('\n'));
  if(!R)setInterval(()=>els.forEach((el,i)=>{el.textContent=MK[el.dataset.mk][Math.random()<.3?1:0].join('\n')}),420);
  function rails(){$$('.rail').forEach(el=>{const n=Math.ceil(el.clientHeight/14);el.textContent=Array.from({length:n},(_,i)=>i%3===2?' ':':').join('\n')})}
  rails();addEventListener('resize',rails);addEventListener('load',rails);
})();

// ---------- formation : trois planètes ----------
$$('[data-planet]').forEach(el=>{const C=48,Rw=22,g=new Grid(C,Rw),k=el.dataset.planet;AK.fit(el,C);
  AK.scene(el,t=>{g.clear();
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
PJ.forEach((p,i)=>{const r=rng(i*13+5);r();r();p.look={ring:r()<.4,relief:['planet','bands','moon'][Math.floor(r()*3)],tilt:-.5+r(),sp:.3+r()*.6}});
const thumb=(g,p,t,big)=>{const L=p.look,c=g.c/2,y=g.r/2,r=big?g.r*.62:g.r*.86;
  if(L.ring)AK.ringed(g,{x:c,y,r:r*.7,a:r*1.25,b:r*.32,tilt:L.tilt*.6,spin:t*L.sp,relief:L.relief,t});
  else AK.sphere(g,{x:c,y,r,spin:t*L.sp,relief:L.relief})};
$('#groups').innerHTML=KINDS.map(([k,n])=>{const items=PJ.filter(p=>p.kind===k);
  return `<h3 class="grp reveal"><b>${n}</b>(${items.length})</h3><div class="idx">${items.map((p,j)=>`<button class="pj reveal" type="button" data-i="${PJ.indexOf(p)}"><span class="no">${String(j+1).padStart(2,'0')}</span><pre class="th" aria-hidden="true"></pre><span><h4>${p.title}</h4><span class="tg">${(p.tags||[]).slice(0,4).join(' · ')}</span></span><span class="go" aria-hidden="true">--></span></button>`).join('')}</div>`}).join('');
$$('#groups .reveal').forEach(el=>io.observe(el));
$$('.pj').forEach(b=>{const p=PJ[+b.dataset.i],el=$('.th',b),g=new Grid(24,11);AK.fit(el,24);let hover=0;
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

// ---------- compétences : jauges et fusée, un étage par domaine ----------
(()=>{const LV=['bases','intermédiaire','autonome','avancé'],S=window.SKILLS||[];
  const gauge=l=>`<span class="gauge" aria-hidden="true">[${'#'.repeat(l)}<s>${'.'.repeat(4-l)}</s>]</span><span class="sr">niveau ${LV[l-1]}</span>`;
  $('#lv').innerHTML=LV.map((n,i)=>`<span>${gauge(i+1)} ${n}</span>`).join('');
  $('#doms').innerHTML=S.map((c,i)=>`<div class="dom reveal" data-i="${i}"><h3><i>${String(i+1).padStart(2,'0')}</i>${c.title}</h3><div class="sks">${c.skills.map(([n,l])=>`<span class="sk">${n}${gauge(l)}</span>`).join('')}</div></div>`).join('');
  $$('#doms .reveal').forEach(el=>io.observe(el));
  const ship=$('#ship'),IN=10;let on=-1;
  const pad=(s,w)=>{const l=Math.floor((w-s.length)/2);return ' '.repeat(l)+s+' '.repeat(w-s.length-l)};
  function draw(t){const L=[],B=(s,i)=>i===on?`<b class="on">${s}</b>`:s,o='      ';
    L.push(o+'     /\\','',o+'    /  \\',o+'   / MJ \\',o+'  /      \\');
    S.forEach((c,i)=>{L.push(B(o+' |'+'='.repeat(IN)+'|',i),B(o+' |'+pad(String(i+1).padStart(2,'0'),IN)+'|',i),B(o+' |'+pad(i===on?'<  >':'',IN)+'|',i))});
    L.push(o+' |'+'='.repeat(IN)+'|',o+'/|  ||  ||  |\\','     / |__________| \\','    /___|  /__\\  |___\\');
    const F='%#*+:.';const fl=(n,w)=>Array.from({length:w},()=>F[Math.min(F.length-1,n+Math.floor(Math.random()*3))]).join('');
    if(!R){L.push('<span class="fl">'+'           '+fl(0,4)+'</span>','<span class="fl">'+'            '+fl(1,2)+'</span>','<span class="fl">'+'            '+fl(3,2)+'</span>')}
    ship.innerHTML=L.filter(l=>l!=='').join('\n')}
  draw(0);if(!R)setInterval(draw,90);
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){on=+e.target.dataset.i;$$('.dom').forEach(d=>d.classList.toggle('on',+d.dataset.i===on))}}),{rootMargin:'-45% 0px -45% 0px'});
  $$('.dom').forEach(d=>so.observe(d));
})();

// ---------- planète des habitants ----------
const stage=$('#stage'),planet=$('#planet'),flag=$('#flag');
const PC=120,PRw=58,PX=60,PY=33,PRAD=36,pg=new Grid(PC,PRw);
AK.fit(planet,PC);
let pull=0,opened=false;
// intérieur : trois couches, des souvenirs dans chacune
const RELICS=[[.86,-.45,'[=]'],[.84,-1.05,'-=>'],[.55,-.35,'?'],[.55,-1.1,'?'],[.22,-.32,'[o]'],[.2,-1.1,'<3']];
function drawPlanet(t){pg.clear();const spin=t*.25;
  const r=rng(3);for(let i=0;i<40;i++){const c=Math.floor(r()*PC),w=Math.floor(r()*PRw);if(Math.hypot(c-PX,(w-PY)*2)>PRAD+3){const k=Math.sin(t*(1+r()*2)+i);pg.put(c,w,k>.6?'+':'.')}}
  const wedge=(x,y)=>x>0&&y<0;
  const lift=pull/(2);
  AK.sphere(pg,{x:PX,y:PY,r:PRAD,spin,relief:'planet',skip:(pull>0||opened)?wedge:null});
  if(pull>0||opened){
    for(let w=Math.floor(PY-PRAD/2);w<=PY;w++)for(let c=PX;c<=PX+PRAD;c++){const x=(c+.5-PX)/PRAD,y=(w+.5-PY)*2/PRAD,d=Math.hypot(x,y);if(d>1||!wedge(x,y))continue;
      // bords de la coupe, croûte, manteau, noyau qui bouillonne
      const edge=c===PX||w===PY,arc=Math.abs(d-.72)<.035||Math.abs(d-.38)<.04;
      pg.pen=edge||arc?1:d<.38?2:0;
      pg.put(c,w,c===PX?'|':w===PY?'_':arc?'.':d>.72?'#':d>.38?(Math.sin(c*.9+w*2.3)>.55?'+':' '):(Math.sin(t*6+c*.8+w*1.7)>-.2?'@':'%'));pg.pen=0}
    if(opened)RELICS.forEach(([d,a,s])=>{pg.pen=1;pg.text(PX+d*PRAD*Math.cos(a)-s.length/2,PY+d*PRAD*Math.sin(a)/2,s);pg.pen=0});
    if(!opened){// la part soulevée par le drapeau
      const sub=new Grid(PC,PRw);AK.sphere(sub,{x:PX,y:PY,r:PRAD,spin,relief:'planet',skip:(x,y)=>!wedge(x,y)});
      for(let w=0;w<PRw;w++)for(let c=0;c<PC;c++){const ch=sub.get(c,w);if(ch!==' ')pg.put(c,w-lift,ch)}}
  }
  planet.innerHTML=pg.html()}
AK.scene(planet,drawPlanet);

// habitants : sprites ASCII, les « o » sont des yeux qui suivent le pointeur
const SPR=[[' .---. ','( o o )',' \\_v_/ '],['  \\ /  ',' [o o] ',' d   b '],['  ___  ',' ( o ) ',' /|||\\ '],[' /\\_/\\ ','( o.o )','  " "  ']];
const START=[-40,-72,128,200];
const M=SPR.map((s,i)=>{const el=document.createElement('pre');el.className='mon'+(i%2?' b':'');
  el.innerHTML=s.join('\n').replace(/o/g,'<span class="e">o</span>');stage.appendChild(el);
  return{el,mode:'ground',th:(START[i]-90)*Math.PI/180,w:(i%2?1:-1)*(.08+.05*i),hop:0,hv:0,x:0,y:0,vx:0,vy:0,phi:0,eyes:$$('.e',el),w0:0,h0:0}});
let C={x:0,y:0},RAD=1,cw=1;
function measure(){const W=planet.clientWidth;cw=W/PC;C={x:(PX)*cw,y:PY*cw*2};RAD=PRAD*cw;
  stage.style.setProperty('--mf',Math.max(11,cw*2.6)+'px');M.forEach(m=>{m.w0=m.el.offsetWidth;m.h0=m.el.offsetHeight});
  // drapeau planté en haut à droite
  flag.style.left=(C.x+RAD*Math.cos(-1.05))+'px';flag.style.top=(C.y+RAD*Math.sin(-1.05)-flag.offsetHeight)+'px';
  $$('.layers').forEach(el=>{const l=+el.dataset.l,d=[.86,.55,.2][l];el.style.left=(C.x+RAD*1.08)+'px';el.style.top=(C.y-d*RAD*.9-8)+'px'})}
flag.textContent=' ______\n|  MJ  \\\n|______/\n|\n|\n|';
measure();addEventListener('resize',()=>setTimeout(measure,120));document.fonts&&document.fonts.ready.then(measure);
let ptr={x:-1e4,y:-1e4},held=null,off={x:0,y:0},hist=[];
addEventListener('pointermove',e=>{ptr={x:e.clientX,y:e.clientY};if(held){const r=stage.getBoundingClientRect();held.x=e.clientX-r.left+off.x;held.y=e.clientY-r.top+off.y;hist.push([performance.now(),held.x,held.y]);if(hist.length>6)hist.shift()}},{passive:true});
M.forEach(m=>{
  m.el.addEventListener('pointerdown',e=>{e.preventDefault();m.el.setPointerCapture(e.pointerId);const r=stage.getBoundingClientRect();
    if(m.mode==='ground'){m.x=C.x+Math.cos(m.th)*(RAD+m.hop);m.y=C.y+Math.sin(m.th)*(RAD+m.hop)}
    off={x:m.x-(e.clientX-r.left),y:m.y-(e.clientY-r.top)};held=m;m.mode='held';m.el.classList.add('held');hist=[[performance.now(),m.x,m.y]]});
  const drop=()=>{if(held!==m)return;held=null;m.el.classList.remove('held');m.mode='air';
    const a=hist[0],z=hist[hist.length-1],dt=Math.max(16,z[0]-a[0])/1000,V=RAD*7;m.vx=Math.max(-V,Math.min(V,(z[1]-a[1])/dt));m.vy=Math.max(-V,Math.min(V,(z[2]-a[2])/dt))};
  m.el.addEventListener('pointerup',drop);m.el.addEventListener('pointercancel',drop);
});
const cheer=()=>M.forEach((m,i)=>{if(m.mode==='ground')setTimeout(()=>{m.hv=RAD*1.6},i*120)});
let last=performance.now();
function step(t){const dt=Math.min(.033,(t-last)/1000);last=t;
  for(const m of M){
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
let y0=null;const closeB=$('#closeLid');
const setPull=v=>{pull=v;flag.style.transform=`translateY(${-v*cw*2/2}px)`;if(R)drawPlanet(0)};
const open=()=>{opened=true;pull=0;flag.style.transform='';stage.classList.add('opened');closeB.hidden=false;if(R)drawPlanet(0)};
flag.addEventListener('pointerdown',e=>{if(opened)return;y0=e.clientY;flag.setPointerCapture(e.pointerId)});
flag.addEventListener('pointermove',e=>{if(y0===null)return;setPull(Math.min(16,Math.max(0,(y0-e.clientY)/(cw*2))*1.2))});
const rel=()=>{if(y0===null)return;y0=null;if(pull>7)open();else if(pull===0){flag.animate([{transform:'rotate(0)'},{transform:'rotate(-8deg)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}],{duration:500})}else setPull(0)};
flag.addEventListener('pointerup',rel);flag.addEventListener('pointercancel',rel);
flag.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
closeB.addEventListener('click',()=>{opened=false;stage.classList.remove('opened');setPull(0);closeB.hidden=true});

// ---------- la fusée : elle descend dans la voie de gauche puis se pose sur la planète ----------
(()=>{const rk=$('#rocket'),tr=$('#trail'),main=$('main');
  const BODY=['    /\\    ','   /  \\   ','  | () |  ','  | MJ |  ','  |    |  ',' /|    |\\ ','/_|____|_\\','   /__\\   '];
  const F='%#*+:.';let vel=0,lastY=scrollY,landed=false;
  function frame(){const sy=scrollY;vel+=((sy-lastY)-vel)*.2;lastY=sy;
    const mr=main.getBoundingClientRect(),gut=parseFloat(getComputedStyle(main).paddingRight);
    const W=rk.offsetWidth,H=13*BODY.length;
    const laneX=mr.left+gut+10,baseY=110+Math.min(1,sy/500)*(innerHeight*.42-110);
    const pr=planet.getBoundingClientRect(),cx=pr.left+C.x,top=pr.top+C.y-RAD-H+4;
    let x=laneX,y=baseY;const dist=top-baseY;
    if(dist<320){const k=Math.max(0,Math.min(1,1-dist/320));x=laneX+(cx-W/2-laneX)*k*k*(3-2*k)}
    if(dist<=0)y=top;
    const now=dist<=0;if(now!==landed){landed=now;if(now)cheer()}
    rk.style.transform=`translate(${x}px,${y}px)`;
    const thrust=landed?0:Math.min(5,1+Math.floor(Math.abs(vel)/8));
    const fl=[];for(let i=0;i<thrust;i++){const w=Math.max(1,4-i);fl.push(' '.repeat(5-Math.ceil(w/2))+Array.from({length:w},()=>F[Math.min(5,i+Math.floor(Math.random()*2))]).join(''))}
    rk.innerHTML=BODY.join('\n')+(fl.length?'\n<span class="fl">'+fl.join('\n')+'</span>':'');
    // traînée au-dessus quand la fusée descend vite
    const n=landed?0:Math.min(14,Math.floor(Math.abs(vel)/4));
    tr.textContent=Array.from({length:n},(_,i)=>i%2?'    :':'    .').join('\n');tr.style.transform=`translate(${x}px,${y-n*13}px)`;
  }
  frame();addEventListener('scroll',frame,{passive:true});addEventListener('resize',frame);
  if(!R)setInterval(frame,90);
})();
})();
