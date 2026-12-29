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
 'a-dice':{n:0,fade:0.16,top:1,
   bg:function(A,c){var s=ANIM.S,cw=22;if(!s.col||s.w!==A.w){s.w=A.w;s.col=[];for(var i=0;i<Math.ceil(A.w/cw);i++)s.col.push({y:rnd(-A.h,0),v:rnd(60,160)*(ANIM.calm?0.6:1),acc:0})}
     c.font='600 15px "Courier New", monospace';c.textAlign='center';s.col.forEach(function(k,i){k.acc+=k.v*0.033;if(k.acc>=18){k.acc=0;k.y+=18;c.globalAlpha=0.9;c.fillStyle='#B6FFC8';c.fillText(String(1+Math.floor(Math.random()*20)),i*cw+cw/2,k.y);if(k.y>A.h+20&&Math.random()<0.05)k.y=rnd(-200,0)}})}},
 'a-rgb':{n:0,top:1,
   bg:function(A,c){var e=6;for(var i=0;i<4;i++){var h=(A.t*60+i*90)%360,g;c.globalAlpha=0.9;
     if(i===0){g=c.createLinearGradient(0,0,A.w,0)}else if(i===1){g=c.createLinearGradient(0,0,0,A.h)}else if(i===2){g=c.createLinearGradient(A.w,0,0,0)}else{g=c.createLinearGradient(0,A.h,0,0)}
     g.addColorStop(0,'hsl('+h+',100%,60%)');g.addColorStop(0.5,'hsl('+((h+120)%360)+',100%,60%)');g.addColorStop(1,'hsl('+((h+240)%360)+',100%,60%)');c.fillStyle=g;
     if(i===0)c.fillRect(0,0,A.w,e);else if(i===1)c.fillRect(A.w-e,0,e,A.h);else if(i===2)c.fillRect(0,A.h-e,A.w,e);else c.fillRect(0,0,e,A.h)}
     softBlob(c,A.w/2,A.h/2,Math.max(A.w,A.h)*0.7,'hsl('+((A.t*60)%360)+',100%,55%)',0.06);
     var s=ANIM.S;if(!s.lu||A.t-s.lu>0.3){s.lu=A.t;document.documentElement.style.setProperty('--accent','hsl('+Math.round((A.t*60)%360)+',100%,68%)')}}},
 'a-dvd':{n:0,top:1,
   bg:function(A,c){var s=ANIM.S,R=34;if(!s.d){s.d={x:rnd(R,A.w-R),y:rnd(R,A.h-R),vx:(Math.random()<0.5?-1:1)*90,vy:(Math.random()<0.5?-1:1)*70,h:200},s.burst=[]}
     var d=s.d,sp=ANIM.calm?0.6:1,hx=false,hy=false;d.x+=d.vx*0.033*sp;d.y+=d.vy*0.033*sp;
     if(d.x<R){d.x=R;d.vx=Math.abs(d.vx);hx=true}if(d.x>A.w-R){d.x=A.w-R;d.vx=-Math.abs(d.vx);hx=true}if(d.y<R){d.y=R;d.vy=Math.abs(d.vy);hy=true}if(d.y>A.h-R){d.y=A.h-R;d.vy=-Math.abs(d.vy);hy=true}
     if(hx||hy)d.h=(d.h+67)%360;if(hx&&hy){for(var i=0;i<30;i++)s.burst.push({x:d.x,y:d.y,vx:rnd(-160,160),vy:rnd(-160,160),l:1});try{show('Corner hit','no cap')}catch(x){}}
     var col='hsl('+d.h+',90%,62%)';c.globalAlpha=0.85;c.strokeStyle=col;c.lineWidth=3;c.beginPath();for(var k=0;k<6;k++){var a=-Math.PI/2+k*Math.PI/3;c[k?'lineTo':'moveTo'](d.x+R*Math.cos(a),d.y+R*Math.sin(a))}c.closePath();c.stroke();
     c.lineWidth=1.6;c.beginPath();c.moveTo(d.x,d.y-R*0.5);c.lineTo(d.x+R*0.55,d.y+R*0.42);c.lineTo(d.x-R*0.55,d.y+R*0.42);c.closePath();c.stroke();
     c.font='700 13px Georgia, serif';c.textAlign='center';c.fillStyle=col;c.fillText('20',d.x,d.y+R*0.25);
     s.burst=s.burst.filter(function(b){b.x+=b.vx*0.033;b.y+=b.vy*0.033;b.l-=0.03;c.globalAlpha=Math.max(0,b.l);c.fillStyle='hsl('+((d.h+b.vx)%360)+',90%,65%)';c.fillRect(b.x,b.y,3,3);return b.l>0})}}};
