const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],pick=a=>a[Math.random()*a.length|0],RM=matchMedia('(prefers-reduced-motion: reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a);
const other=(a,x)=>pick(a.filter(y=>y!==x));
function fit(cv){const r=cv.getBoundingClientRect();if(r.bottom<-60||r.top>innerHeight+60)return;const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';return{c,W,H,d}}
const loop=f=>{const g=n=>{requestAnimationFrame(g);f(n)};requestAnimationFrame(g)};
const at=(e,el)=>{const r=(el||e.currentTarget).getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const MAIL='mailto:simpsbooking@gmail.com?subject=Hiring%20the%20Stanford%20Improvisors',LIST='https://linktr.ee/stanfordimprov';
$$('[data-to]').forEach(a=>a.href=a.dataset.to==='mail'?MAIL:LIST);
if($('footer:empty'))$('footer').innerHTML='<a href="../">All the designs</a><a href="/alumni.html">Everyone since 1991</a><a href="https://www.instagram.com/stanfordimprov">@stanfordimprov</a><a href="mailto:simpsbooking@gmail.com">simpsbooking@gmail.com</a>';
