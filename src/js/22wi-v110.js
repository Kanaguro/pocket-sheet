/* ---------- v1.10: auto-attune on equip, item uses from text, costly spell materials, 2014 <-> 2024 swap for feats, gear and species ---------- */

/* 1. Equipping an item that needs attunement attunes it (if a slot is free); unequipping ends it */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="tog"]');if(!b||!S)return;var m=/^items\.(\d+)\.eq$/.exec(b.dataset.p||'');if(!m)return;
  var t=S.items[+m[1]];if(!t||!itNeedsAtt(t))return;e.stopPropagation();
  if(N(t.eq)){t.eq=0;if(N(t.att)){t.att=0;show(t.n||'Item','Unequipped','Attunement ended')}}
  else{t.eq=1;if(!N(t.att)){if(attCount()>=3)show(t.n||'Item','Equipped','Not attuned: you already have 3 attuned items','n1');else{t.att=1;show(t.n||'Item','Equipped and attuned','')}}}
  touch();render();if(MOD)paintModal()},true);

/* 2. Items with uses or charges in their text get a counter in Resources (Pearl of Power, Wand of Secrets...) */
var NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,twenty:20};
function itUsesFromText(x){x=String(x||'');var m=x.match(/has (\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty) charges?/i),o=null;
  if(m){var mx=/^\d+$/.test(m[1])?+m[1]:NUMW[m[1].toLowerCase()];o={mx:mx,rc:'none',rca:'',cca:1};
    var r=x.match(/regains? (all(?: of its)?|\d+d\d+(?:\s*[+-]\s*\d+)?|\d+|one|two|three) (?:expended )?charges?(?: daily)?(?: at dawn| each dawn| at the next dawn)?/i);
    if(r){o.rc=/dawn/i.test(r[0])||/daily/i.test(r[0])?'dawn':'long';var a=r[1].toLowerCase();o.rca=/^all/.test(a)?'':(NUMW[a]?String(NUMW[a]):a.replace(/\s+/g,''))}
    else if(/charges?[^.]*(?:dawn|daily)/i.test(x))o.rc='dawn';
    return o}
  if(/(?:can't|cannot) (?:be used|use (?:it|this property|this feature)) again until (?:the )?next dawn|once per day|1\/day/i.test(x))return{mx:1,rc:'dawn',rca:'',cca:1,lbl:'uses'};
  if(/(?:can't|cannot) (?:be used|use (?:it|this property)) again until you finish a short or long rest/i.test(x))return{mx:1,rc:'sl',rca:'',cca:1,lbl:'uses'};
  if(/(?:can't|cannot) (?:be used|use (?:it|this property)) again until you finish a long rest/i.test(x))return{mx:1,rc:'long',rca:'',cca:1,lbl:'uses'};
  return null}
function itAutoUses(c){if(c!==S)return;(c.items||[]).forEach(function(t){if(t.chp||(t.ch&&N(t.ch.mx)))return;t.chp=1;var o=itUsesFromText(spdTxtOf(t,1));if(o)t.ch=o})}
(function(){var _rd=resDefs;resDefs=function(c){itAutoUses(c);var d=_rd(c);
  d.forEach(function(r){var m=/^it:([^:]+):ch$/.exec(r.k||'');if(!m)return;var t=(c.items||[]).filter(function(x){return x.id===m[1]})[0];if(t&&t.ch&&t.ch.lbl)r.n=(t.n||'Item')+' '+t.ch.lbl});return d}})();

/* 3. Costly material components: use the item from your gear, or pay the gold; non-consumed ones only need to be owned */
function spMat(s){var co=String(s&&s.co||''),m=co.match(/M\s*\(([^)]*)\)/i);if(!m)return null;var t=m[1],w=t.match(/worth (?:at least )?([\d,]+)\+?\s*(gp|sp|cp|pp)/i);if(!w)return null;
  var cp=N(w[1].replace(/,/g,''))*{cp:1,sp:10,gp:100,pp:1000}[w[2].toLowerCase()];
  var what=t.slice(0,t.toLowerCase().indexOf('worth')).replace(/^\s*(?:a|an|the|some)\s+/i,'').replace(/[,;:]?\s*$/,'').trim();
  var key=what.split(/\s+(?:of|and|or|with)\s+/)[0].replace(/\b(?:a|an|the|powdered|crushed|jeweled|ornate|ruby|small|large|fine|gilded)\b/gi,'').trim().split(/\s+/).pop()||what;
  key=key.toLowerCase().replace(/(ies)$/,'y').replace(/([^s])s$/,'$1');
  return{txt:t.trim(),what:what||key,key:key,cp:cp,gp:cp/100,use:/consum/i.test(t)}}
function matItem(m){var k=m.key,re=new RegExp('\\b'+k.replace(/[^a-z0-9]/g,'')+'(?:s|es)?\\b','i');return(S.items||[]).filter(function(t){var n=String(t.n||''),e=eGet(S,itemRefOf(t));return N(t.q)>0&&re.test(n)&&!/\bof\b/i.test(n)&&!(e&&e.k==='m')})[0]||null}
function castFree(cl){if(N(S.sp.used[cl-1])<slotMax(cl))return true;var pc=S.sp.type==='auto'?autoSlots().pact:null;return !!(pc&&pc.lvl>=cl&&N(S.sp.pact.used)<pc.n)}
var MATOK=null;
function matHTML(){var t=IE.it,m=t.m,it=matItem(m),gp=Math.floor(totalCp()/100);
  var h='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(t.n)+' material"><div class="sh-h"><h3>'+esc(t.n)+'</h3><button class="btn" data-act="matno">Cancel</button></div>'
    +'<p>This spell needs <b>'+esc(m.txt)+'</b>.</p>';
  if(m.use)h+='<p class="hint">You don\'t have one in your gear, and you have '+gp+' gp, so you can\'t pay '+m.gp+' gp for it either.</p><div class="sh-f"><button class="btn" data-act="matgo" data-how="none">Cast anyway</button></div>';
  else h+='<p class="hint">It isn\'t used up, but you need to have it, and there isn\'t one in your gear.</p><div class="sh-f">'+(gp>=m.gp?'<button class="btn pri" data-act="matgo" data-how="buy">Buy it (−'+m.gp+' gp) and cast</button>':'')+'<button class="btn" data-act="matgo" data-how="none">Cast anyway</button></div>';
  return h+'</div>'}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='mat'?matHTML():_ie()}})();
function matCast(nm,cl,how){var s=findSpell(nm,S.ed),m=spMat(s),msg='';
  if(m){var it=matItem(m);
    if(how==='buy'){pay(m.cp);S.items.push({n:m.what.charAt(0).toUpperCase()+m.what.slice(1),q:1,w:0,eq:0,by:'user',note:'Bought for '+nm});msg='Bought '+m.what+' (−'+m.gp+' gp)'}
    else if(m.use&&it){it.q=N(it.q)-1;if(it.q<=0)S.items.splice(S.items.indexOf(it),1);msg='Used '+(it.n||m.what)}
    else if(m.use&&how!=='none'&&pay(m.cp))msg='Paid '+m.gp+' gp for '+m.what}
  MATOK=nm;act({dataset:{act:'cast',lv:String(cl),n:nm}});MATOK=null;if(msg)show(nm,msg,'')}
/* runs before the normal Cast: only steps in when the spell has a costly component and a slot is free */
function matCheck(nm,cl){if(!nm||MATOK===nm||!castFree(cl))return false;var s=findSpell(nm,S.ed),m=spMat(s);if(!m)return false;var it=matItem(m);
  if(m.use){if(it||totalCp()>=m.cp){matCast(nm,cl,'auto');return true}}
  else if(it)return false;
  IE={kind:'mat',i:-1,it:{n:nm,cl:cl,m:m},back:MOD};MOD='ie';paintModal();return true}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;var a=b.dataset.act;
  if(a==='cast'||a==='castd'){var nm=b.dataset.n||(a==='castd'&&SD?SD.n:''),cl=+b.dataset.lv;if(matCheck(nm,cl)){e.stopPropagation();if(a==='castd'&&MOD!=='ie')paintModal()}return}
  if(a==='matno'){e.stopPropagation();var bk=IE&&IE.back;IE=null;MOD=bk&&bk!=='ie'?bk:null;paintModal();return}
  if(a==='matgo'){e.stopPropagation();var t=IE.it,bk2=IE.back;IE=null;MOD=bk2&&bk2!=='ie'?bk2:null;matCast(t.n,t.cl,b.dataset.how);paintModal();return}},true);
