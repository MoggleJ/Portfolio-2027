// Boîte à outils ASCII de la maquette : grilles de caractères, planètes, anneaux,
// grandes lettres pour les titres, conversion d'image en ASCII et horloge d'animation.
// Une case fait 1 de large pour 2 de haut : les distances verticales sont doublées.
(function(){
const AK={};
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
AK.reduced=reduced;

// ---------- grille ----------
class Grid{
  constructor(c,r){this.c=c;this.r=r;this.ch=new Array(c*r).fill(' ');this.hi=new Uint8Array(c*r);this.pen=0}
  clear(){this.ch.fill(' ');this.hi.fill(0);this.pen=0}
  put(x,y,s){x=Math.floor(x);y=Math.floor(y);if(x>=0&&x<this.c&&y>=0&&y<this.r){const i=y*this.c+x;this.ch[i]=s;this.hi[i]=this.pen}}
  get(x,y){return this.ch[y*this.c+x]}
  text(x,y,str){for(let i=0;i<str.length;i++)if(str[i]!==' ')this.put(x+i,y,str[i])}
  // pen 1 : clair, pen 2 : accent
  html(){let out='';const esc={'<':'&lt;','>':'&gt;','&':'&amp;'};
    for(let r=0;r<this.r;r++){let line='',cur=0;
      for(let c=0;c<this.c;c++){const i=r*this.c+c,ch=this.ch[i],h=ch===' '?cur:this.hi[i];
        if(h!==cur){if(cur)line+='</b>';if(h)line+=`<b class="p${h}">`;cur=h}
        line+=esc[ch]||ch}
      if(cur)line+='</b>';out+=line.replace(/\s+$/,'')+'\n'}
    return out}
}
AK.Grid=Grid;

// ---------- sphères ----------
const RAMP=' .,:;+*#%@';
AK.shade=(v,ramp=RAMP)=>ramp[Math.max(1,Math.min(ramp.length-1,Math.round(v*(ramp.length-1))))];
const norm=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};
const LIGHT=norm([-.62,-.3,.72]);
let seed=1;AK.grain=()=>((seed=(seed*16807)%2147483647)/2147483647-.5)*.09;
const RELIEF={
  planet:(x,y,z)=>.2*Math.sin(3.1*x+1.3*y)*Math.sin(2.7*z+2.1*y)+.12*Math.sin(5.3*x-4.1*z+3*y)+.14*Math.sin(y*8+Math.sin(x*2.5)),
  bands:(x,y,z)=>.18*Math.sin(y*11+Math.sin(x*2+z)*1.2)+.06*Math.sin(x*6-z*5),
  moon:(x,y,z)=>-.22*Math.max(0,Math.sin(6*x+2*y)*Math.sin(5*z-3*y)-.4)*3-.1*Math.max(0,Math.sin(9*x-7*y+4*z)-.6)*3,
  none:()=>0,
};
// o : {x,y (cases), r (colonnes), spin, relief, dim, pen, ramp, skip(x,y)->bool, ghost}
AK.sphere=(g,o)=>{
  const R=o.r,cs=Math.cos(o.spin||0),sn=Math.sin(o.spin||0),rel=RELIEF[o.relief||'none'],dim=o.dim??1;
  g.pen=o.pen||0;
  for(let r=Math.floor(o.y-R/2)-1;r<=o.y+R/2+1;r++)for(let c=Math.floor(o.x-R)-1;c<=o.x+R+1;c++){
    const x=(c+.5-o.x)/R,y=(r+.5-o.y)*2/R,d2=x*x+y*y;
    if(d2>1)continue;
    if(o.skip&&o.skip(x,y))continue;
    if(o.ghost){if(d2>.86){const a=Math.atan2(y,x)+(o.spin||0);g.put(c,r,Math.sin(a*14)>0?'.':' ')}continue}
    const z=Math.sqrt(1-d2),lit=Math.max(0,x*LIGHT[0]+y*LIGHT[1]+z*LIGHT[2]);
    const xr=x*cs+z*sn,zr=-x*sn+z*cs;
    g.put(c,r,AK.shade((.12+lit*(.86+rel(xr,y,zr))+AK.grain())*dim,o.ramp));
  }
  g.pen=0;
};
// anneau autour d'une sphère ; o : {x,y,r,a,b (rayons en colonnes),tilt,front,t}
AK.ring=(g,o)=>{
  const cs=Math.cos(o.tilt),sn=Math.sin(o.tilt);g.pen=o.pen??1;
  for(let r=Math.floor(o.y-o.a/2)-1;r<=o.y+o.a/2+1;r++)for(let c=Math.floor(o.x-o.a)-1;c<=o.x+o.a+1;c++){
    const dx=c+.5-o.x,dy=(r+.5-o.y)*2,u=dx*cs+dy*sn,v=-dx*sn+dy*cs,q=Math.hypot(u/o.a,v/o.b);
    if(q<.7||q>1||(v>0)!==o.front)continue;
    if(!o.front&&Math.hypot(dx,dy)<o.r)continue;
    if(q>.86&&q<.89)continue;
    const k=Math.sin(Math.atan2(v/o.b,u/o.a)*22-(o.t||0)*2.4+q*40)+Math.sin(q*70)*.4+AK.grain()*4;
    g.put(c,r,k>.9?'=':k>-.3?'-':k>-.9?':':'.')}
  g.pen=0;
};
AK.ringed=(g,o)=>{AK.ring(g,{...o,front:false});AK.sphere(g,o);AK.ring(g,{...o,front:true})};

// ---------- grandes lettres (titres) ----------
const F={
A:['.###.','#...#','#####','#...#','#...#'],B:['####.','#...#','####.','#...#','####.'],C:['.####','#....','#....','#....','.####'],
D:['####.','#...#','#...#','#...#','####.'],E:['#####','#....','####.','#....','#####'],F:['#####','#....','####.','#....','#....'],
G:['.####','#....','#..##','#...#','.####'],H:['#...#','#...#','#####','#...#','#...#'],I:['###','.#.','.#.','.#.','###'],
J:['..###','...#.','...#.','#..#.','.##..'],K:['#...#','#..#.','###..','#..#.','#...#'],L:['#....','#....','#....','#....','#####'],
M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#...#','##..#','#.#.#','#..##','#...#'],O:['.###.','#...#','#...#','#...#','.###.'],
P:['####.','#...#','####.','#....','#....'],Q:['.###.','#...#','#.#.#','#..#.','.##.#'],R:['####.','#...#','####.','#..#.','#...#'],
S:['.####','#....','.###.','....#','####.'],T:['#####','..#..','..#..','..#..','..#..'],U:['#...#','#...#','#...#','#...#','.###.'],
V:['#...#','#...#','#...#','.#.#.','..#..'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#...#','.#.#.','..#..','.#.#.','#...#'],
Y:['#...#','.#.#.','..#..','..#..','..#..'],Z:['#####','...#.','..#..','.#...','#####'],' ':['..','..','..','..','..'],
'0':['.###.','#..##','#.#.#','##..#','.###.'],'1':['.#.','##.','.#.','.#.','###'],'2':['####.','....#','.###.','#....','#####'],
'3':['####.','....#','.###.','....#','####.'],'4':['#..#.','#..#.','#####','...#.','...#.'],'5':['#####','#....','####.','....#','####.'],
'7':['#####','...#.','..#..','.#...','.#...']
};
const ACC={'É':'E','È':'E','Ê':'E','À':'A','Ç':'C','Ô':'O'};
// renvoie les lignes d'un titre : pixels en '█', ombre portée en '░', accents au-dessus
AK.banner=(text)=>{
  text=text.toUpperCase();const glyphs=[...text].map(ch=>({g:F[ACC[ch]||ch]||F[' '],acc:!!ACC[ch]}));
  const W=glyphs.reduce((s,o)=>s+o.g[0].length*2+2,0)+1,H=7;
  const px=Array.from({length:H},()=>new Array(W).fill(' '));let x=0;
  for(const o of glyphs){const w=o.g[0].length;
    if(o.acc){const m=x+Math.floor(w/2)*2;px[0][m+1]='█';px[0][m+2]='█'}
    o.g.forEach((row,j)=>[...row].forEach((p,i)=>{if(p==='#'){px[j+1][x+i*2]='█';px[j+1][x+i*2+1]='█'}}));
    x+=w*2+2}
  const out=px.map(r=>r.slice());
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(px[j][i]==='█'){if(j+1<H&&i+1<W&&px[j+1][i+1]!=='█'&&out[j+1][i+1]===' ')out[j+1][i+1]='░'}
  return out.map(r=>r.join('').replace(/\s+$/,''));
};
// remplit un élément avec un titre ASCII qui se « décode » à son apparition
AK.title=(el,text)=>{
  const lines=AK.banner(text),cols=Math.max(...lines.map(l=>l.length));
  el.style.setProperty('--cols',cols);el.setAttribute('aria-hidden','true');
  const final=lines.join('\n');el.textContent=final;
  if(reduced)return;
  const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();
    const t0=performance.now(),N='#%&@*+=$/\\<>';
    (function f(t){const k=(t-t0)/900;
      el.textContent=lines.map(l=>[...l].map((ch,i)=>ch===' '?' ':i/cols<k*1.4-.3?ch:N[Math.floor(Math.random()*N.length)]).join('')).join('\n');
      if(k<1.2)requestAnimationFrame(f);else el.textContent=final})(t0)});
  io.observe(el);
};

