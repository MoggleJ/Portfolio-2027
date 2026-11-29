// Décor ASCII derrière la photo de profil, animé comme une vidéo ASCII (30 images/s) :
// une planète à anneau qui tourne avec ses continents, un anneau dont les particules défilent,
// deux lunes cratérisées en orbite autour de la photo, des étoiles qui scintillent
// et une étoile filante de temps en temps. Tout est calculé en caractères dans un <pre>.
(function(){
  const pre=document.querySelector('.me .ascii');
  if(!pre)return;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // la grille couvre x ∈ [-2, 2] et y ∈ [-1.75, 1.75], en rayons de photo
  const COLS=150,ROWS=66,XS=2,YS=1.75;
  const cw=2*XS/COLS,ch=2*YS/ROWS;
  // pas de - ni de = dans la rampe : ils sont réservés à l'anneau
  const RAMP=' .,:;+*#%';
  const shade=v=>RAMP[Math.max(1,Math.min(RAMP.length-1,Math.round(v*(RAMP.length-1))))];
  const L=(()=>{const v=[-.62,-.3,.72],n=Math.hypot(...v);return v.map(x=>x/n)})();

  // planète à anneau, en haut à droite de la photo
  const P={x:.94,y:-1.1,r:.46,tilt:-.34,a:.9,b:.24};
  // lunes autour de la photo, sur une orbite inclinée
  const ORB={a:1.55,b:.4,tilt:-.2};
  const MOONS=[{r:.2,speed:.32,phase:2.2,spin:.9},{r:.12,speed:.5,phase:4.4,spin:1.4}];

  // étoiles fixes, hors de la photo et de la planète
  const stars=[];
  {let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    while(stars.length<90){const c=Math.floor(rnd()*COLS),r=Math.floor(rnd()*ROWS);
      const x=-XS+(c+.5)*cw,y=-YS+(r+.5)*ch;
      if(Math.hypot(x,y)<1.08||Math.hypot(x-P.x,y-P.y)<P.r+.1||x<-1.85||Math.abs(y)>1.6)continue;
      stars.push({c,r,p:rnd()*6.28,s:.6+rnd()*1.4})}}

  // hi : cases écrites en clair (anneau, lunes au premier plan)
  const grid=new Array(COLS*ROWS),hi=new Uint8Array(COLS*ROWS);
  let pen=0;
  const put=(c,r,chr)=>{if(c>=0&&c<COLS&&r>=0&&r<ROWS){grid[r*COLS+c]=chr;hi[r*COLS+c]=pen}};
  const cell=(x,y)=>[Math.floor((x+XS)/cw),Math.floor((y+YS)/ch)];

  // grain : un léger bruit qui change à chaque image, comme une vidéo convertie en ASCII
  let seed=1;const grain=()=>((seed=(seed*16807)%2147483647)/2147483647-.5)*.09;

  // relief qui tourne avec la sphère : continents (planète) ou cratères (lunes)
  const relief=(x,y,z,k)=>k?
    .2*Math.sin(3.1*x+1.3*y)*Math.sin(2.7*z+2.1*y)+.12*Math.sin(5.3*x-4.1*z+3*y)+.14*Math.sin(y*8+Math.sin(x*2.5)):
    -.22*Math.max(0,Math.sin(6*x+2*y)*Math.sin(5*z-3*y)-.4)*3-.1*Math.max(0,Math.sin(9*x-7*y+4*z)-.6)*3;

  function sphere(cx,cy,R,spin,dim,planet){
    const [c0,r0]=cell(cx-R,cy-R),[c1,r1]=cell(cx+R,cy+R),cs=Math.cos(spin),sn=Math.sin(spin);
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      const x=(-XS+(c+.5)*cw-cx)/R,y=(-YS+(r+.5)*ch-cy)/R,d2=x*x+y*y;
      if(d2>1)continue;
      const z=Math.sqrt(1-d2),lit=Math.max(0,x*L[0]+y*L[1]+z*L[2]);
      // rotation autour de l'axe vertical
      const xr=x*cs+z*sn,zr=-x*sn+z*cs;
      const v=.12+lit*(.86+relief(xr,y,zr,planet))+grain();
      put(c,r,shade(v*dim))}
  }

  function ring(front,t){
    const cs=Math.cos(P.tilt),sn=Math.sin(P.tilt);
    const [c0,r0]=cell(P.x-P.a,P.y-P.a),[c1,r1]=cell(P.x+P.a,P.y+P.a);
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      const dx=-XS+(c+.5)*cw-P.x,dy=-YS+(r+.5)*ch-P.y;
      const u=dx*cs+dy*sn,v=-dx*sn+dy*cs,q=Math.hypot(u/P.a,v/P.b);
      if(q<.7||q>1)continue;
      if((v>0)!==front)continue;
      if(!front&&Math.hypot(dx,dy)<P.r)continue;// la planète cache l'arrière de l'anneau
      if(q>.86&&q<.89)continue;// une division sombre dans l'anneau
      // les particules de l'anneau défilent autour de la planète
      const k=Math.sin(Math.atan2(v/P.b,u/P.a)*22-t*2.4+q*40)+Math.sin(q*70)*.4+grain()*4;
      put(c,r,k>.9?'=':k>-.3?'-':k>-.9?':':'.')}
  }

  function orbitPath(){
    const cs=Math.cos(ORB.tilt),sn=Math.sin(ORB.tilt);
    for(let i=0;i<220;i++){if(i%3)continue;const t=i/220*6.283;
      const u=ORB.a*Math.cos(t),v=ORB.b*Math.sin(t);
      const [c,r]=cell(u*cs-v*sn,u*sn+v*cs);put(c,r,'.')}
  }

  // étoile filante : une traînée qui traverse le haut à gauche toutes les 7 s environ
  function meteor(t){
    const T=7,k=(t%T)/1.1;if(k>1)return;
    const sx=-1.9+k*2.2,sy=-1.6+k*1.1,TAIL='*=--... ';
    pen=1;for(let i=0;i<TAIL.length;i++){const [c,r]=cell(sx-i*cw*2,sy-i*cw);put(c,r,TAIL[i])}pen=0;
  }

  function frame(t){
    grid.fill(' ');hi.fill(0);pen=0;
    for(const s of stars){const k=Math.sin(t*s.s*2.2+s.p);put(s.c,s.r,k>.85?'*':k>.3?'+':k>-.4?'.':' ')}
    meteor(t);
    orbitPath();
    pen=1;ring(false,t);pen=0;
    sphere(P.x,P.y,P.r,t*.5,1,true);
    pen=1;ring(true,t);pen=0;
    const cs=Math.cos(ORB.tilt),sn=Math.sin(ORB.tilt);
    for(const m of MOONS){const a=m.phase+t*m.speed,u=ORB.a*Math.cos(a),v=ORB.b*Math.sin(a);
      // une lune passe derrière la photo puis revient devant, plus claire
      pen=Math.sin(a)>0?1:0;sphere(u*cs-v*sn,u*sn+v*cs,m.r,t*m.spin,.75+.25*Math.sin(a),false);pen=0}
    // les caractères de la grille n'ont rien à échapper en HTML
    let out='';
    for(let r=0;r<ROWS;r++){let line='',on=0;
      for(let c=0;c<COLS;c++){const i=r*COLS+c,h=hi[i]&&grid[i]!==' ';
        if(h!==!!on){line+=h?'<b>':'</b>';on=h}line+=grid[i]}
      out+=(on?line+'</b>':line).replace(/\s+$/,'')+'\n'}
    pre.innerHTML=out;
  }

  // taille du texte : la grille remplit exactement le <pre>
  function fit(){
    const probe=document.createElement('span');probe.textContent='0'.repeat(50);
    probe.style.cssText='position:absolute;visibility:hidden;font:100px/1 "IBM Plex Mono",monospace;white-space:pre';
    document.body.appendChild(probe);const adv=probe.getBoundingClientRect().width/50/100;probe.remove();
    const fs=pre.clientWidth/(COLS*adv);
    pre.style.fontSize=fs+'px';pre.style.lineHeight=(pre.clientHeight/ROWS)+'px';
  }

  let on=true,last=0,raf=0;
  function loop(ts){raf=0;if(!on)return;if(ts-last>32){last=ts;frame(ts/1000)}raf=requestAnimationFrame(loop)}
  fit();frame(0);
  document.fonts&&document.fonts.ready.then(fit);
  addEventListener('resize',fit);
  if(reduced)return;
  new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)raf=requestAnimationFrame(loop)}).observe(pre);
})();
