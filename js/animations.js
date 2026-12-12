const accs=[...document.querySelectorAll('.acc')],hps=[...document.querySelectorAll('.hp')];let cur=-1,zc=1,hov;
hps.forEach(p=>{const i=new Image();i.src=p.style.backgroundImage.slice(5,-2)});
function show(n){if(n===cur)return;hps.forEach(p=>p.classList.remove('on'));const nx=hps[n];nx.style.zIndex=++zc;nx.classList.add('on');cur=n}
function openAcc(i){accs.forEach((x,k)=>x.classList.toggle('open',k===i));show(i+1)}
accs.forEach((a,i)=>{a.addEventListener('mouseenter',()=>{clearTimeout(hov);hov=setTimeout(()=>openAcc(i),80)});a.addEventListener('mouseleave',()=>clearTimeout(hov));a.addEventListener('click',()=>{clearTimeout(hov);openAcc(i)});a.addEventListener('animationend',()=>a.classList.add('in'))});
const qs=[...document.querySelectorAll('.q')];qs.forEach(q=>q.addEventListener('click',()=>{const o=!q.classList.contains('open');qs.forEach(x=>x.classList.remove('open'));if(o)q.classList.add('open')}));
const st=document.querySelector('.statement');
st.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){const f=document.createElement('span');f.innerHTML=n.textContent.replace(/(\S+)/g,'<span class="w">$1</span>');n.replaceWith(f)}});
st.querySelectorAll('em').forEach(e=>e.innerHTML=e.textContent.replace(/(\S+)/g,'<span class="w">$1</span>'));
const words=[...st.querySelectorAll('.w')];
const rv='.row,.svc,.panel,.stat,.head2,.plan,.mem,.faq>div:first-child,.q,footer .braces,footer .bot,.label';
document.querySelectorAll(rv).forEach((el,i)=>{el.classList.add('rv');const sib=[...el.parentNode.children].filter(c=>c.matches(rv));el.style.transitionDelay=(sib.indexOf(el)%4)*0.1+'s'});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.classList.contains('stat'))count(e.target.querySelector('.n'))}}),{threshold:.15});
document.querySelectorAll('.rv,.log').forEach(el=>io.observe(el));
function count(n){const t=parseFloat(n.textContent),dec=(n.textContent.split('.')[1]||'').length,t0=performance.now();(function f(now){const k=Math.min((now-t0)/1400,1),e=1-Math.pow(1-k,3);n.textContent=(t*e).toFixed(dec);if(k<1)requestAnimationFrame(f);else if(n.id==='kwhStat')n.dataset.live=1})(t0)}
const hero=document.querySelector('.hero'),shade=hero.querySelector('.shade'),par=document.querySelector('.par'),flines=[...document.querySelectorAll('footer .ln')];
const turn=document.getElementById('turn'),tc=turn.querySelector('.card'),ti=turn.querySelector('.img'),tcap=turn.querySelector('.cap'),l1=turn.querySelector('.l1'),l2=turn.querySelector('.l2');
const arts=[...document.querySelectorAll('.art')],agrid=document.querySelector('.agrid');
const cl=(v,a=0,b=1)=>Math.min(Math.max(v,a),b),ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
const L={};
function layout(){const y=scrollY,top=el=>el.getBoundingClientRect().top+y;
 L.vh=innerHeight;L.vw=innerWidth;L.st=[top(st),st.offsetHeight];L.fl=flines.map(l=>top(l));
 L.turn=[top(turn),turn.offsetHeight];L.ag=[top(agrid),agrid.offsetHeight];
 L.tW=tc.offsetWidth;L.tH=tc.offsetHeight;L.tLH=l1.offsetHeight;frame()}