// ---------- image en ASCII ----------
// renvoie null si l'image n'est pas lisible (page ouverte en file://, image d'un autre site)
AK.image=(img,cols,rows,ramp=' .:-=+*#%@')=>{
  try{const cv=document.createElement('canvas');cv.width=cols;cv.height=rows;const x=cv.getContext('2d',{willReadFrequently:true});
    const s=Math.min(img.naturalWidth/cols,img.naturalHeight/(rows*2)),sw=cols*s,sh=rows*2*s;
    x.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,cols,rows);
    const d=x.getImageData(0,0,cols,rows).data;let out='';
    for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const i=(r*cols+c)*4,l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;out+=ramp[Math.min(ramp.length-1,Math.floor(Math.pow(l,.9)*ramp.length))]}out+='\n'}
    return out}catch(e){return null}
};

// ---------- taille du texte : une grille de c colonnes remplit la largeur de l'élément ----------
let ADV=.6;
function measure(){const p=document.createElement('span');p.textContent='0'.repeat(50);
  p.style.cssText='position:absolute;visibility:hidden;font:100px/1 "IBM Plex Mono",monospace;white-space:pre';
  document.body.appendChild(p);ADV=p.getBoundingClientRect().width/5000;p.remove()}
const fits=new Set();
// Les téléphones arrondissent ou agrandissent les très petits caractères, ce qui déforme les dessins.
// En dessous de MIN px, la grille est dessinée à MIN px puis réduite par une transformation.
const MIN=10;
AK.fit=(el,cols,rows)=>{const f=()=>{const st=el.style;st.width=st.height=st.transform=st.marginRight=st.marginBottom=st.maxWidth='';el._k=0;
    const w=el.clientWidth;if(!w)return;const h0=el.clientHeight,fs=w/(cols*ADV);
    if(fs>=MIN){st.fontSize=fs+'px';st.lineHeight=(fs*ADV*2)+'px';if(rows)st.height=(rows*fs*ADV*2)+'px';return}
    const k=fs/MIN,abs=getComputedStyle(el).position==='absolute';
    st.fontSize=MIN+'px';st.lineHeight=(MIN*ADV*2)+'px';st.width=(w/k)+'px';st.maxWidth='none';st.transformOrigin='0 0';st.transform=`scale(${k})`;
    if(rows)st.height=(rows*MIN*ADV*2)+'px';else if(abs)st.height=(h0/k)+'px';
    if(!abs){st.marginRight=(w-w/k)+'px';el._k=k;mb(el)}};
  fits.add(f);f();ro&&ro.observe(el);return f};
// la hauteur réelle d'une grille réduite dépend de son contenu : on recale la marge quand il change
const mb=el=>{if(el._k&&el._k<1)el.style.marginBottom=(el.offsetHeight*(el._k-1))+'px'};
const ro=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>mb(e.target))):null;
const refit=()=>{measure();fits.forEach(f=>f())};
measure();document.fonts&&document.fonts.ready.then(refit);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(refit,80)});

// ---------- horloge : 30 images/s, seulement pour ce qui est à l'écran ----------
const scenes=[];
AK.scene=(el,draw)=>{const s={el,draw,on:false};scenes.push(s);draw(0);
  if(!reduced)new IntersectionObserver(([e])=>{s.on=e.isIntersecting}).observe(el);return s};
let last=0;
function tick(ts){if(ts-last>32){last=ts;const t=ts/1000;for(const s of scenes)if(s.on)s.draw(t)}requestAnimationFrame(tick)}
if(!reduced)requestAnimationFrame(tick);

window.AK=AK;
})();
