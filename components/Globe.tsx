'use client';
import {useEffect,useRef} from 'react';
export default function Globe() {
 const ref=useRef<HTMLCanvasElement>(null),art=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const canvas=ref.current,container=art.current,ctx=canvas?.getContext('2d');if(!canvas||!container||!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w=1,h=1,angle=0,pointerX=0,pointerY=0,visible=true,frame=0;
  const points=Array.from({length:570},(_,i)=>{const y=1-2*(i+.5)/570,a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y);return [Math.cos(a)*r,y,Math.sin(a)*r]});
  function render(){
    if(!ctx)return;ctx.clearRect(0,0,w,h);
    const cx=w*.5,cy=h*.5,r=Math.min(w,h)*.34,a=angle+pointerX*.35,t=-.27+pointerY*.2,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t);
    const projection=points.map(([x,y,z])=>{const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct-Z*st,zz=y*st+Z*ct;return [cx+X*r,cy+Y*r,zz]});
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.55);glow.addColorStop(0,'rgba(119,70,230,.17)');glow.addColorStop(.6,'rgba(97,63,193,.08)');glow.addColorStop(1,'rgba(13,14,28,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.34);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,r*(1.16+i*.1),r*(.38+i*.07),i*1.04,0,Math.PI*2);ctx.strokeStyle=i===0?'rgba(34,211,238,.24)':'rgba(167,139,250,.22)';ctx.lineWidth=1;ctx.stroke()}ctx.restore();
    projection.sort((p,q)=>p[2]-q[2]);for(const [x,y,z] of projection){const d=(z+1)/2;ctx.fillStyle=d>.65?'rgba(126,231,249,'+(.4+d*.5)+')':'rgba(167,139,250,'+(.15+d*.5)+')';ctx.beginPath();ctx.arc(x,y,.65+d*1.7,0,Math.PI*2);ctx.fill()}
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='rgba(167,139,250,.23)';ctx.lineWidth=1;ctx.stroke();
  }
  function size(){if(!canvas||!ctx)return;const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);render()}
  let lastFrame=0; const tick=(now:number)=>{frame=0;if(!visible||document.hidden||reduced.matches)return;if(now-lastFrame>=33){angle+=.008;render();lastFrame=now}frame=requestAnimationFrame(tick)};
  const motion=()=>{cancelAnimationFrame(frame);frame=0;if(reduced.matches)render();else if(visible&&!document.hidden){lastFrame=0;frame=requestAnimationFrame(tick)}};
  const move=(e:PointerEvent)=>{if(reduced.matches)return;const b=canvas.getBoundingClientRect();pointerX=(e.clientX-b.left-b.width/2)/b.width;pointerY=(e.clientY-b.top-b.height/2)/b.height};
  const leave=()=>{pointerX=0;pointerY=0};
  const resize=new ResizeObserver(size);resize.observe(canvas);const intersection=new IntersectionObserver(e=>{visible=e[0].isIntersecting;motion()});intersection.observe(canvas);container.addEventListener('pointermove',move);container.addEventListener('pointerleave',leave);reduced.addEventListener('change',motion);document.addEventListener('visibilitychange',motion);size();motion();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();intersection.disconnect();container.removeEventListener('pointermove',move);container.removeEventListener('pointerleave',leave);reduced.removeEventListener('change',motion);document.removeEventListener('visibilitychange',motion)};
 },[]);
 return <div className="hero-art" ref={art} aria-label="Interactive abstract developer globe"><div className="art-top"><span>RPR / DIGITAL WORKSPACE</span><span>CREATIVE CODING</span></div><canvas ref={ref} aria-hidden="true"/><div className="orb-center" aria-hidden="true">{'</>'}</div><div className="float-code fc1" aria-hidden="true"><span>const</span> curiosity = true;</div><div className="float-code fc2" aria-hidden="true">learn(); <span>build();</span></div><div className="art-bottom"><span>DESIGN × CODE × CURIOSITY</span><span>RPR</span></div></div>
}