function animCanvas(id,front){var c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');if(front)document.body.appendChild(c);else document.body.insertBefore(c,document.body.firstChild);return c}
function animSize(){var A=ANIM;if(!A.cv)return;A.dpr=Math.min(1.5,window.devicePixelRatio||1);A.w=window.innerWidth;A.h=window.innerHeight;
  [[A.cv,A.cx],[A.fv,A.fx2]].forEach(function(q){q[0].width=Math.round(A.w*A.dpr);q[0].height=Math.round(A.h*A.dpr);q[1].setTransform(A.dpr,0,0,A.dpr,0,0)})}
function animStop(){var A=ANIM;if(A.raf)cancelAnimationFrame(A.raf);A.raf=0;if(A.cv){A.cv.style.display='none';A.fv.style.display='none'}if(A.id==='a-rgb')document.documentElement.style.removeProperty('--accent')}
function animStart(){var A=ANIM,th=document.documentElement.getAttribute('data-theme')||'',fx=ANIMS[th];animStop();A.id=th;
  if(!fx||(animMode()==='off'&&!fx.always)||document.hidden)return;
  if(!A.cv){A.cv=animCanvas('animbg',0);A.cx=A.cv.getContext('2d');A.fv=animCanvas('animfg',1);A.fx2=A.fv.getContext('2d')}
  else if(A.fv.parentNode!==document.body||A.fv!==document.body.lastElementChild)document.body.appendChild(A.fv);
  A.cv.style.display='block';A.fv.style.display='block';A.calm=animMode()==='calm';A.fx=fx;A.S={};animSize();A.P=[];var n=fx.n?animCount(fx.n):0;
  for(var i=0;i<n;i++){var p=fx.make(A);if(p.vy<0)p.y=rnd(0,A.h);else if(p.vy>0&&!p.fix)p.y=rnd(0,A.h);A.P.push(p)}
  A.fx2.clearRect(0,0,A.w,A.h);A.last=0;A.raf=requestAnimationFrame(animLoop)}
function animLoop(ts){var A=ANIM;A.raf=requestAnimationFrame(animLoop);if(ts-A.last<32)return;var dt=A.last?Math.min(0.05,(ts-A.last)/1000):0.033;A.last=ts;
  var sp=A.calm?0.6:1;A.t+=dt*sp;var b=A.cx,f=A.fx2,fx=A.fx;if(!b||!fx)return;
  b.clearRect(0,0,A.w,A.h);
  if(fx.fade){f.globalCompositeOperation='destination-out';f.globalAlpha=1;f.fillStyle='rgba(0,0,0,'+fx.fade+')';f.fillRect(0,0,A.w,A.h);f.globalCompositeOperation='source-over'}else f.clearRect(0,0,A.w,A.h);
  if(fx.bg)fx.bg(A,fx.top?f:b);
  if(fx.n){var n=animCount(fx.n);for(var i=0;i<A.P.length;i++){if(!fx.step(A,A.P[i],dt*sp))A.P[i]=fx.make(A)}while(A.P.length<n)A.P.push(fx.make(A));if(A.P.length>n)A.P.length=n;
    for(var j=0;j<A.P.length;j++)fx.draw(A,f,A.P[j])}
  b.globalAlpha=1;f.globalAlpha=1}
document.addEventListener('visibilitychange',function(){if(document.hidden)animStop();else animStart()});
window.addEventListener('resize',function(){if(ANIM.raf)animSize()});
/* v1.6 animated themes */
function fall(A,cols,vmin,vmax,rmin,rmax){return{x:rnd(0,A.w),y:rnd(-A.h*0.3,-10),vy:rnd(vmin,vmax),r:rnd(rmin,rmax),ph:rnd(0,6.28),rot:rnd(0,6.28),vr:rnd(-2,2),col:cols[Math.floor(Math.random()*cols.length)]}}
function fallStep(A,p,dt,sway){p.y+=p.vy*dt;p.x+=Math.sin(A.t*1.1+p.ph)*sway*dt;p.rot+=p.vr*dt;return p.y<A.h+20}
ANIMS['a-sakura']={n:30,make:function(A){return fall(A,['#F4A7C0','#F7BCD0','#EE8FB0','#FFD3E0'],25,55,4,7)},step:function(A,p,dt){return fallStep(A,p,dt,30)},
  draw:function(A,c,p){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.globalAlpha=0.75;c.fillStyle=p.col;c.beginPath();c.moveTo(0,-p.r);c.quadraticCurveTo(p.r,-p.r*0.2,0,p.r);c.quadraticCurveTo(-p.r,-p.r*0.2,0,-p.r);c.fill();c.restore()}};
ANIMS['a-bard']={n:16,make:function(A){var p=riser(A,['#FFD27A','#FF9EC7','#9AD9FF'],18,40,6,9);p.k=Math.random()<0.5;return p},step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*1.3+p.ph)*22*dt;return p.y>-20},
  bg:function(A,c){var g=c.createLinearGradient(A.w*0.5,0,A.w*0.2,A.h);g.addColorStop(0,'rgba(255,225,150,0.10)');g.addColorStop(1,'rgba(255,225,150,0)');c.globalAlpha=0.6+0.4*Math.sin(A.t*0.7);c.fillStyle=g;c.beginPath();c.moveTo(A.w*0.45,0);c.lineTo(A.w*0.55,0);c.lineTo(A.w*0.9,A.h);c.lineTo(A.w*0.1,A.h);c.fill()},
  draw:function(A,c,p){var a=Math.max(0,Math.min(0.7,(p.y/A.h)*1.1));c.globalAlpha=a;c.fillStyle=p.col;c.strokeStyle=p.col;c.lineWidth=1.6;var r=p.r*0.55;
    c.beginPath();c.ellipse(p.x,p.y,r,r*0.72,-0.4,0,6.283);c.fill();c.beginPath();c.moveTo(p.x+r*0.9,p.y);c.lineTo(p.x+r*0.9,p.y-p.r*2);c.stroke();
    if(p.k){c.beginPath();c.ellipse(p.x+p.r*1.6,p.y+2,r,r*0.72,-0.4,0,6.283);c.fill();c.beginPath();c.moveTo(p.x+r*0.9,p.y-p.r*2);c.lineTo(p.x+p.r*1.6+r*0.9,p.y-p.r*2+2);c.lineTo(p.x+p.r*1.6+r*0.9,p.y+2);c.stroke()}
    else{c.beginPath();c.moveTo(p.x+r*0.9,p.y-p.r*2);c.quadraticCurveTo(p.x+r*2.4,p.y-p.r*1.4,p.x+r*1.8,p.y-p.r*0.8);c.stroke()}}};