/* the Cast button on spell rows carries the spell name */
(function(){var _r=spRowC;spRowC=function(s,i,g,has){return _r(s,i,g,has).replace('data-act="cast" data-lv="'+g+'"','data-act="cast" data-lv="'+g+'" data-n="'+esc(s.n)+'"')}})();
/* show the cost on the spell's info */
(function(){var _h=spdHTML;spdHTML=function(){var h=_h(),s=SD&&findSpell(SD.n,S.ed),m=spMat(s);if(!m)return h;var it=matItem(m);
  var note='<p class="hint matn">Material: '+esc(m.txt)+'. '+(it?'You have '+esc(it.n)+(m.use?' (used up when you cast).':'.'):(m.use?'Casting takes '+m.gp+' gp if you don\'t have it in your gear.':'You don\'t have it in your gear yet.'))+'</p>';
  return h.replace('<h4>Cast</h4>',note+'<h4>Cast</h4>')}})();

/* 4. Switch a feat, item or species between its 2014 and 2024 version */
function ftTwin(f){var m=/^Feat:\s*(.+?)((?:\s*\([^()]*\))*)\s*$/.exec(String(f&&f.n||''));if(!m||f.boon)return null;var nm=m[1].trim(),tags=m[2]||'',ym=/\((2014|2024)\)/.exec(tags),cur=ym?ym[1]:(f.fy||'');
  function find(y){var D=srd(y),hit=null;Object.keys(D.FT||{}).forEach(function(k){var x=D.FT[k];if(!hit&&x&&!x.boon&&String(x.n||'').toLowerCase()===nm.toLowerCase())hit=x});return hit}
  if(!cur){var a=find('2014'),b=find('2024');cur=a&&a.d===f.d?'2014':b&&b.d===f.d?'2024':(S.ed||'2024')}
  var oy=oth(cur),ft=find(oy);return ft?{nm:nm,tags:tags,cur:cur,oy:oy,ft:ft}:null}
