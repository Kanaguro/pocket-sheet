/* ---------- v1.10 animated themes ---------- */
/* Holo Foil: a slow rainbow sheen sweeps across the page, a few foil sparkles */
ANIMS['a-holo']={n:10,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),ph:rnd(0,6.28),sp:rnd(0.5,1.2),r:rnd(3,6),h:rnd(0,360),fix:1}},
  step:function(A,p,dt){p.h=(p.h+40*dt)%360;return true},
  bg:function(A,c){var k=(A.t*0.06)%1.6-0.3,x=A.w*k*1.4,g=c.createLinearGradient(x-A.w*0.5,0,x+A.w*0.5,A.h*0.6);
    var cols=['rgba(255,143,216,0)','rgba(255,143,216,.16)','rgba(255,228,143,.16)','rgba(143,255,196,.16)','rgba(143,216,255,.16)','rgba(201,182,255,.16)','rgba(201,182,255,0)'];
    cols.forEach(function(col,i){g.addColorStop(i/(cols.length-1),col)});c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,A.w,A.h)},
  draw:function(A,c,p){var a=Math.max(0,Math.sin(A.t*p.sp+p.ph));if(a<0.05)return;c.globalAlpha=a*0.7;c.strokeStyle='hsl('+p.h+',90%,75%)';c.lineWidth=1.3;var r=p.r*a;
    c.beginPath();c.moveTo(p.x-r,p.y);c.lineTo(p.x+r,p.y);c.moveTo(p.x,p.y-r);c.lineTo(p.x,p.y+r);c.stroke()}};
/* Stained Glass: a leaded lattice of jewel panes; light passes over them in a slow wave */
ANIMS['a-glass']={n:0,
  bg:function(A,c){var S=ANIM.S,W=46,H=64,cols=['232,94,120','242,193,78','94,200,232','120,210,110','168,110,232'];
    if(!S.p||S.w!==A.w||S.h!==A.h){S.w=A.w;S.h=A.h;S.p=[];for(var y=-H/2,r=0;y<A.h+H;y+=H/2,r++)for(var x=(r%2?W/2:0)-W/2;x<A.w+W;x+=W)S.p.push([x,y,cols[Math.floor(Math.random()*cols.length)],Math.random()*6.28])}
    var t=A.t;c.lineWidth=3;c.strokeStyle='rgba(5,3,6,.9)';
    S.p.forEach(function(q){var x=q[0],y=q[1],w=0.5+0.5*Math.sin(t*0.5-(x+y)*0.006+q[3]*0.3),a=0.06+0.16*w*w;
      c.globalAlpha=1;c.fillStyle='rgba('+q[2]+','+a.toFixed(3)+')';c.beginPath();c.moveTo(x,y-H/2);c.lineTo(x+W/2,y);c.lineTo(x,y+H/2);c.lineTo(x-W/2,y);c.closePath();c.fill();c.stroke()})}};
/* VHS Tape: a tracking band rolls down the screen, now and then a static burst; PLAY in the corner */
ANIMS['a-vhs']={n:14,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),w:rnd(10,60),l:rnd(0.1,0.5),fix:1}},
  step:function(A,p,dt){p.l-=dt;return p.l>0},
  bg:function(A,c){var s=ANIM.S,y=((A.t*40)%(A.h+120))-60;c.globalAlpha=1;var g=c.createLinearGradient(0,y-30,0,y+30);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,y-30,A.w,60);
    c.font='26px VT323, monospace';c.textAlign='left';c.fillStyle='#EDEDF5';c.globalAlpha=0.55*(Math.floor(A.t*1.2)%2?1:0.4);c.fillText('PLAY \u25B6',14,A.h-22);
    var sec=Math.floor(A.t),hh='0'+Math.floor(sec/3600)%10,mm=('0'+Math.floor(sec/60)%60).slice(-2),ss=('0'+sec%60).slice(-2);c.textAlign='right';c.globalAlpha=0.45;c.fillText('SP '+hh+':'+mm+':'+ss,A.w-14,A.h-22)},
  draw:function(A,c,p){if(ANIM.calm)return;c.globalAlpha=0.18;c.fillStyle=Math.random()<0.5?'#FFFFFF':'#9FA0B8';c.fillRect(p.x,p.y,p.w,1)}};