ANIMS['a-wild']={n:34,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),life:rnd(0,1.6),max:rnd(0.8,1.8),r:rnd(1.5,3.2),h:rnd(0,360),fix:1}},
  step:function(A,p,dt){p.life+=dt;return p.life<p.max},
  bg:function(A,c){var s=ANIM.S;if(!ANIM.calm&&Math.random()<0.006)s.b={x:rnd(0,A.w),y:rnd(0,A.h),l:0,h:rnd(0,360)};if(s.b){s.b.l+=0.04;softBlob(c,s.b.x,s.b.y,40+s.b.l*220,'hsl('+s.b.h+',90%,60%)',Math.max(0,0.25*(1-s.b.l)));if(s.b.l>1)s.b=null}},
  draw:function(A,c,p){var k=p.life/p.max,a=Math.sin(Math.PI*Math.min(1,k))*0.8,col='hsl('+((p.h+A.t*40)%360)+',95%,70%)';c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=1.5;var r=p.r*(1+k*1.5);
    c.beginPath();c.moveTo(p.x-r*2,p.y);c.lineTo(p.x+r*2,p.y);c.moveTo(p.x,p.y-r*2);c.lineTo(p.x,p.y+r*2);c.stroke();glowDot(c,p.x,p.y,p.r*0.6,col,a)}};
ANIMS['a-hoard']={n:22,make:function(A){return fall(A,['#FFD45C','#F2B33D','#FFE9A0'],30,70,4,6.5)},step:function(A,p,dt){p.y+=p.vy*dt;p.rot+=dt*4;return p.y<A.h+20},
  bg:function(A,c){softBlob(c,A.w*0.5,A.h*1.1,Math.max(A.w,A.h)*0.7,'#D4AF37',0.12)},
  draw:function(A,c,p){var w=Math.abs(Math.cos(p.rot))*p.r;c.globalAlpha=0.85;c.fillStyle=p.col;c.beginPath();c.ellipse(p.x,p.y,Math.max(0.8,w),p.r,0,0,6.283);c.fill();c.strokeStyle='#8A6A1E';c.lineWidth=1;c.stroke();
    if(Math.sin(A.t*3+p.ph)>0.96){c.globalAlpha=0.9;c.strokeStyle='#FFFFFF';c.beginPath();c.moveTo(p.x-p.r*1.6,p.y);c.lineTo(p.x+p.r*1.6,p.y);c.moveTo(p.x,p.y-p.r*1.6);c.lineTo(p.x,p.y+p.r*1.6);c.stroke()}}};
ANIMS['a-crypt']={n:14,make:function(A){var p=riser(A,['#B8FFD8','#9EE6C4','#D7FFE9'],10,24,3,5);p.tail=[];return p},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.9+p.ph)*18*dt;p.tail.unshift([p.x,p.y]);if(p.tail.length>10)p.tail.pop();return p.y>-30},
  bg:function(A,c){for(var i=0;i<3;i++){var y=A.h*(0.55+i*0.16),x=((A.t*(12+i*6))%(A.w*2))-A.w*0.5;softBlob(c,x,y,A.w*0.6,'#9FB3A8',0.10);softBlob(c,x-A.w,y,A.w*0.6,'#9FB3A8',0.10)}},
  draw:function(A,c,p){var a=Math.max(0,Math.min(0.55,(p.y/A.h)));p.tail.forEach(function(q,i){c.globalAlpha=a*(1-i/10)*0.5;c.fillStyle=p.col;c.beginPath();c.arc(q[0],q[1]+i*1.5,p.r*(1-i/12),0,6.283);c.fill()});glowDot(c,p.x,p.y,p.r,p.col,a)}};
ANIMS['a-grove']={n:24,make:function(A){return fall(A,['#E0702F','#C8452B','#E8A33A','#9C5A2A'],28,60,5,8)},step:function(A,p,dt){return fallStep(A,p,dt,40)},
  draw:function(A,c,p){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.globalAlpha=0.8;c.fillStyle=p.col;c.beginPath();c.moveTo(0,-p.r);c.quadraticCurveTo(p.r*0.9,-p.r*0.3,0,p.r);c.quadraticCurveTo(-p.r*0.9,-p.r*0.3,0,-p.r);c.fill();
    c.strokeStyle='rgba(0,0,0,0.35)';c.lineWidth=1;c.beginPath();c.moveTo(0,-p.r);c.lineTo(0,p.r*1.2);c.stroke();c.restore()}};