function ftSwap(i){var f=S.feats[i],w=ftTwin(f);if(!w)return;f.d=w.ft.d;f.fy=w.oy;
  f.n='Feat: '+w.nm+(/\((2014|2024)\)/.test(w.tags)?w.tags.replace('('+w.cur+')','('+w.oy+')'):w.tags+' ('+w.oy+')');f.by='book';touch();render();show(f.n,'Switched to '+w.oy,'Check its spells and ability bonus if it gives any')}
(function(){var _f=featRow;featRow=function(t,i){var h=_f(t,i),w=isOpen('f'+i)?ftTwin(t):null;if(!w)return h;
  return h.replace('<button class="btn" data-act="feopen" data-i="'+i+'">Edit details</button>','<button class="btn" data-act="yswf" data-i="'+i+'">Use '+w.oy+' version</button><button class="btn" data-act="feopen" data-i="'+i+'">Edit details</button>')}})();
function itTwin(t){var r=t&&(t.ref||itemRefOf(t));if(!r)return null;var p=edSplit(r),cur=p[0]||S.ed,id=p[1],e=srd(cur).E[id];if(!e)return null;
  var oy=oth(cur),E2=srd(oy).E,nid=E2[id]&&E2[id].n===e.n?id:'';if(!nid)Object.keys(E2).forEach(function(k){if(!nid&&String(E2[k].n||'').toLowerCase()===String(e.n||'').toLowerCase())nid=k});
  return nid?{cur:cur,oy:oy,old:r,nref:(oy===S.ed?nid:oy+':'+nid),e2:E2[nid]}:null}
