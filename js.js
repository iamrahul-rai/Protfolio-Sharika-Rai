const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('.top nav a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu')));

/* Old court map interactivity (replaced by "NCR COURT PINS + POP-UP" below):
const pins=document.querySelectorAll('.cpin'),lis=document.querySelectorAll('.court-list li');
function act(i){pins.forEach(p=>p.classList.toggle('act',p.dataset.i==i));lis.forEach(l=>l.classList.toggle('act',l.dataset.i==i))}
pins.forEach(p=>{p.addEventListener('mouseenter',()=>act(p.dataset.i));p.addEventListener('focus',()=>act(p.dataset.i))});
lis.forEach(l=>l.addEventListener('mouseenter',()=>act(l.dataset.i)));
*/

/* =====================================================================
   SHARED: place a pop-up above (or below, near the top) an SVG point
   ===================================================================== */
function placePop(pop,wrap,el){
  const w=wrap.getBoundingClientRect(),r=el.getBoundingClientRect();
  const x=r.left+r.width/2-w.left,y=r.top+r.height/2-w.top;
  const half=125,cx=Math.min(Math.max(x,half),w.width-half); // keep inside the box
  pop.style.left=cx+'px';pop.style.top=y+'px';
  pop.classList.toggle('below',y<190);                        // flip if too close to the top
  pop.style.setProperty('--ax',(x-cx)+'px');
}

/* =====================================================================
   HERO MAP POP-UP (Delhi NCR pin on the India map)
   ===================================================================== */
(function(){
  const wrap=document.getElementById('heroMap'),pin=document.getElementById('heroPin'),pop=document.getElementById('heroPop');
  if(!wrap||!pin||!pop)return;
  let pinned=false,t;
  const show=()=>{clearTimeout(t);placePop(pop,wrap,pin.querySelector('.pin-core'));pop.classList.add('show');pin.classList.add('open')};
  const hide=()=>{if(pinned)return;t=setTimeout(()=>{pop.classList.remove('show');pin.classList.remove('open')},250)};
  pin.addEventListener('mouseenter',show);pin.addEventListener('mouseleave',hide);
  pop.addEventListener('mouseenter',()=>clearTimeout(t));pop.addEventListener('mouseleave',hide);
  pin.addEventListener('click',()=>{pinned=!pinned;pinned?show():(pop.classList.remove('show'),pin.classList.remove('open'))});
  pin.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin.click()}});
  pop.querySelector('.pop-x').addEventListener('click',()=>{pinned=false;pop.classList.remove('show');pin.classList.remove('open')});
  pop.querySelector('.pop-link').addEventListener('click',()=>{pinned=false;pop.classList.remove('show')});
  window.addEventListener('resize',()=>{if(pop.classList.contains('show'))placePop(pop,wrap,pin.querySelector('.pin-core'))});
})();

/* =====================================================================
   NCR COURT PINS + POP-UP (pins on map <-> list items, same data-i)
   ===================================================================== */
(function(){
  const wrap=document.getElementById('ncrWrap'),pop=document.getElementById('courtPop');
  if(!wrap||!pop)return;
  const pins=document.querySelectorAll('.cpin'),lis=document.querySelectorAll('.court-list li');
  let cur=null;
  function act(i){
    cur=i;
    pins.forEach(p=>p.classList.toggle('act',p.dataset.i==i));
    lis.forEach(l=>l.classList.toggle('act',l.dataset.i==i));
    const li=document.querySelector('.court-list li[data-i="'+i+'"]'),pin=document.querySelector('.cpin[data-i="'+i+'"]');
    if(!li||!pin)return;
    pop.querySelector('.pop-k').textContent='Court '+i;
    pop.querySelector('h4').textContent=li.dataset.name||li.lastChild.textContent; // data-name is used on working-area.html
    pop.querySelector('.pop-a').textContent=li.dataset.addr;
    pop.querySelector('.pop-link').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(li.dataset.q);
    placePop(pop,wrap,pin.querySelector('.cpin-badge'));
    pop.classList.add('show');
  }
  function close(){cur=null;pop.classList.remove('show');pins.forEach(p=>p.classList.remove('act'));lis.forEach(l=>l.classList.remove('act'))}
  pins.forEach(p=>{
    p.addEventListener('mouseenter',()=>act(p.dataset.i));
    p.addEventListener('focus',()=>act(p.dataset.i));
    p.addEventListener('click',()=>act(p.dataset.i));
  });
  lis.forEach(l=>{
    l.addEventListener('mouseenter',()=>act(l.dataset.i));
    l.addEventListener('focus',()=>act(l.dataset.i));
    l.addEventListener('click',()=>act(l.dataset.i));
  });
  pop.querySelector('.pop-x').addEventListener('click',close);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  window.addEventListener('resize',()=>{if(cur)act(cur)});
})();

// counters
document.querySelectorAll('[data-count]').forEach(el=>{const t=+el.dataset.count;let n=0;const s=()=>{n+=Math.max(1,t/40);if(n>=t){el.textContent=t+(el.dataset.suf||'');return}el.textContent=Math.floor(n)+(el.dataset.suf||'');requestAnimationFrame(s)};io.observe;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){s();o.disconnect()}}).observe(el)});
