/* ---------- animated themes: one canvas behind the sheet, paused when hidden, Off / Calm / Full ---------- */
var ANIM={raf:0,cv:null,cx:null,w:0,h:0,dpr:1,P:[],S:{},last:0,t:0,fx:null,calm:false,id:''};
function rnd(a,b){return a+Math.random()*(b-a)}
function animMode(){var m=DB.anim||'';if(m==='off'||m==='calm'||m==='full')return m;try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return 'off'}catch(x){}return 'full'}
function animCount(n){return Math.max(4,Math.round(n*(ANIM.calm?0.5:1)*Math.min(1.4,Math.max(0.6,ANIM.w*ANIM.h/(390*844)))))}
function glowDot(c,x,y,r,col,a){c.globalAlpha=a*0.28;c.fillStyle=col;c.beginPath();c.arc(x,y,r*3,0,6.283);c.fill();c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}
function softBlob(c,x,y,r,col,a){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function riser(A,col,vmin,vmax,rmin,rmax){return{x:rnd(0,A.w),y:A.h+rnd(0,A.h*0.3),vy:-rnd(vmin,vmax),ph:rnd(0,6.28),r:rnd(rmin,rmax),col:col[Math.floor(Math.random()*col.length)],life:0}}
var ANIMS={
 'a-hearth':{n:46,make:function(A){return riser(A,['#FFB347','#FF8C2A','#FFD27A'],22,70,0.8,2.2)},
   step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*1.6+p.ph)*14*dt;p.life+=dt;return p.y>-10},
   bg:function(A,c){softBlob(c,A.w/2,A.h+40,A.w*0.75,'#FF7A1A',0.13+0.04*Math.sin(A.t*7.3)*Math.sin(A.t*3.1))},
   draw:function(A,c,p){glowDot(c,p.x,p.y,p.r,p.col,Math.max(0,Math.min(1,(p.y/A.h)*1.3)))}},
 'a-library':{n:22,make:function(A){var p=riser(A,['#B9A6FF','#8FD3FF','#E0D4FF'],10,26,5,9);p.k=Math.floor(Math.random()*4);p.y=rnd(A.h*0.4,A.h+20);return p},
   step:function(A,p,dt){p.y+=p.vy*dt;p.life+=dt;return p.y>-20},
   draw:function(A,c,p){var a=Math.min(1,p.life/2)*Math.max(0,Math.min(1,p.y/(A.h*0.5)))*0.6;c.globalAlpha=a;c.strokeStyle=p.col;c.lineWidth=1.4;c.beginPath();var r=p.r,x=p.x,y=p.y;
     if(p.k===0){c.moveTo(x,y-r);c.lineTo(x+r*0.87,y+r*0.5);c.lineTo(x-r*0.87,y+r*0.5);c.closePath()}else if(p.k===1){c.arc(x,y,r*0.7,0,6.283);c.moveTo(x,y-r);c.lineTo(x,y+r)}else if(p.k===2){c.moveTo(x,y-r);c.lineTo(x+r*0.6,y);c.lineTo(x,y+r);c.lineTo(x-r*0.6,y);c.closePath()}else{c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x-r*0.5,y-r*0.7);c.lineTo(x+r*0.5,y+r*0.7)}c.stroke()}},
 'a-feywild':{n:26,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),ph:rnd(0,6.28),sp:rnd(0.2,0.6),r:rnd(1.2,2.4),col:Math.random()<0.6?'#E8FF8A':'#FFB0E0',ox:rnd(20,60),oy:rnd(20,60),bx:0,by:0}},
   step:function(A,p,dt){if(!p.bx){p.bx=p.x;p.by=p.y}p.x=p.bx+Math.sin(A.t*p.sp+p.ph)*p.ox;p.y=p.by+Math.cos(A.t*p.sp*0.8+p.ph)*p.oy;p.bx+=Math.sin(p.ph+A.t*0.05)*4*dt;return true},
   bg:function(A,c){var hue=(A.t*6)%360;softBlob(c,A.w*(0.5+0.35*Math.sin(A.t*0.05)),A.h*(0.4+0.3*Math.cos(A.t*0.04)),Math.max(A.w,A.h)*0.7,'hsl('+(300+Math.sin(A.t*0.08)*80)+',70%,60%)',0.1)},
   draw:function(A,c,p){glowDot(c,p.x,p.y,p.r,p.col,0.35+0.55*(0.5+0.5*Math.sin(A.t*2.4+p.ph*3)))}},
 'a-underdark':{n:30,make:function(A){var p=riser(A,['#5EE6D0','#B48CFF','#8AF0FF'],4,14,0.6,1.6);p.y=rnd(0,A.h+20);return p},
   step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.7+p.ph)*6*dt;return p.y>-10},
   bg:function(A,c){var s=ANIM.S;if(!s.g){s.g=[[0.08,0.95,'#2EC4B6'],[0.92,0.88,'#9B5DE5'],[0.2,0.15,'#3A86FF'],[0.85,0.25,'#2EC4B6']]}
     s.g.forEach(function(g,i){softBlob(c,A.w*g[0],A.h*g[1],Math.min(A.w,A.h)*0.55,g[2],0.07+0.06*(0.5+0.5*Math.sin(A.t*(0.5+i*0.17)+i)))})},
   draw:function(A,c,p){glowDot(c,p.x,p.y,p.r,p.col,0.5)}},
 'a-frost':{n:60,make:function(A){return{x:rnd(0,A.w),y:rnd(-A.h,0),vy:rnd(18,48),r:rnd(0.8,2.6),ph:rnd(0,6.28)}},
   step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.9+p.ph)*16*dt;return p.y<A.h+10},
   bg:function(A,c){var g=c.createRadialGradient(A.w/2,A.h/2,Math.min(A.w,A.h)*0.35,A.w/2,A.h/2,Math.max(A.w,A.h)*0.75);g.addColorStop(0,'rgba(200,230,255,0)');g.addColorStop(1,'rgba(200,230,255,0.16)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,A.w,A.h)},
   draw:function(A,c,p){c.globalAlpha=0.75;c.fillStyle='#F2FAFF';c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill()}},
 'a-avernus':{n:50,make:function(A){return riser(A,['#FF5A2A','#FF8A3D','#FFC15A','#E0301E'],40,110,0.7,2)},
   step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*2.2+p.ph)*20*dt;return p.y>-10},
   bg:function(A,c){softBlob(c,A.w/2,A.h*1.05,Math.max(A.w,A.h)*0.85,'#C81E10',0.1+0.07*(0.5+0.5*Math.sin(A.t*0.6)))},
   draw:function(A,c,p){glowDot(c,p.x,p.y,p.r,p.col,Math.max(0,Math.min(1,(p.y/A.h)*1.2)))}},
 'a-astral':{n:90,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),r:rnd(0.4,1.5),ph:rnd(0,6.28),sp:rnd(0.6,2.2),fix:1}},
   step:function(A,p,dt){return true},
   bg:function(A,c){softBlob(c,A.w*(0.3+0.1*Math.sin(A.t*0.03)),A.h*(0.3+0.08*Math.cos(A.t*0.025)),Math.max(A.w,A.h)*0.6,'#7B4DFF',0.12);
     softBlob(c,A.w*(0.75+0.08*Math.cos(A.t*0.02)),A.h*(0.72+0.1*Math.sin(A.t*0.03)),Math.max(A.w,A.h)*0.55,'#22B8CF',0.09);
     var s=ANIM.S;if(!ANIM.calm){if(!s.sh&&Math.random()<0.004)s.sh={x:rnd(0,A.w),y:rnd(0,A.h*0.4),l:0};if(s.sh){s.sh.l+=0.033;var k=s.sh.l,x=s.sh.x+k*520,y=s.sh.y+k*220;c.globalAlpha=Math.max(0,1-k*1.6);c.strokeStyle='#FFFFFF';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-60,y-25);c.stroke();if(k>0.7)s.sh=null}}},
   draw:function(A,c,p){c.globalAlpha=0.25+0.7*(0.5+0.5*Math.sin(A.t*p.sp+p.ph));c.fillStyle='#FFFFFF';c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill()}},
 'a-storm':{n:70,make:function(A){return{x:rnd(-A.h*0.3,A.w),y:rnd(-A.h,0),vy:rnd(520,760),l:rnd(10,22)}},
   step:function(A,p,dt){p.y+=p.vy*dt;p.x+=p.vy*0.22*dt;return p.y<A.h+30},
   bg:function(A,c){var s=ANIM.S;if(ANIM.calm)return;if(!s.next)s.next=A.t+rnd(14,30);if(A.t>s.next){s.fl=1;s.next=A.t+rnd(15,35)}if(s.fl>0){c.globalAlpha=0.08*s.fl;c.fillStyle='#DDE8FF';c.fillRect(0,0,A.w,A.h);s.fl-=0.12}},
   draw:function(A,c,p){c.globalAlpha=0.35;c.strokeStyle='#A9C4E8';c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.l*0.22,p.y-p.l);c.stroke()}},
 'a-dice':{n:0,opaque:'rgba(5,10,6,0.16)',
   bg:function(A,c){var s=ANIM.S,cw=22;if(!s.col||s.w!==A.w){s.w=A.w;s.col=[];for(var i=0;i<Math.ceil(A.w/cw);i++)s.col.push({y:rnd(-A.h,0),v:rnd(60,160)*(ANIM.calm?0.6:1),acc:0})}
     c.font='600 15px "Courier New", monospace';c.textAlign='center';s.col.forEach(function(k,i){k.acc+=k.v*0.033;if(k.acc>=18){k.acc=0;k.y+=18;c.globalAlpha=0.9;c.fillStyle='#B6FFC8';c.fillText(String(1+Math.floor(Math.random()*20)),i*cw+cw/2,k.y);if(k.y>A.h+20&&Math.random()<0.05)k.y=rnd(-200,0)}})}},
 'a-rgb':{n:0,
   bg:function(A,c){var e=6;for(var i=0;i<4;i++){var h=(A.t*60+i*90)%360,g;c.globalAlpha=0.9;
     if(i===0){g=c.createLinearGradient(0,0,A.w,0)}else if(i===1){g=c.createLinearGradient(0,0,0,A.h)}else if(i===2){g=c.createLinearGradient(A.w,0,0,0)}else{g=c.createLinearGradient(0,A.h,0,0)}
     g.addColorStop(0,'hsl('+h+',100%,60%)');g.addColorStop(0.5,'hsl('+((h+120)%360)+',100%,60%)');g.addColorStop(1,'hsl('+((h+240)%360)+',100%,60%)');c.fillStyle=g;
     if(i===0)c.fillRect(0,0,A.w,e);else if(i===1)c.fillRect(A.w-e,0,e,A.h);else if(i===2)c.fillRect(0,A.h-e,A.w,e);else c.fillRect(0,0,e,A.h)}
     softBlob(c,A.w/2,A.h/2,Math.max(A.w,A.h)*0.7,'hsl('+((A.t*60)%360)+',100%,55%)',0.06);
     var s=ANIM.S;if(!s.lu||A.t-s.lu>0.3){s.lu=A.t;document.documentElement.style.setProperty('--accent','hsl('+Math.round((A.t*60)%360)+',100%,68%)')}}},
 'a-dvd':{n:0,
   bg:function(A,c){var s=ANIM.S,R=34;if(!s.d){s.d={x:rnd(R,A.w-R),y:rnd(R,A.h-R),vx:(Math.random()<0.5?-1:1)*90,vy:(Math.random()<0.5?-1:1)*70,h:200},s.burst=[]}
     var d=s.d,sp=ANIM.calm?0.6:1,hx=false,hy=false;d.x+=d.vx*0.033*sp;d.y+=d.vy*0.033*sp;
     if(d.x<R){d.x=R;d.vx=Math.abs(d.vx);hx=true}if(d.x>A.w-R){d.x=A.w-R;d.vx=-Math.abs(d.vx);hx=true}if(d.y<R){d.y=R;d.vy=Math.abs(d.vy);hy=true}if(d.y>A.h-R){d.y=A.h-R;d.vy=-Math.abs(d.vy);hy=true}
     if(hx||hy)d.h=(d.h+67)%360;if(hx&&hy){for(var i=0;i<30;i++)s.burst.push({x:d.x,y:d.y,vx:rnd(-160,160),vy:rnd(-160,160),l:1});try{show('Corner hit','no cap')}catch(x){}}
     var col='hsl('+d.h+',90%,62%)';c.globalAlpha=0.85;c.strokeStyle=col;c.lineWidth=3;c.beginPath();for(var k=0;k<6;k++){var a=-Math.PI/2+k*Math.PI/3;c[k?'lineTo':'moveTo'](d.x+R*Math.cos(a),d.y+R*Math.sin(a))}c.closePath();c.stroke();
     c.lineWidth=1.6;c.beginPath();c.moveTo(d.x,d.y-R*0.5);c.lineTo(d.x+R*0.55,d.y+R*0.42);c.lineTo(d.x-R*0.55,d.y+R*0.42);c.closePath();c.stroke();
     c.font='700 13px Georgia, serif';c.textAlign='center';c.fillStyle=col;c.fillText('20',d.x,d.y+R*0.25);
     s.burst=s.burst.filter(function(b){b.x+=b.vx*0.033;b.y+=b.vy*0.033;b.l-=0.03;c.globalAlpha=Math.max(0,b.l);c.fillStyle='hsl('+((d.h+b.vx)%360)+',90%,65%)';c.fillRect(b.x,b.y,3,3);return b.l>0})}}};