function itSwap(i){var t=S.items[i],w=itTwin(t);if(!w)return;t.ref=w.nref;if(t.n===w.e2.n||!t.n)t.n=w.e2.n;
  S.attacks.forEach(function(a){if(a.ref===w.old){a.ref=w.nref;if(w.e2.k==='w'){a.dice=w.e2.d;a.type=String(w.e2.dt||'').toLowerCase()}}});touch();render();paintModal();show(t.n||'Item','Switched to '+w.oy,w.e2.ms?'Mastery: '+w.e2.ms:'')}
(function(){var _g=gdetHTML;gdetHTML=function(){var h=_g();if(!GD||GD.i==null)return h;var t=S.items[GD.i],w=itTwin(t);if(!w)return h;
  var btn='<button class="btn" data-act="yswi" data-i="'+GD.i+'">Use '+w.oy+' version</button>';
  return h.indexOf('<div class="btns" style="margin-top:10px"><button class="btn pri" data-act="ieopen"')>=0?h.replace('<div class="btns" style="margin-top:10px"><button class="btn pri" data-act="ieopen"','<div class="btns" style="margin-top:10px">'+btn+'<button class="btn pri" data-act="ieopen"'):h.replace(/<\/div>\s*$/,'<div class="btns">'+btn+'</div></div>')}})();
/* species */
function spCur(){var nm=String(S.race||'').trim();if(!nm)return null;var base=nm.replace(/\s*\(.*\)\s*$/,'').toLowerCase(),subn=(nm.match(/\(([^)]*)\)\s*$/)||['',''])[1].toLowerCase(),y=S.spe||S.ed;
  function find(yy){return(srd(yy).species||[]).filter(function(x){return String(x.name).toLowerCase()===base})[0]||null}
  var sp=find(y);if(!sp){y=oth(y);sp=find(y)}if(!sp)return null;var sb=Array.isArray(sp.subs)?sp.subs.filter(function(s){return String(s.name).toLowerCase()===subn})[0]||null:null;
  var oy=oth(y),sp2=find(oy);return sp2?{y:y,sp:sp,sb:sb,oy:oy,sp2:sp2}:null}
function spTr(y,sp,sb){var T=srd(y).T||{};return(sp.tr||[]).concat(sb&&sb.tr||[]).map(function(id){return T[id]||[id,'']})}
function spAsi(y,sp,sb){var a={};if(y!=='2014')return a;[sp.asi,sb&&sb.asi].forEach(function(o){Object.keys(o||{}).forEach(function(k){if(ABILS.indexOf(k)>=0)a[k]=(a[k]||0)+N(o[k])})});return a}
function spSwapHTML(){var t=IE.it,c=t.c,subs=Array.isArray(c.sp2.subs)?c.sp2.subs:[],sb2=subs.filter(function(s){return s.id===t.sub})[0]||null;
  var oldT=spTr(c.y,c.sp,c.sb).map(function(x){return x[0]}),newT=spTr(c.oy,c.sp2,sb2).map(function(x){return x[0]});
  var a0=spAsi(c.y,c.sp,c.sb),a1=spAsi(c.oy,c.sp2,sb2),dl=[];ABILS.forEach(function(k){var d=N(a1[k])-N(a0[k]);if(d)dl.push((d>0?'+':'')+d+' '+k.toUpperCase())});
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Switch species"><div class="sh-h"><h3>'+esc(c.sp.name)+' → '+c.oy+'</h3><button class="btn" data-act="spswno">Cancel</button></div>';
  if(subs.length)h+='<label class="fld wide"><span>'+(c.oy==='2014'?'Subrace':'Lineage')+'</span><select data-x="sub" data-r="1"><option value="">'+(c.oy==='2014'?'None':'Pick later')+'</option>'+subs.map(function(s){return '<option value="'+esc(s.id)+'"'+(t.sub===s.id?' selected':'')+'>'+esc(s.name)+'</option>'}).join('')+'</select></label>';
  h+='<p><b>Traits out:</b> '+esc(oldT.join(', ')||'none')+'</p><p><b>Traits in:</b> '+esc(newT.join(', ')||'none')+'</p><p><b>Speed:</b> '+N(S.speed)+' → '+N(c.sp2.sp)+' ft.</p>';
  if(dl.length)h+='<div class="chips"><button class="chip'+(N(t.asi)?' on':'')+'" data-act="spswasi" aria-pressed="'+(!!N(t.asi))+'">Change my ability scores too ('+esc(dl.join(', '))+')</button></div>';
  if(c.oy==='2024')h+='<p class="hint">2024 species don\'t give ability score bonuses: they come from your background. Add your background\'s +2/+1 yourself if you haven\'t.</p>';
  h+='<p class="hint">Species spells and choices (like size or a skill pick) stay as they are, so check them after.</p><div class="sh-f"><button class="btn pri" data-act="spswgo">Switch to '+c.oy+'</button></div></div>';return h}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='spsw'?spSwapHTML():_ie()}})();