let lastK=-1,lastN=-1,ticking=false;
function frame(){ticking=false;const y=scrollY,vh=L.vh;
 const k=Math.min(y/vh,1);
 if(k!==lastK){lastK=k;hero.style.visibility=k>=1?'hidden':'';if(k<1){shade.style.opacity=k*.55;hero.style.transform=`scale(${1-k*.06})`;par.style.transform=`translate3d(0,${k*90}px,0)`}}
 const p=cl((vh*.85-(L.st[0]-y))/(L.st[1]+vh*.35)),n=Math.round(p*words.length);
 if(n!==lastN){lastN=n;words.forEach((w,i)=>w.classList.toggle('on',i<n))}
 flines.forEach((l,i)=>{const t=L.fl[i]-y;if(t>-vh&&t<vh*2)l.style.transform=`translate3d(${(i?-1:1)*(t-vh/2)/vh*120}px,0,0)`});
 const at=L.ag[0]-y;if(L.vw>=900&&at<vh*1.5&&at+L.ag[1]>-vh*.5){const d=at+L.ag[1]/2-vh/2;arts.forEach(a=>a.style.transform=`translate3d(0,${(d*a.dataset.speed).toFixed(1)}px,0)`)}
 const tt=L.turn[0]-y;if(tt<vh*1.2&&tt+L.turn[1]>-vh*.2)startTurn()}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
let cur2=null,raf2=0;
function target(){const tt=L.turn[0]-scrollY,vh=L.vh;return [cl((vh-tt)/vh),cl(-tt/(L.turn[1]-vh))]}
function draw(E,P){const e=ez(E),s0=ez(cl(P/.06)),q=ez(cl((P-.06)/.74)),W=L.tW,H=L.tH;
 const w=q>0?lerp(170,W,q):170*s0,h=q>0?lerp(100,H,q):100*s0;
 tc.style.clipPath=`inset(${((H-h)/2).toFixed(1)}px ${((W-w)/2).toFixed(1)}px round ${lerp(12,24,q).toFixed(1)}px)`;
 ti.style.transform=`scale(${(1.3-.3*q).toFixed(4)})`;
 const x=(1-e)*L.vw*.16,g=Math.max(h/2+22,8);
 l1.style.transform=`translate3d(${-x}px,${-L.tLH-g}px,0)`;l2.style.transform=`translate3d(${x}px,${g}px,0)`;
 l1.style.opacity=l2.style.opacity=1-cl((q-.5)/.3);
 const c=cl((q-.68)/.25);tcap.style.opacity=c;tcap.style.transform=`translate3d(0,${(1-c)*30}px,0)`}
function tick(){const [E,P]=target();if(!cur2)cur2=[E,P];cur2[0]+=(E-cur2[0])*.22;cur2[1]+=(P-cur2[1])*.22;draw(cur2[0],cur2[1]);
 raf2=(Math.abs(E-cur2[0])+Math.abs(P-cur2[1])>.0005)?requestAnimationFrame(tick):0}
function startTurn(){if(!raf2)raf2=requestAnimationFrame(tick)}
const aio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('in');aio.unobserve(t);setTimeout(()=>t.classList.add('done'),2000)}}),{threshold:.2});arts.forEach(a=>aio.observe(a));
let rl=0;new ResizeObserver(()=>{cancelAnimationFrame(rl);rl=requestAnimationFrame(layout)}).observe(document.body);
addEventListener('resize',layout);layout();
const first=new Image();first.src=hps[0].style.backgroundImage.slice(5,-2);
Promise.race([Promise.all([document.fonts.ready,first.decode().catch(()=>{})]),new Promise(r=>setTimeout(r,3000))]).then(()=>requestAnimationFrame(()=>{document.documentElement.classList.add('ready');show(0);layout();
 setTimeout(()=>['rooms-house-dusk','card-devices','card-movie-night','card-motion-sensor','article-speaker','article-homepod','article-thermostat'].forEach(n=>{const i=new Image();i.src=`assets/img/${n}.jpg`;i.decode&&i.decode().catch(()=>{})}),1200)}));

// Pause the glow button's spinning light while it is off screen
document.querySelectorAll('.glow-btn').forEach(b=>new IntersectionObserver(([e])=>b.classList.toggle('off',!e.isIntersecting)).observe(b));
