// Liquid glass for the three hero cards (based on the liquid glass button reference)
(function(){
const cards=[...document.querySelectorAll('.stack .acc')];if(!cards.length)return;
const NS='http://www.w3.org/2000/svg';
const svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:absolute;pointer-events:none';
const defs=document.createElementNS(NS,'defs');svg.appendChild(defs);document.body.appendChild(svg);
const K=1.5; // map resolution, same as the reference (366x108 map for a 244x72 button)

// Signed distance to a rounded rectangle, plus the outward normal
function sdf(x,y,w,h,r){const px=x-w/2,py=y-h/2,qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r);
 const ox=Math.max(qx,0),oy=Math.max(qy,0),o=Math.hypot(ox,oy),d=o+Math.min(Math.max(qx,qy),0)-r;let nx,ny;
 if(qx>0&&qy>0){nx=Math.sign(px)*qx/o;ny=Math.sign(py)*qy/o}else if(qx>qy){nx=Math.sign(px);ny=0}else{nx=0;ny=Math.sign(py)}
 return [-d,nx,ny]}

function maps(w,h,r){const W=Math.max(2,Math.round(w*K)),H=Math.max(2,Math.round(h*K));
 const c1=document.createElement('canvas'),c2=document.createElement('canvas');c1.width=c2.width=W;c1.height=c2.height=H;
 const a=c1.getContext('2d'),b=c2.getContext('2d'),A=a.createImageData(W,H),B=b.createImageData(W,H);
 const LX=-.45,LY=-.89;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const [d,nx,ny]=sdf((i+.5)/K,(j+.5)/K,w,h,r),p=(j*W+i)*4;
  // displacement: pull the backdrop inwards near the rim (lens edge)
  let m=0;if(d>0)m=d<10?48*Math.min(1,(d+1)/11):48*Math.max(0,1-(d-10)/14);
  A.data[p]=128-nx*m;A.data[p+1]=128-ny*m;A.data[p+2]=128;A.data[p+3]=255;
  // edge light: bright along the top/left rim, soft shade along the bottom/right
  if(d>0&&d<9){const lit=nx*LX+ny*LY;
   if(lit>0){const k=Math.exp(-Math.pow((d-2.2)/1.7,2));B.data[p]=B.data[p+1]=B.data[p+2]=255;B.data[p+3]=140*lit*k}
   else{const k=Math.exp(-Math.pow((d-3)/2.6,2));B.data[p+3]=22*(-lit)*k}}}
 a.putImageData(A,0,0);b.putImageData(B,0,0);return [c1.toDataURL(),c2.toDataURL()]}

cards.forEach((card,n)=>{
 card.classList.add('lgx');
 const id='lg-optical-'+n;
 const f=document.createElementNS(NS,'filter');f.setAttribute('id',id);f.setAttribute('x','0');f.setAttribute('y','0');f.setAttribute('filterUnits','userSpaceOnUse');f.setAttribute('color-interpolation-filters','sRGB');
 const im=document.createElementNS(NS,'feImage');im.setAttribute('x','0');im.setAttribute('y','0');im.setAttribute('preserveAspectRatio','none');im.setAttribute('result','map');
 const dm=document.createElementNS(NS,'feDisplacementMap');dm.setAttribute('in','SourceGraphic');dm.setAttribute('in2','map');dm.setAttribute('scale','13');dm.setAttribute('xChannelSelector','R');dm.setAttribute('yChannelSelector','G');
 f.append(im,dm);defs.appendChild(f);
 const L=document.createElement('span');L.className='lg';L.setAttribute('aria-hidden','true');
 L.innerHTML='<span class="lg-sh"></span><span class="lg-gl"></span><span class="lg-ti"></span><span class="lg-in"></span><img class="lg-ed" alt=""><span class="lg-sn"></span><span class="lg-bl"></span><span class="lg-gw"></span><span class="lg-rim"></span><span class="lg-r1"></span><span class="lg-r2"></span><span class="lg-bl2"></span>';
 card.prepend(L);
 const gl=L.querySelector('.lg-gl'),ed=L.querySelector('.lg-ed');
 gl.style.backdropFilter=gl.style.webkitBackdropFilter=`url(#${id}) blur(11.5px) saturate(1.08)`;
 let t,last='';
 function size(){const w=card.offsetWidth,h=card.offsetHeight;f.setAttribute('width',w);f.setAttribute('height',h);im.setAttribute('width',w);im.setAttribute('height',h);
  clearTimeout(t);t=setTimeout(()=>{const key=w+'x'+h;if(key===last)return;last=key;const r=parseFloat(getComputedStyle(card).borderTopLeftRadius)||0;const [dmap,edge]=maps(w,h,Math.min(r,h/2,w/2));im.setAttribute('href',dmap);ed.src=edge},140)}
 new ResizeObserver(size).observe(card);size();
 // pointer-driven highlights and tilt, like the reference
 card.addEventListener('pointermove',e=>{const b=card.getBoundingClientRect(),mx=(e.clientX-b.left)/b.width,my=(e.clientY-b.top)/b.height;
  const s=card.style;s.setProperty('--px',(mx*100).toFixed(2)+'%');s.setProperty('--py',(my*100).toFixed(2)+'%');s.setProperty('--qx',(100-mx*100).toFixed(2)+'%');s.setProperty('--qy',(100-my*100).toFixed(2)+'%');
  s.setProperty('--mx',mx.toFixed(3));s.setProperty('--ang',(180+(mx-.5)*184).toFixed(1)+'deg');
  const rx=-(my-.5)*1.7,ry=(mx-.5)*1.7,a=Math.hypot(rx,ry);s.rotate=a>.001?`${rx/a} ${ry/a} 0 ${a.toFixed(3)}deg`:'none'});
 card.addEventListener('pointerenter',()=>card.classList.add('lg-hov'));
 card.addEventListener('pointerleave',()=>{card.classList.remove('lg-hov','lg-dn');card.style.rotate='none'});
 card.addEventListener('pointerdown',()=>card.classList.add('lg-dn'));
 addEventListener('pointerup',()=>card.classList.remove('lg-dn'));
});
})();