function spSwapGo(){var t=IE.it,c=t.c,subs=Array.isArray(c.sp2.subs)?c.sp2.subs:[],sb2=subs.filter(function(s){return s.id===t.sub})[0]||null;
  var oldT=spTr(c.y,c.sp,c.sb).map(function(x){return x[0]}),newT=spTr(c.oy,c.sp2,sb2);
  S.feats=S.feats.filter(function(f){var n=String(f.n||'');return !oldT.some(function(o){return n===o||n.indexOf(o+' (')===0})});
  newT.forEach(function(x){S.feats.push({n:x[0],d:x[1],cat:'species',by:'book'})});
  if(N(t.asi)){var a0=spAsi(c.y,c.sp,c.sb),a1=spAsi(c.oy,c.sp2,sb2);ABILS.forEach(function(k){var d=N(a1[k])-N(a0[k]);if(d)S.ab[k]=N(S.ab[k])+d})}
  var ids=(c.sp2.tr||[]).concat(sb2&&sb2.tr||[]);S.speed=N(c.sp2.sp)+(ids.indexOf('wood-elf-speed-increase')>=0?5:0);S.hpb=ids.indexOf('dwarven-toughness')>=0?1:0;
  S.race=c.sp2.name+(sb2?' ('+sb2.name+')':'');S.spe=c.oy;IE=null;MOD=null;syncRes(S);touch();paintModal();render();show(S.race,'Switched to '+c.oy,'')}
function spswInject(h){var c=spCur();if(!c||typeof h!=='string')return h;var i=h.indexOf('data-p="race"');if(i<0)return h;var j=h.indexOf('</label>',i);if(j<0)return h;
  return h.slice(0,j+8)+'<div class="fld"><span>&nbsp;</span><button class="btn" data-act="spsw">Use '+c.oy+' '+esc(c.sp2.name)+'</button></div>'+h.slice(j+8)}
(function(){var _p=infoParts;infoParts=function(){var P=_p();Object.keys(P).forEach(function(k){if(typeof P[k]==='string'&&P[k].indexOf('data-p="race"')>=0)P[k]=spswInject(P[k])});return P}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;var a=b.dataset.act;
  if(a==='yswf'){e.stopPropagation();ftSwap(+b.dataset.i);return}
  if(a==='yswi'){e.stopPropagation();itSwap(+b.dataset.i);return}
  if(a==='spsw'){e.stopPropagation();var c=spCur();if(!c)return;IE={kind:'spsw',i:-1,it:{c:c,sub:'',asi:1}};MOD='ie';paintModal();return}
  if(a==='spswno'){e.stopPropagation();IE=null;MOD=null;paintModal();return}
  if(a==='spswgo'){e.stopPropagation();spSwapGo();return}
  if(a==='spswasi'){e.stopPropagation();IE.it.asi=N(IE.it.asi)?0:1;paintModal();return}},true);