ANIMS['a-beholder']={n:5,make:function(A){return{x:rnd(30,A.w-30),y:rnd(80,A.h-60),r:rnd(9,15),ph:rnd(0,6.28),vx:rnd(-8,8),vy:rnd(-6,6),bl:rnd(2,6),fix:1}},
  step:function(A,p,dt){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<20||p.x>A.w-20)p.vx*=-1;if(p.y<60||p.y>A.h-40)p.vy*=-1;p.bl-=dt;if(p.bl<-0.18)p.bl=rnd(2,6);return true},
  bg:function(A,c){var s=ANIM.S;s.tx=A.w*(0.5+0.45*Math.sin(A.t*0.23));s.ty=A.h*(0.5+0.45*Math.cos(A.t*0.17))},
  draw:function(A,c,p){var s=ANIM.S,open=p.bl>0?1:Math.abs(p.bl+0.09)/0.09,dx=(s.tx||0)-p.x,dy=(s.ty||0)-p.y,d=Math.sqrt(dx*dx+dy*dy)||1,ix=p.x+dx/d*p.r*0.4,iy=p.y+dy/d*p.r*0.3;
    c.globalAlpha=0.85;c.fillStyle='#F3EDE2';c.beginPath();c.ellipse(p.x,p.y,p.r,p.r*0.62*Math.max(0.08,open),0,0,6.283);c.fill();
    if(open>0.4){c.fillStyle='#7A3FC2';c.beginPath();c.arc(ix,iy,p.r*0.42,0,6.283);c.fill();c.fillStyle='#120814';c.beginPath();c.arc(ix,iy,p.r*0.2,0,6.283);c.fill()}
    c.strokeStyle='#5A2E7A';c.lineWidth=1.5;c.beginPath();c.ellipse(p.x,p.y,p.r,p.r*0.62*Math.max(0.08,open),0,0,6.283);c.stroke()}};
ANIMS['a-ooze']={n:26,make:function(A){var p=riser(A,['#FFFFFF','#F6F6F0','#ECECE4'],14,40,2,7);p.y=A.h+rnd(0,40);return p},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*1.4+p.ph)*10*dt;if(p.y<A.h*0.25&&Math.random()<0.01){p.pop=1}return p.y>-10&&!p.pop},
  bg:function(A,c){var g=c.createLinearGradient(0,A.h*0.6,0,A.h);g.addColorStop(0,'rgba(245,245,238,0)');g.addColorStop(1,'rgba(245,245,238,'+(0.12+0.04*Math.sin(A.t))+')');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,A.h*0.6,A.w,A.h*0.4)},
  draw:function(A,c,p){c.globalAlpha=0.35;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill();c.globalAlpha=0.8;c.strokeStyle=p.col;c.lineWidth=1.4;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.stroke();c.globalAlpha=0.5;c.fillStyle='#FFFFFF';c.beginPath();c.arc(p.x-p.r*0.35,p.y-p.r*0.35,p.r*0.22,0,6.283);c.fill()}};
/* v1.61: Roll for App Survival. A d20 rolls now and then; a nat 1 closes the app (data is saved first). */
function doomDie(c,x,y,R,rot,col,num){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1;c.fillStyle='rgba(10,20,14,0.85)';c.strokeStyle=col;c.lineWidth=3;c.beginPath();
  for(var k=0;k<6;k++){var a=-Math.PI/2+k*Math.PI/3;c[k?'lineTo':'moveTo'](R*Math.cos(a),R*Math.sin(a))}c.closePath();c.fill();c.stroke();
  c.lineWidth=1.6;c.beginPath();c.moveTo(0,-R*0.5);c.lineTo(R*0.55,R*0.42);c.lineTo(-R*0.55,R*0.42);c.closePath();c.stroke();c.rotate(-rot);
  c.font='700 '+Math.round(R*0.5)+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(String(num),0,R*0.08);c.restore()}
