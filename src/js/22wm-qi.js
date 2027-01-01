/* ---------- v1.14: Qi pills + Qi saturation (Yun'lian) ----------
   Eating the same grade again and again stops working: from the first number on you get half the Exp,
   from the second number on you get none. Counts are per character (S.qi), one per pill eaten, failed checks included (King). */
var QIG=[['4th','4th Grade',10,20,150],['3rd','3rd Grade',10,15,400],['2nd','2nd Grade',8,15,1000],['1st','1st Grade',5,10,2500],
  ['heavenly','Heavenly Grade',3,8,5000],['immortal','Immortal Grade',1,3,7500],['celestial','Celestial Grade',1,3,0],['sovereign','Sovereign Grade',1,3,0],['dao','Dao Grade',0,2,0]];
function qiGrade(t){var n=String(t&&t.n||'');if(!/\bqi\s*pill/i.test(n))return null;
  var m=n.match(/\b(4th|3rd|2nd|1st|heavenly|immortal|celestial|sovereign|dao)\b/i);if(!m)return null;var k=m[1].toLowerCase();
  return QIG.filter(function(g){return g[0]===k})[0]||null}
function qiExpOf(t,g){var n=String(t.n||''),m=n.match(/\((\d[\d,]*)\s*exp\)/i);if(m)return N(m[1].replace(/,/g,''));
  var x=spdTxtOf(t,1);m=x.match(/exp\s*gain:?\s*(\d[\d,]*)/i);if(m)return N(m[1].replace(/,/g,''));return g[4]}
var QIDC={'4th':[10,15],'3rd':[13,18],'2nd':[16,21],'1st':[18,23],heavenly:[20,25],immortal:[25,30]};
function qiDC(t){var x=spdTxtOf(t,1),a=x.match(/(?:^|\n)\s*DC:?\s*(\d+)/i),b=x.match(/forced consumption DC:?\s*(\d+)/i),g=qiGrade(t),d=g&&QIDC[g[0]]||[0,0];return{dc:a?N(a[1]):d[0],fdc:b?N(b[1]):d[1]}}
function qiCount(k){S.qi=S.qi||{};return N(S.qi[k])}
/* the Nth pill of a grade: N >= hi gives nothing, N >= lo gives half (Dao: only the first one works) */
function qiGain(g,exp){var nth=qiCount(g[0])+1;if(nth>=g[3])return{nth:nth,x:0,why:'saturated'};if(g[2]&&nth>=g[2])return{nth:nth,x:Math.floor(exp/2),why:'half'};return{nth:nth,x:exp,why:'full'}}
/* "+N to Qi pill checks" on equipped items (not the ones that only last some hours) */
function qiCheckB(){var v=0,src=[];(S.items||[]).forEach(function(t){if(!t||!itActive(t))return;var x=spdTxtOf(t,1);
    x.split(/\n|(?<=\.)\s+/).forEach(function(z){var m=z.match(/\+(\d+) to qi pill checks?(?![^.]*\bfor \d+ hours)/i);if(m){v+=N(m[1]);src.push(t.n)}})});
  return{v:v,src:src}}
function qiSatText(g){return g[0]==='dao'?'only the first one works':'half Exp from the '+qiOrd(g[2])+' pill, none from the '+qiOrd(g[3])}
function qiOrd(n){n=N(n);var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function qiHTML(){var t=S.items[IE.i],g=qiGrade(t);if(!t||!g){IE=null;return ''}var it=IE.it,exp=N(it.exp),r=qiGain(g,exp),dc=qiDC(t),cb=qiCheckB();
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Take a Qi pill"><div class="sh-h"><h3>'+esc(t.n)+'</h3><button class="btn" data-act="qino">Cancel</button></div>';
  h+='<p>You have taken <b>'+qiCount(g[0])+'</b> '+esc(g[1])+' pill'+(qiCount(g[0])===1?'':'s')+'. Qi saturation: '+qiSatText(g)+'.</p>';
  h+=qiInp('Exp from this pill','exp',{t:'num'});
  h+='<p class="bigx">This pill: <b>'+(r.x?'+'+r.x+' Exp':'no Exp')+'</b>'+(r.why==='half'?' (half, Qi saturation)':r.why==='saturated'?' (Qi saturation: your body can\'t take more of this grade)':'')+'</p>';
  if(dc.dc||dc.fdc)h+='<p class="hint">Roll your Qi pill check'+(dc.dc?' (DC '+dc.dc+(dc.fdc?', forced consumption DC '+dc.fdc:'')+')':'')+(cb.v?'. Your items give +'+cb.v+' ('+esc(cb.src.join(', '))+')':'')+'.</p>';
  else if(cb.v)h+='<p class="hint">Your items give +'+cb.v+' to Qi pill checks ('+esc(cb.src.join(', '))+').</p>';
  h+='<div class="sh-f"><div class="btns"><button class="btn" data-act="qifail">Failed the check</button><button class="btn pri" data-act="qigo">Passed, take it</button></div></div>';
  h+='<h4>Qi saturation so far</h4><div class="grid2">'+QIG.map(function(q){return '<div class="fld"><span>'+esc(q[1])+'</span><div class="line"><button class="btn sm" data-act="qiadj" data-v="'+q[0]+':-1" aria-label="One less">−</button><b style="min-width:2em;text-align:center">'+qiCount(q[0])+'</b><button class="btn sm" data-act="qiadj" data-v="'+q[0]+':1" aria-label="One more">+</button></div></div>'}).join('')+'</div>';
  h+='<p class="hint">Use − and + to fix the counts for pills you ate before the app kept track.</p></div>';return h}
function qiInp(l,k,o){return '<label class="fld"><span>'+esc(l)+'</span><input data-x="'+k+'" type="'+(o&&o.t==='num'?'number':'text')+'" inputmode="numeric" value="'+esc(String(IE.it[k]==null?'':IE.it[k]))+'" data-r="1"></label>'}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='qi'?qiHTML():_ie()}})();
/* after eating: how many more of this grade before half Exp / no Exp */
function qiGname(k){var g=QIG.filter(function(x){return x[0]===k})[0];return g?g[1]:''}
function qiLeft(k){var g=QIG.filter(function(x){return x[0]===k})[0],c=qiCount(k);
  if(g[2]&&c<g[2]-1){var n=g[2]-1-c;return n+' remaining before half Exp'}
  if(c<g[3]-1){var m=g[3]-1-c;return m+' remaining before no Exp'}
  return 'saturated, no more Exp from '+g[1]+' pills'}