function animSize(){var A=ANIM;if(!A.cv)return;A.dpr=Math.min(1.5,window.devicePixelRatio||1);A.w=window.innerWidth;A.h=window.innerHeight;A.cv.width=Math.round(A.w*A.dpr);A.cv.height=Math.round(A.h*A.dpr);A.cx.setTransform(A.dpr,0,0,A.dpr,0,0)}
function animStop(){var A=ANIM;if(A.raf)cancelAnimationFrame(A.raf);A.raf=0;if(A.cv)A.cv.style.display='none';if(A.id==='a-rgb')document.documentElement.style.removeProperty('--accent')}
function animStart(){var A=ANIM,th=document.documentElement.getAttribute('data-theme')||'',fx=ANIMS[th];animStop();A.id=th;
  if(!fx||animMode()==='off'||document.hidden)return;
  if(!A.cv){A.cv=document.createElement('canvas');A.cv.id='animbg';A.cv.setAttribute('aria-hidden','true');document.body.insertBefore(A.cv,document.body.firstChild);A.cx=A.cv.getContext('2d')}
  A.cv.style.display='block';A.calm=animMode()==='calm';A.fx=fx;A.S={};animSize();A.P=[];var n=fx.n?animCount(fx.n):0;
  for(var i=0;i<n;i++){var p=fx.make(A);if(p.vy<0)p.y=rnd(0,A.h);else if(p.vy>0&&!p.fix)p.y=rnd(0,A.h);A.P.push(p)}
  A.last=0;A.raf=requestAnimationFrame(animLoop)}
function animLoop(ts){var A=ANIM;A.raf=requestAnimationFrame(animLoop);if(ts-A.last<32)return;var dt=A.last?Math.min(0.05,(ts-A.last)/1000):0.033;A.last=ts;
  var sp=A.calm?0.6:1;A.t+=dt*sp;var c=A.cx,fx=A.fx;if(!c||!fx)return;
  if(fx.opaque){c.globalAlpha=1;c.fillStyle=fx.opaque;c.fillRect(0,0,A.w,A.h)}else c.clearRect(0,0,A.w,A.h);
  if(fx.bg)fx.bg(A,c);
  if(fx.n){var n=animCount(fx.n);for(var i=0;i<A.P.length;i++){if(!fx.step(A,A.P[i],dt*sp))A.P[i]=fx.make(A)}while(A.P.length<n)A.P.push(fx.make(A));if(A.P.length>n)A.P.length=n;
    for(var j=0;j<A.P.length;j++)fx.draw(A,c,A.P[j])}
  c.globalAlpha=1}
document.addEventListener('visibilitychange',function(){if(document.hidden)animStop();else animStart()});
window.addEventListener('resize',function(){if(ANIM.raf)animSize()});
