export function startAtmosphere(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const points=Array.from({length:42},(_,i)=>({x:(i*.61803398875)%1,y:(i*.41421356)%1,r:.8+(i%4)*.4,phase:i*.7}));
 function size(){let ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.ceil(canvas.clientWidth*ratio);canvas.height=Math.ceil(canvas.clientHeight*ratio)}
 function draw(t){let w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);for(const p of points){let x=p.x*w+Math.sin(t/6000+p.phase)*w*.015,y=p.y*h+Math.cos(t/8000+p.phase)*h*.018;ctx.beginPath();ctx.fillStyle=p.phase%2>1?'rgba(149,91,227,.23)':'rgba(217,165,20,.32)';ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}}
 let raf;function animate(t){draw(t);raf=requestAnimationFrame(animate)}function reset(){cancelAnimationFrame(raf);size();if(reduced.matches)draw(0);else raf=requestAnimationFrame(animate)}
 window.addEventListener('resize',reset);reduced.addEventListener?.('change',reset);reset();
}
