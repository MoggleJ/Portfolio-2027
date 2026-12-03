// Bouton clair / sombre : le clair est le thème par défaut, le choix est retenu dans le navigateur.
(function(){
const b=document.getElementById('thm');if(!b)return;
const root=document.documentElement;
function show(){const d=root.dataset.theme==='dark';b.textContent=d?'Clair':'Sombre';b.setAttribute('aria-label',d?'Passer en thème clair':'Passer en thème sombre')}
b.addEventListener('click',()=>{const d=root.dataset.theme!=='dark';if(d)root.dataset.theme='dark';else delete root.dataset.theme;
  try{localStorage.setItem('mj-theme',d?'dark':'light')}catch(e){}show();document.dispatchEvent(new Event('mj-theme'))});
show();
})();