function qiUse(t){t.q=N(t.q)-1;if(t.q<=0){var i=S.items.indexOf(t);if(i>=0)S.items.splice(i,1)}}
function qiTake(pass){var t=S.items[IE.i],g=qiGrade(t);if(!t||!g)return;var exp=N(IE.it.exp),r=qiGain(g,exp);
  qiUse(t);var msg;
  S.qi[g[0]]=qiCount(g[0])+1;
  if(pass){S.xp=N(S.xp)+r.x;msg=r.x?'+'+r.x+' Exp'+(r.why==='half'?' (half, Qi saturation)':''):'No Exp, Qi saturation'}
  else msg='The pill is used up, no Exp (it still counts for Qi saturation)';
  IE=null;MOD=null;GD=null;touch0();qiSnap();paintModal();render();show(g[1]+' Qi pill taken',qiLeft(g[0]),pass?(r.x?'+'+r.x+' Exp':'no Exp'):'failed, no Exp')}
(function(){var _g=gdetHTML;gdetHTML=function(){var h=_g();if(!GD||GD.i==null)return h;var t=S.items[GD.i];if(!qiGrade(t)||N(t.q)<1)return h;
  var btn='<button class="btn pri" data-act="qiopen" data-i="'+GD.i+'">Take this pill</button>';
  return h.indexOf('<div class="btns" style="margin-top:10px">')>=0?h.replace('<div class="btns" style="margin-top:10px">','<div class="btns" style="margin-top:10px">'+btn):h.replace(/<\/div>\s*$/,'<div class="btns">'+btn+'</div></div>')}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;var a=b.dataset.act;
  if(a==='qiopen'){e.stopPropagation();var i=+b.dataset.i,t=S.items[i],g=qiGrade(t);if(!g)return;IE={kind:'qi',i:i,it:{exp:qiExpOf(t,g)}};MOD='ie';paintModal();return}
  if(a==='qino'){e.stopPropagation();IE=null;MOD=null;paintModal();return}
  if(a==='qigo'){e.stopPropagation();qiTake(true);return}
  if(a==='qifail'){e.stopPropagation();qiTake(false);return}
  if(a==='qiadj'){e.stopPropagation();var v=String(b.dataset.v).split(':');S.qi=S.qi||{};S.qi[v[0]]=Math.max(0,qiCount(v[0])+N(v[1]));touch0();paintModal();return}},true);
/* Any item named "... qi pill ..." whose quantity goes down counts as eaten (King), and a message says how many
   are left before half / no Exp. Checked 1.2 s after the last change, so typing in the Qty box counts once.
   Deleting the item or raising the quantity doesn't count. Exp only comes from Take this pill (pass/fail is known there). */
var QISN={id:null,m:{}},QIT=0;
function qiKey(t,i){return t.id?String(t.id):'n:'+String(t.n||'')+':'+i}
function qiMap(){var m={};(S.items||[]).forEach(function(t,i){var g=qiGrade(t);if(g)m[qiKey(t,i)]={q:N(t.q),g:g[0],n:t.n}});return m}
function qiSnap(){if(!S)return;QISN={id:S.id,m:qiMap()}}
function qiDiff(){if(!S)return;if(QISN.id!==S.id){qiSnap();return}var now=qiMap(),old=QISN.m,msg=[];
  Object.keys(old).forEach(function(k){var a=old[k],b=now[k];if(!b)return;var d=a.q-b.q;if(d<=0)return;
    S.qi=S.qi||{};S.qi[a.g]=qiCount(a.g)+d;msg.push([d,a.g])});
  QISN={id:S.id,m:now};if(!msg.length)return;touch0();
  var last=msg[msg.length-1];show(qiGname(last[1])+' Qi pill taken'+(last[0]>1?' (x'+last[0]+')':''),qiLeft(last[1]),'');if(MOD==='ie'&&IE&&IE.kind==='qi')paintModal()}
function touch0(){clearTimeout(saveT);saveT=setTimeout(flush,250)}
(function(){var _t=touch;touch=function(){_t();clearTimeout(QIT);QIT=setTimeout(qiDiff,1200)}})();
(function(){var _r=render;render=function(k){_r(k);if(S&&QISN.id!==S.id)qiSnap()}})();
