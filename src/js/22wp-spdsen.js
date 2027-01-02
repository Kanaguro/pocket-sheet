/* ---------- v1.15: tap Speed or Senses on the Basic tab for the full list ---------- */
function spdSrc(k){var best=0,src='';fxSrc().forEach(function(t){var v=0;if(t.cb&&t.cb[k]!=null)v=N(t.cb[k]);else if((S.items||[]).indexOf(t)>=0)v=spdTxt(t,k,1);if(v>best){best=v;src=t.n||'Item'}});
  (S.feats||[]).forEach(function(f){if(f.hid||(f.cb&&f.cb[k]!=null))return;var v=spdTxt(f,k,0);if(v>best){best=v;src=f.n}});return{v:best,src:src}}
function spdRows(){var base=N(S.speed),rows=[['Base speed',base,'from your species or what you typed']],sum=base;
  fxSrc().forEach(function(t){var v=t.cb&&t.cb.speed!=null?N(t.cb.speed):0;if(v){rows.push([t.n||'Item',v,'']);sum+=v}});
  (S.feats||[]).forEach(function(f){if(!f||f.hid||N(f.cx)||(S.hid&&S.hid[f.n]))return;var v=ftSpdOne(f);if(v){rows.push([f.n,v,'']);sum+=v}});
  var ap=armorSpdPen();if(ap){rows.push([ap.n,-10,'heavy armor, needs Strength '+ap.st]);sum-=10}
  var tot=N(S.speed)+itemB('speed');if(tot!==sum)rows.push(['Other bonuses',tot-sum,'']);return{rows:rows,tot:tot}}
function cleanN(n){return String(n||'').replace(/\s*\((?:[^()]*|\([^()]*\))*\)\s*$/,'')}
function spdSenHTML(){var k=IE.it.k,h='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+(k==='spd'?'Speeds':'Senses')+'"><div class="sh-h"><h3>'+(k==='spd'?'Speeds':'Senses')+'</h3><button class="btn" data-act="ssclose">Close</button></div>';
  if(k==='spd'){var r=spdRows();
    h+='<div class="sslist"><div class="ssrow big"><span>Walking</span><b>'+r.tot+' ft.</b></div>'+r.rows.map(function(x){return '<div class="ssrow sub"><span>'+esc(cleanN(x[0]))+(x[2]?' <small>'+esc(x[2])+'</small>':'')+'</span><b>'+(x===r.rows[0]?'':(x[1]>=0?'+':'−'))+Math.abs(x[1])+' ft.</b></div>'}).join('');
    [['fly','Flying'],['swim','Swimming'],['climb','Climbing']].forEach(function(q){var s=spdSrc(q[0]);h+='<div class="ssrow big"><span>'+q[1]+(s.v?' <small>'+esc(cleanN(s.src))+'</small>':'')+'</span><b>'+(s.v?s.v+' ft.':'none')+'</b></div>'});
    h+='</div>';var note=[];if(S.conds&&(S.conds.Grappled||S.conds.Restrained))note.push('Grappled or Restrained: your speed is 0 right now.');if(N(S.exh))note.push('Exhaustion '+N(S.exh)+(S.ed==='2024'?': −'+(5*N(S.exh))+' ft. to your speed (2024 rules).':': level 2+ halves your speed, level 5 makes it 0 (2014 rules).'));
    if(note.length)h+='<p class="hint">'+esc(note.join(' '))+'</p>';
    h+='<p class="hint">Without a swimming or climbing speed, swimming and climbing cost 1 extra foot per foot.</p>'}
  else{var sk=function(n){var i=-1;SKILLS.forEach(function(s,j){if(s[0]===n)i=j});return i<0?0:skillB(i)};
    var pp=10+skillB(PERC)+N(S.ppMisc)+itemB('pp');
    h+='<div class="sslist"><div class="ssrow big"><span>Passive Perception</span><b>'+pp+'</b></div><div class="ssrow big"><span>Passive Investigation</span><b>'+(10+sk('Investigation'))+'</b></div><div class="ssrow big"><span>Passive Insight</span><b>'+(10+sk('Insight'))+'</b></div>';
    var A={};try{A=defAuto().sen}catch(x){}var hid=(S.def&&S.def.hide)||[],L=Object.keys(A).filter(function(w){return hid.indexOf('sen:'+w)<0});
    var own=(S.def&&S.def.sen)||[];
    if(!L.length&&!own.length)h+='<div class="ssrow"><span>Special senses</span><b>none</b></div>';
    L.forEach(function(w){h+='<div class="ssrow big"><span>'+esc((w.charAt(0).toUpperCase()+w.slice(1)).replace(/\s*\d+\s*ft$/i,''))+' <small>'+esc(A[w])+'</small></span><b>'+esc((w.match(/(\d+) ft/)||['',''])[1])+' ft.</b></div>'});
    own.forEach(function(w){h+='<div class="ssrow big"><span>'+esc(w)+' <small>added by you</small></span><b></b></div>'});
    h+='</div><p class="hint">Add or hide senses in Defenses on the Basic tab.</p>'}
  return h+'</div>'}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='spdsen'?spdSenHTML():_ie()}})();
document.addEventListener('click',function(e){if(!S||MOD)return;var t=e.target.closest&&e.target.closest('.otile');if(!t)return;
  var k=t.querySelector('[data-c="speedt"]')?'spd':t.querySelector('[data-c="pass"]')?'sen':'';if(!k)return;e.stopPropagation();IE={kind:'spdsen',i:-1,it:{k:k}};MOD='ie';paintModal()},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="ssclose"]');if(!b)return;e.stopPropagation();IE=null;MOD=null;paintModal()},true);