function doomBusy(){var e=document.activeElement;return !!MOD||!!document.getElementById('doomov')||!!(e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))}
var DS=null;
function doomDie2(){try{flush()}catch(x){}if(document.getElementById('doomov'))return;DS={s:0,f:0,last:null,busy:0,done:''};
  var d=document.createElement('div');d.id='doomov';d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Nat 1, make death saves');document.body.appendChild(d);doomPaint()}
function doomPips(n,k){var o='';for(var i=0;i<3;i++)o+='<i class="dsp '+k+(i<n?' on':'')+'"></i>';return o}
function doomPaint(){var d=document.getElementById('doomov');if(!d||!DS)return;var L=DS.last;
  var msg=DS.done==='dead'?'Three failures. The app has died. Your stuff is saved.':DS.done==='up'?'Stable! Back to the adventure.':L==null?'The app has fallen unconscious. Your stuff is saved. Roll 15 or higher to succeed.':
    L===20?'NAT 20! You spring back up.':L===1?'NAT 1. That counts as two failures.':L>=15?'Success.':'Failure.';
  d.innerHTML='<div class="dsbox"><h2>NAT 1</h2><p>'+msg+'</p><div class="dsdie'+(DS.busy?' roll':'')+(L===20?' crit':L===1||L!=null&&L<15?' bad':'')+'" aria-live="polite">'+(L==null?'d20':L)+'</div>'
    +'<div class="dsrow"><span>Successes</span><span class="dspips">'+doomPips(DS.s,'ok')+'</span></div><div class="dsrow"><span>Failures</span><span class="dspips">'+doomPips(DS.f,'no')+'</span></div>'
    +(DS.done?'':'<button class="btn pri" data-act="doomup"'+(DS.busy?' disabled':'')+'>Make a death save</button>')+'</div>'}
function doomRoll(){if(!DS||DS.busy||DS.done)return;DS.busy=1;var t=0,d=document.getElementById('doomov');
  var tick=setInterval(function(){t++;var el=d&&d.querySelector('.dsdie');if(el)el.textContent=1+Math.floor(Math.random()*20);
    if(t>=12){clearInterval(tick);var v=1+Math.floor(Math.random()*20);DS.last=v;DS.busy=0;
      if(v===20)DS.s=3;else if(v===1)DS.f=Math.min(3,DS.f+2);else if(v>=15)DS.s++;else DS.f++;
      if(DS.f>=3)DS.done='dead';else if(DS.s>=3)DS.done='up';doomPaint();
      if(DS.done==='up')setTimeout(function(){var o=document.getElementById('doomov');if(o)o.parentNode.removeChild(o);DS=null},1600);
      if(DS.done==='dead')setTimeout(function(){try{flush()}catch(x){}var C=window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;
        if(A&&A.exitApp){try{A.exitApp()}catch(x){}}var o=document.getElementById('doomov');if(o)o.parentNode.removeChild(o);DS=null},1800)}},70);doomPaint()}
function doomFlash(){if(document.getElementById('doomfl'))return;var f=document.createElement('div');f.id='doomfl';f.setAttribute('aria-hidden','true');document.body.appendChild(f);
  setTimeout(function(){f.className='out'},180);setTimeout(function(){if(f.parentNode)f.parentNode.removeChild(f)},2200)}
/* v1.9 animated themes */
ANIMS['a-koi']={n:6,make:function(A){var a=rnd(0,6.283);return{x:rnd(0,A.w),y:rnd(A.h*0.15,A.h*0.95),a:a,v:rnd(14,26),turn:rnd(-0.25,0.25),ph:rnd(0,6.28),s:rnd(0.8,1.3),col:['#FF8A3D','#FFFFFF','#FF5A36','#F4C542'][Math.floor(rnd(0,4))],fix:1}},
  step:function(A,p,dt){p.turn+=rnd(-0.3,0.3)*dt;p.turn=Math.max(-0.4,Math.min(0.4,p.turn));p.a+=p.turn*dt;p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;
    if(p.x<-40)p.x=A.w+40;if(p.x>A.w+40)p.x=-40;if(p.y<-40)p.y=A.h+40;if(p.y>A.h+40)p.y=-40;return true},
  bg:function(A,c){for(var i=0;i<3;i++){var k=(A.t*0.25+i/3)%1,x=A.w*(0.2+0.3*i),y=A.h*(0.3+0.2*((i*7)%3));c.globalAlpha=0.12*(1-k);c.strokeStyle='#9CE2E8';c.lineWidth=1.2;c.beginPath();c.arc(x,y,10+k*70,0,6.283);c.stroke()}},
  draw:function(A,c,p){var L=22*p.s,W=7*p.s,w=Math.sin(A.t*6+p.ph)*0.35;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=0.55;
    c.fillStyle=p.col;c.beginPath();c.ellipse(0,0,L*0.5,W*0.5,0,0,6.283);c.fill();
    c.save();c.translate(-L*0.45,0);c.rotate(w);c.beginPath();c.moveTo(0,0);c.lineTo(-L*0.35,-W*0.6);c.lineTo(-L*0.28,0);c.lineTo(-L*0.35,W*0.6);c.closePath();c.fill();c.restore();
    if(p.col==='#FFFFFF'){c.fillStyle='#FF5A36';c.beginPath();c.arc(L*0.12,0,W*0.28,0,6.283);c.fill()}c.restore()}};
ANIMS['a-lantern']={n:9,make:function(A){return{x:rnd(A.w*0.05,A.w*0.95),y:A.h+rnd(20,A.h*0.6),vy:-rnd(9,17),ph:rnd(0,6.28),s:rnd(0.7,1.25)}},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.5+p.ph)*6*dt;return p.y>-60},
  bg:function(A,c){softBlob(c,A.w*0.5,A.h*1.05,A.w*0.8,'#FF9A3C',0.08)},
  draw:function(A,c,p){var w=14*p.s,h=19*p.s,f=0.8+0.2*Math.sin(A.t*7+p.ph);softBlob(c,p.x,p.y,w*2.6,'#FFB547',0.22*f);c.globalAlpha=0.85;c.fillStyle='#E8632B';c.beginPath();c.moveTo(p.x-w*0.5,p.y-h*0.5);c.lineTo(p.x+w*0.5,p.y-h*0.5);c.lineTo(p.x+w*0.62,p.y+h*0.5);c.lineTo(p.x-w*0.62,p.y+h*0.5);c.closePath();c.fill();
    c.globalAlpha=0.9*f;c.fillStyle='#FFD27A';c.fillRect(p.x-w*0.22,p.y-h*0.1,w*0.44,h*0.5)}};
ANIMS['a-snow']={n:46,make:function(A){return fall(A,['#FFFFFF','#E4F0FF','#CFE3FF'],12,36,1,3.2)},step:function(A,p,dt){return fallStep(A,p,dt,14)},
  bg:function(A,c){var cols=['#FF6B6B','#8FD694','#FFD27A'];for(var i=0;i<6;i++){var k=0.5+0.5*Math.sin(A.t*(0.6+i*0.13)+i*2);softBlob(c,A.w*(0.08+i*0.17),A.h*0.05,22,cols[i%3],0.18*k)}},
  draw:function(A,c,p){c.globalAlpha=0.85;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill()}};