/* Gelatinous Cube: bubbles rise through the jelly, and stuff it ate floats by */
function cubeThing(c,k,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineWidth=2;
  if(k===0){c.fillStyle='#E8B23A';c.strokeStyle='#9A6E10';c.beginPath();c.arc(0,0,7,0,6.283);c.fill();c.stroke();c.beginPath();c.moveTo(-2,-3);c.lineTo(2,-3);c.stroke()}
  else if(k===1){c.fillStyle='#F4EEDC';c.strokeStyle='#A89C80';c.beginPath();c.rect(-10,-2.5,20,5);c.fill();c.stroke();[[-11,-3],[-11,3],[11,-3],[11,3]].forEach(function(q){c.beginPath();c.arc(q[0],q[1],3.4,0,6.283);c.fill();c.stroke()})}
  else if(k===2){c.strokeStyle='#7E8A94';c.fillStyle='#C9D3DB';c.beginPath();c.moveTo(0,-16);c.lineTo(3,-12);c.lineTo(3,6);c.lineTo(-3,6);c.lineTo(-3,-12);c.closePath();c.fill();c.stroke();c.fillStyle='#8A5A2B';c.fillRect(-7,6,14,3);c.fillRect(-1.5,9,3,7)}
  else{c.fillStyle='#F4EEDC';c.strokeStyle='#A89C80';c.beginPath();c.arc(0,-2,8,0,6.283);c.fill();c.stroke();c.fillRect(-5,4,10,5);c.strokeRect(-5,4,10,5);c.fillStyle='#3A3428';c.beginPath();c.arc(-3,-2,2,0,6.283);c.arc(3,-2,2,0,6.283);c.fill()}
  c.restore()}
ANIMS['a-cube']={n:22,make:function(A){var t=Math.random()<0.18;return{t:t,k:Math.floor(rnd(0,4)),x:rnd(0,A.w),y:A.h+rnd(10,A.h*0.5),vy:-(t?rnd(5,10):rnd(12,30)),r:rnd(2,6),ph:rnd(0,6.28),rot:rnd(0,6.28),vr:rnd(-0.4,0.4),s:rnd(0.9,1.3)}},
  step:function(A,p,dt){p.y+=p.vy*dt;p.x+=Math.sin(A.t*0.8+p.ph)*(p.t?5:9)*dt;p.rot+=p.vr*dt;return p.y>-30},
  bg:function(A,c){softBlob(c,A.w*0.5,A.h*(0.55+0.03*Math.sin(A.t*0.7)),Math.max(A.w,A.h)*0.7,'#9BE36A',0.14+0.04*Math.sin(A.t*1.1))},
  draw:function(A,c,p){if(p.t){c.globalAlpha=0.55;cubeThing(c,p.k,p.x,p.y,p.s,p.rot);return}
    c.globalAlpha=0.5;c.strokeStyle='#5FA63A';c.lineWidth=1.2;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.stroke();c.globalAlpha=0.6;c.fillStyle='#FFFFFF';c.beginPath();c.arc(p.x-p.r*0.35,p.y-p.r*0.35,p.r*0.25,0,6.283);c.fill()}};
/* Fog of War: grey fog banks drift across the battle map */
ANIMS['a-fog']={n:9,make:function(A){var l=Math.random()<0.5;return{x:l?-A.w*0.4:A.w*1.4,y:rnd(0,A.h),vx:(l?1:-1)*rnd(6,14),r:rnd(A.w*0.35,A.w*0.7),a:rnd(0.10,0.2),fix:1}},
  step:function(A,p,dt){p.x+=p.vx*dt;return p.x>-A.w*0.6&&p.x<A.w*1.6},
  bg:function(A,c){var s=ANIM.S;if(!s.f){s.f=[];for(var i=0;i<7;i++)s.f.push({x:rnd(0,A.w),y:rnd(0,A.h),r:rnd(A.w*0.4,A.w*0.8),vx:rnd(-8,8),a:rnd(0.10,0.2)})}
    s.f.forEach(function(f){f.x+=f.vx*0.033;if(f.x<-f.r)f.x=A.w+f.r;if(f.x>A.w+f.r)f.x=-f.r;softBlob(c,f.x,f.y,f.r,'#B9BFB0',f.a)})},
  draw:function(A,c,p){softBlob(c,p.x,p.y,p.r,'#9CA393',p.a*0.5)}};
/* Dragon Scale: a glint slides across the scales, now and then a sparkle */
ANIMS['a-scale']={n:6,make:function(A){return{x:rnd(0,A.w),y:rnd(0,A.h),ph:rnd(0,6.28),sp:rnd(0.4,0.9),fix:1}},
  step:function(A,p,dt){return true},
  bg:function(A,c){var k=((A.t*0.08)%1.5)-0.25,x=A.w*k,y=A.h*k;softBlob(c,x,y,Math.max(A.w,A.h)*0.35,'#FFFFFF',0.5);softBlob(c,x,y,Math.max(A.w,A.h)*0.6,'#9FE0D8',0.18)},
  draw:function(A,c,p){var a=Math.pow(Math.max(0,Math.sin(A.t*p.sp+p.ph)),6);if(a<0.05)return;c.globalAlpha=a*0.8;c.strokeStyle='#1D6B66';c.lineWidth=1.2;var r=5*a+2;
    c.beginPath();c.moveTo(p.x-r,p.y);c.lineTo(p.x+r,p.y);c.moveTo(p.x,p.y-r);c.lineTo(p.x,p.y+r);c.stroke()}};
