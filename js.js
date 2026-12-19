
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('.top nav a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu')));
// court map interactivity
const pins=document.querySelectorAll('.cpin'),lis=document.querySelectorAll('.court-list li');
function act(i){pins.forEach(p=>p.classList.toggle('act',p.dataset.i==i));lis.forEach(l=>l.classList.toggle('act',l.dataset.i==i))}
pins.forEach(p=>{p.addEventListener('mouseenter',()=>act(p.dataset.i));p.addEventListener('focus',()=>act(p.dataset.i))});
lis.forEach(l=>l.addEventListener('mouseenter',()=>act(l.dataset.i)));
// counters
document.querySelectorAll('[data-count]').forEach(el=>{const t=+el.dataset.count;let n=0;const s=()=>{n+=Math.max(1,t/40);if(n>=t){el.textContent=t+(el.dataset.suf||'');return}el.textContent=Math.floor(n)+(el.dataset.suf||'');requestAnimationFrame(s)};io.observe;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){s();o.disconnect()}}).observe(el)});