/* the Goodluck die (v1.83): the Goodluck theme is gone, its die now rolls on every theme, animations on or off */
function doomTick(A,c,s){var R=40;
    if(!s.r&&!s.end){{var fromL=Math.random()<0.5;s.r={t:0,x0:fromL?-R:A.w+R,y0:rnd(A.h*0.2,A.h*0.6),x1:rnd(A.w*0.3,A.w*0.7),y1:rnd(A.h*0.35,A.h*0.65),v:1+Math.floor(Math.random()*20),n:1,nt:0,b:[]}}}
    var r=s.r;if(!r)return;r.t+=0.033;var T=1.6;
    if(r.t<T){var k=r.t/T,e=1-Math.pow(1-k,3),hop=Math.abs(Math.sin(k*Math.PI*3))*(1-k)*60;
      if(r.t-r.nt>0.08){r.nt=r.t;r.n=1+Math.floor(Math.random()*20)}
      doomDie(c,r.x0+(r.x1-r.x0)*e,r.y0+(r.y1-r.y0)*e-hop,R,(1-e)*14,'#F3EBD3',r.n);return}
    var col=r.v===1?'#FF5A4A':r.v===20?'#FFD45C':'#F3EBD3';
    if(r.v===20&&!r.bz){r.bz=1;doomFlash();for(var i=0;i<40;i++)r.b.push({x:r.x1,y:r.y1,vx:rnd(-220,220),vy:rnd(-260,120),l:1,h:rnd(30,60)})}
    r.b=r.b.filter(function(q){q.x+=q.vx*0.033;q.y+=q.vy*0.033;q.vy+=8;q.l-=0.025;c.globalAlpha=Math.max(0,q.l);c.fillStyle='hsl('+q.h+',95%,62%)';c.fillRect(q.x,q.y,4,4);return q.l>0});
    var sh=r.v===1?Math.sin(r.t*60)*Math.max(0,1.2-(r.t-T))*6:0;doomDie(c,r.x1+sh,r.y1,R,0,col,r.v);
    if(r.v===1||r.v===20){c.globalAlpha=Math.min(1,(r.t-T)*3);c.font='700 30px Georgia, serif';c.textAlign='center';c.fillStyle=col;c.fillText(r.v===1?'NAT 1':'NAT 20!',r.x1,r.y1-R-18)}
    if(r.v===1&&r.t>T+1.4&&!r.dead){r.dead=1;doomDie2()}
    var fade=2.4;if(r.t>T+fade){s.r=null;s.end=1}}

var DOOMR={cv:null,c:null,raf:0,tm:0,s:{},t:0,last:0,w:0,h:0};
function doomSched(sec){clearTimeout(DOOMR.tm);DOOMR.tm=setTimeout(doomGo,sec*1000)}
function doomHide(){var D=DOOMR;if(D.raf)cancelAnimationFrame(D.raf);D.raf=0;if(D.cv){D.c.clearRect(0,0,D.w,D.h);D.cv.style.display='none'}}
function doomGo(){var D=DOOMR;if(DB.doom==='off')return;if(document.hidden||doomBusy()){doomSched(8);return}
  if(!D.cv){D.cv=document.createElement('canvas');D.cv.id='doomcv';D.cv.setAttribute('aria-hidden','true');D.c=D.cv.getContext('2d')}
  if(D.cv.parentNode!==document.body||D.cv!==document.body.lastElementChild)document.body.appendChild(D.cv);
  var dpr=Math.min(1.5,window.devicePixelRatio||1);D.w=window.innerWidth;D.h=window.innerHeight;D.cv.width=Math.round(D.w*dpr);D.cv.height=Math.round(D.h*dpr);D.c.setTransform(dpr,0,0,dpr,0,0);
  D.cv.style.display='block';D.s={};D.t=0;D.last=0;if(D.raf)cancelAnimationFrame(D.raf);D.raf=requestAnimationFrame(doomLoop)}
function doomLoop(ts){var D=DOOMR;D.raf=requestAnimationFrame(doomLoop);if(ts-D.last<32)return;var dt=D.last?Math.min(0.05,(ts-D.last)/1000):0.033;D.last=ts;D.t+=dt;
  D.c.clearRect(0,0,D.w,D.h);D.c.globalAlpha=1;doomTick({t:D.t,w:D.w,h:D.h},D.c,D.s);D.c.globalAlpha=1;
  if(D.s.end){doomHide();doomSched(rnd(30,75))}}
document.addEventListener('visibilitychange',function(){if(document.hidden&&DOOMR.raf){doomHide();doomSched(rnd(12,25))}});
doomSched(rnd(12,25));
/* v1.7 animated themes */
ANIMS['a-alch']={n:22,make:function(A){var p=riser(A,['#7FE3C8','#E879C6','#F5C26B','#9C8CFF'],16,44,3,8);p.wob=rnd(8,22);return p},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*1.6+p.ph)*p.wob*dt;if(p.y<A.h*0.15&&Math.random()<0.02)p.pop=1;return p.y>-12&&!p.pop},
  bg:function(A,c){softBlob(c,A.w*0.15,A.h*1.02,A.w*0.5,'#7FE3C8',0.10);softBlob(c,A.w*0.85,A.h*1.05,A.w*0.5,'#E879C6',0.10)},
  draw:function(A,c,p){var a=Math.max(0,Math.min(0.7,p.y/A.h+0.1));c.globalAlpha=a*0.35;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill();c.globalAlpha=a;c.strokeStyle=p.col;c.lineWidth=1.3;c.stroke();
    c.globalAlpha=a*0.8;c.fillStyle='#FFFFFF';c.beginPath();c.arc(p.x-p.r*0.35,p.y-p.r*0.35,p.r*0.22,0,6.283);c.fill()}};
