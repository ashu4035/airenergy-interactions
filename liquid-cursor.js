(()=>{
 const section=document.querySelector('.section_advantage');
 if(!section||section.querySelector('.airenergy-goo-cursor'))return;
 const cards=[...section.querySelectorAll('.advantage_card')];
 const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','airenergy-goo-cursor');
 svg.setAttribute('viewBox','0 0 320 320');svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<defs><filter id="airenergy-local-fluid" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="320" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="8" result="softMask"/><feComponentTransfer in="softMask" result="jellyMask"><feFuncA type="linear" slope="100" intercept="-49.5"/></feComponentTransfer><feFlood flood-color="#f9f9f9" result="solidFill"/><feComposite in="solidFill" in2="jellyMask" operator="in"/></filter><clipPath id="airenergy-fluid-limit" clipPathUnits="userSpaceOnUse"><circle cx="160" cy="160" r="85"/></clipPath></defs><g clip-path="url(#airenergy-fluid-limit)"><g fill="#f9f9f9" filter="url(#airenergy-local-fluid)"><rect visibility="hidden"/><rect visibility="hidden"/><rect visibility="hidden"/><ellipse cx="160" cy="160" rx="24" ry="24"/></g></g>';
 section.append(svg);
 const patches=[...svg.querySelectorAll('rect')],dot=svg.querySelector('ellipse'),blur=svg.querySelector('feGaussianBlur'),limit=svg.querySelector('#airenergy-fluid-limit circle');
 let tx=0,ty=0,x=0,y=0,raf=0,active=false,dirty=true,rects=[],box,last=0,radius=22,refresh=false;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const f=n=>n.toFixed(3);
 function measure(){
  box=section.getBoundingClientRect();
  radius=clamp(innerWidth*.018,18,35);
  blur.setAttribute('stdDeviation',f(radius*.64));limit.setAttribute('r',f(radius*2.5));
  rects=cards.map(c=>{const s=getComputedStyle(c);return {r:c.getBoundingClientRect(),opacity:Number(s.opacity),corner:parseFloat(s.borderTopLeftRadius)||0}});
  refresh=rects.some(c=>c.opacity<.98);dirty=false;
 }
 function valid(){
  if(!media.matches)return false;
  if(dirty||!box)measure();
  return tx>=box.left&&tx<=box.right&&ty>=Math.max(0,box.top)&&ty<=Math.min(innerHeight,box.bottom)&&section.contains(document.elementFromPoint(tx,ty))&&!document.elementFromPoint(tx,ty)?.closest('a,button');
 }
 function stop(){if(!active)return;active=false;cancelAnimationFrame(raf);raf=0;svg.style.display='none';section.classList.remove('is-goo-active')}
 function render(now){
  raf=0;if(!active||!valid()){stop();return}
  if(refresh)measure();
  const dt=last?Math.min(now-last,50):16;last=now;
  const ease=1-Math.exp(-dt/55);
  x+=(tx-x)*ease;y+=(ty-y)*ease;
  if(Math.abs(tx-x)<.08)x=tx;if(Math.abs(ty-y)<.08)y=ty;
  const left=x-160,top=y-160;
  svg.style.transform='translate3d('+f(left)+'px,'+f(top)+'px,0)';
  svg.style.clipPath='inset('+f(clamp(box.top-top,0,320))+'px '+f(clamp(left+320-box.right,0,320))+'px '+f(clamp(top+320-box.bottom,0,320))+'px '+f(clamp(box.left-left,0,320))+'px)';
  let distance=Infinity;
  rects.forEach((c,i)=>{
   const patch=patches[i];if(!patch)return;
   const r=c.r,dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),d=Math.hypot(dx,dy);
   if(c.opacity<.98||d>radius*1.9){patch.setAttribute('visibility','hidden');return}
   distance=Math.min(distance,d);
   patch.setAttribute('x',f(r.left-left));patch.setAttribute('y',f(r.top-top));
   patch.setAttribute('width',f(r.width));patch.setAttribute('height',f(r.height));
   patch.setAttribute('rx',f(c.corner));patch.setAttribute('visibility','visible');
  });
  const attraction=clamp(1-distance/(radius*1.9),0,1);
  const dx=tx-x,dy=ty-y,speed=Math.hypot(dx,dy);
  const stretch=1+clamp(speed/(radius*5),0,.25);
  const size=radius*(1+attraction*.12);
  dot.setAttribute('rx',f(size*stretch));dot.setAttribute('ry',f(size/Math.sqrt(stretch)));
  dot.setAttribute('transform','rotate('+f(Math.atan2(dy,dx)*180/Math.PI)+' 160 160)');
  if(Math.abs(tx-x)>.08||Math.abs(ty-y)>.08)raf=requestAnimationFrame(render);
 }
 function schedule(){
  if(!valid()){stop();return}
  if(!active){active=true;x=tx;y=ty;last=0;svg.style.display='block';section.classList.add('is-goo-active')}
  if(!raf)raf=requestAnimationFrame(render);
 }
 section.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX;ty=e.clientY;schedule()},{passive:true});
 section.addEventListener('pointerleave',stop,{passive:true});
 window.addEventListener('scroll',()=>{dirty=true;if(active)schedule()},{passive:true});
 window.addEventListener('resize',()=>{dirty=true;if(active)schedule()},{passive:true});
 window.addEventListener('blur',stop);media.addEventListener('change',stop);
 const resize=new ResizeObserver(()=>{dirty=true;if(active)schedule()});resize.observe(section);cards.forEach(c=>resize.observe(c));
})();