ANIMS['a-firefly']={n:22,make:function(A){return{x:rnd(0,A.w),y:rnd(A.h*0.2,A.h),vx:rnd(-12,12),vy:rnd(-10,10),ph:rnd(0,6.28),sp:rnd(0.8,2),r:rnd(1.6,2.8),fix:1,life:0,max:rnd(8,16)}},
  step:function(A,p,dt){p.life+=dt;p.vx+=rnd(-20,20)*dt;p.vy+=rnd(-20,20)*dt;p.vx=Math.max(-18,Math.min(18,p.vx));p.vy=Math.max(-14,Math.min(14,p.vy));p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life<p.max&&p.x>-20&&p.x<A.w+20&&p.y>-20&&p.y<A.h+20},
  draw:function(A,c,p){var k=p.life/p.max,a=Math.sin(Math.PI*Math.min(1,k))*(0.45+0.55*Math.max(0,Math.sin(A.t*p.sp*3+p.ph)));glowDot(c,p.x,p.y,p.r,'#E8F27A',a*0.9)}};
ANIMS['a-rain']={n:60,fade:0,make:function(A){return{x:rnd(-A.w*0.2,A.w),y:rnd(-A.h,-10),vy:rnd(520,760),l:rnd(10,22),a:rnd(0.15,0.4)}},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=p.vy*0.18*dt;return p.y<A.h+30},
  bg:function(A,c){softBlob(c,A.w*0.85,A.h*0.12,A.w*0.45,'#F0B45A',0.10+0.03*Math.sin(A.t*2.3))},
  draw:function(A,c,p){c.globalAlpha=p.a;c.strokeStyle='#A9C4E8';c.lineWidth=1.1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.l*0.18,p.y-p.l);c.stroke()}};
ANIMS['a-fball']={n:14,make:function(A){var p=riser(A,['#FF9A3C'],30,70,8,13);p.boomAt=rnd(A.h*0.1,A.h*0.7);return p},
  step:function(A,p,dt){if(p.b!=null){p.b+=dt;return p.b<0.9}p.y+=p.vy*dt;p.x+=Math.sin(A.t*2+p.ph)*14*dt;if(p.y<p.boomAt)p.b=0;return p.y>-20},
  draw:function(A,c,p){if(p.b!=null){var k=p.b/0.9,R=p.r*(1+k*5);softBlob(c,p.x,p.y,R*1.6,'#FFB347',(1-k)*0.7);c.globalAlpha=Math.max(0,1-k*1.2);c.font='700 '+Math.round(10+k*10)+'px Georgia, serif';c.textAlign='center';c.fillStyle='#FFE08A';c.fillText(['BOOM','fwoosh','pew','BOOM!'][Math.floor(p.ph)%4],p.x,p.y-R);return}
    var fl=0.8+0.2*Math.sin(A.t*20+p.ph);softBlob(c,p.x,p.y,p.r*3,'#FF7A1A',0.35);c.globalAlpha=0.95;c.fillStyle='#FFD27A';c.beginPath();c.arc(p.x,p.y,p.r*fl,0,6.283);c.fill();
    c.globalAlpha=0.5;c.fillStyle='#FF5A1A';c.beginPath();c.moveTo(p.x-p.r*0.8,p.y);c.quadraticCurveTo(p.x,p.y+p.r*3.2*fl,p.x+p.r*0.8,p.y);c.fill()}};
ANIMS['a-chicken']={n:7,make:function(A){var walk=Math.random()<0.55;return walk?{w:1,x:Math.random()<0.5?-30:A.w+30,y:A.h-rnd(18,60),dir:0,sp:rnd(30,60),ph:rnd(0,6.28),e:Math.random()<0.7?'🐔':'🐓',sz:rnd(20,28)}:{w:0,x:rnd(20,A.w-20),y:rnd(-A.h*0.6,-30),vy:rnd(40,80),rot:rnd(0,6.28),vr:rnd(-2,2),e:Math.random()<0.8?'🐔':'🪶',sz:rnd(18,26)}},
  step:function(A,p,dt){if(p.w){if(!p.dir)p.dir=p.x<0?1:-1;p.x+=p.dir*p.sp*dt;return p.x>-40&&p.x<A.w+40}p.y+=p.vy*dt;p.rot+=p.vr*dt;return p.y<A.h+40},
  draw:function(A,c,p){c.save();c.globalAlpha=0.85;c.translate(p.x,p.y+(p.w?-Math.abs(Math.sin(A.t*8+p.ph))*4:0));if(p.w&&p.dir>0)c.scale(-1,1);if(!p.w)c.rotate(p.rot);
    c.font=Math.round(p.sz)+'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.e,0,0);c.restore()}};
/* v1.8 animated themes */
ANIMS['a-spirit']={n:16,make:function(A){return{x:rnd(0,A.w),y:rnd(A.h*0.2,A.h*1.05),vx:rnd(-8,8),vy:-rnd(6,16),ph:rnd(0,6.28),r:rnd(14,34),life:0,max:rnd(7,13)}},
  step:function(A,p,dt){p.life+=dt;p.x+=(p.vx+Math.sin(A.t*0.7+p.ph)*10)*dt;p.y+=p.vy*dt;return p.life<p.max},
  bg:function(A,c){var k=0.5+0.5*Math.sin(A.t*0.4);softBlob(c,A.w*0.5,A.h*0.32,A.w*0.55,'#7FE8DA',0.05+0.03*k)},
  draw:function(A,c,p){var k=p.life/p.max,a=Math.sin(Math.PI*k)*0.32;softBlob(c,p.x,p.y,p.r,'#9FF5EA',a);glowDot(c,p.x,p.y,1.4,'#E3FFFB',a*1.6)}};
ANIMS['a-moon']={n:26,make:function(A){return fall(A,['#8A7070','#6B5555','#B08A86'],14,34,1,2.4)},step:function(A,p,dt){return fallStep(A,p,dt,16)},
  bg:function(A,c){var k=0.5+0.5*Math.sin(A.t*0.5);softBlob(c,A.w*0.78,A.h*0.13,A.w*0.42,'#FF3B2F',0.10+0.04*k);c.globalAlpha=0.55;c.fillStyle='#C8352B';c.beginPath();c.arc(A.w*0.78,A.h*0.13,Math.min(A.w,A.h)*0.07,0,6.283);c.fill()},
  draw:function(A,c,p){c.globalAlpha=0.45;c.fillStyle=p.col;c.fillRect(p.x,p.y,p.r,p.r)}};
ANIMS['a-tarot']={n:7,make:function(A){return{x:rnd(10,A.w-10),y:rnd(-A.h*0.5,-40),vy:rnd(18,34),rot:rnd(-0.6,0.6),vr:rnd(-0.5,0.5),ph:rnd(0,6.28),s:rnd(0.8,1.15),sym:Math.floor(rnd(0,4))}},
  step:function(A,p,dt){p.y+=p.vy*dt;p.rot+=p.vr*dt;p.x+=Math.sin(A.t*0.8+p.ph)*12*dt;return p.y<A.h+60},
  draw:function(A,c,p){var w=26*p.s,h=42*p.s,fl=Math.cos(A.t*1.2+p.ph);c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.scale(Math.max(0.08,Math.abs(fl)),1);c.globalAlpha=0.38;
    c.fillStyle=fl>0?'#2A2150':'#EFE8D6';c.strokeStyle='#E6C36A';c.lineWidth=1.4;c.beginPath();c.rect(-w/2,-h/2,w,h);c.fill();c.stroke();
    c.strokeStyle='#E6C36A';c.fillStyle='#E6C36A';c.beginPath();if(fl>0){c.arc(0,0,w*0.28,0,6.283);c.stroke();c.beginPath();c.moveTo(0,-h*0.32);c.lineTo(0,h*0.32);c.stroke()}
    else if(p.sym===0){c.arc(0,0,w*0.22,0,6.283);c.fill()}else if(p.sym===1){c.arc(0,0,w*0.24,0.6,5.7);c.stroke()}else if(p.sym===2){c.moveTo(0,-w*0.3);c.lineTo(w*0.26,w*0.2);c.lineTo(-w*0.26,w*0.2);c.closePath();c.stroke()}else{for(var i=0;i<5;i++){var a=-1.571+i*2.513;c[i?'lineTo':'moveTo'](Math.cos(a)*w*0.28,Math.sin(a)*w*0.28)}c.closePath();c.stroke()}
    c.restore()}};
function gearPath(c,x,y,r,teeth,rot){var n=teeth*2;c.beginPath();for(var i=0;i<=n;i++){var a=rot+i*Math.PI/teeth,rr=i%2?r*0.82:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
ANIMS['a-gears']={n:0,bg:function(A,c){var G=[[0.12,0.18,70,12,1],[0.31,0.07,44,8,-1.6],[0.88,0.62,90,16,0.6],[0.7,0.82,52,10,-1],[0.95,0.3,38,8,1.4]];
  G.forEach(function(g){var x=A.w*g[0],y=A.h*g[1];gearPath(c,x,y,g[2],g[3],A.t*0.25*g[4]);c.globalAlpha=0.10;c.fillStyle='#D99A4E';c.fill();c.globalAlpha=0.22;c.strokeStyle='#D99A4E';c.lineWidth=2;c.stroke();
    c.globalAlpha=0.14;c.beginPath();c.arc(x,y,g[2]*0.25,0,6.283);c.fillStyle='#1A1510';c.fill()})}};
ANIMS['a-aurora']={n:14,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),ph:rnd(0,6.28),r:rnd(0.8,1.6),fix:1,life:0,max:rnd(6,12)}},
  step:function(A,p,dt){p.life+=dt;return p.life<p.max},
  bg:function(A,c){for(var b=0;b<3;b++){var col=['#7CF2B4','#5AD8F0','#B48CFF'][b];c.globalAlpha=0.07;c.fillStyle=col;c.beginPath();var y0=A.h*(0.12+b*0.08);c.moveTo(0,y0);
    for(var x=0;x<=A.w;x+=A.w/24){c.lineTo(x,y0+Math.sin(x/A.w*6.283*1.3+A.t*0.35*(b+1)+b)*A.h*0.05)}for(x=A.w;x>=0;x-=A.w/24){c.lineTo(x,y0+A.h*0.14+Math.sin(x/A.w*6.283+A.t*0.3+b*2)*A.h*0.04)}c.closePath();c.fill()}},
  draw:function(A,c,p){var a=Math.sin(Math.PI*p.life/p.max)*0.7;glowDot(c,p.x,p.y,p.r,'#E8F7FF',a)}};
ANIMS['a-lava']={n:8,make:function(A){var hot=Math.random()<0.5;return{x:rnd(A.w*0.05,A.w*0.95),y:hot?A.h+rnd(20,80):-rnd(20,80),vy:hot?-rnd(14,26):rnd(10,20),r:rnd(30,70),ph:rnd(0,6.28),col:hot?'#FF9F43':'#FF4FA3'}},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.5+p.ph)*8*dt;return p.vy<0?p.y>-p.r*2:p.y<A.h+p.r*2},
  draw:function(A,c,p){var s=1+0.12*Math.sin(A.t*1.3+p.ph);c.globalAlpha=0.20;c.fillStyle=p.col;c.beginPath();c.ellipse(p.x,p.y,p.r*s,p.r/s*1.15,0,0,6.283);c.fill();softBlob(c,p.x,p.y,p.r*1.6,p.col,0.10)}};
