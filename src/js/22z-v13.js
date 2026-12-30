/* ---------- v1.3: note lists, item tags, attunement, feature categories, feat picker, spell tags, custom content ---------- */

/* older saves: one big notes string becomes the first entry of a note list */
function notesOf(o,k){var L=o[k+'L'];if(!Array.isArray(L)){L=[];var s=String(o[k]||'').trim();if(s)L.push({t:k==='notes'?'Notes':'Note',b:s});o[k+'L']=L;o[k]=''}return L}
function migChar(c){if(!c)return c;notesOf(c,'notes');(c.items||[]).forEach(function(t){notesOf(t,'note');if(!Array.isArray(t.tags))t.tags=[]});
  (c.sp&&c.sp.list||[]).forEach(function(s){if(!Array.isArray(s.tags))s.tags=[]});return c}
function noteListHTML(base,k){var o=base?getp(S,base):S;if(!o)return '';var L=notesOf(o,k);
  return '<div class="nlist">'+(L.length?L.map(function(n,i){var pv=String(n.b||'').replace(/\s+/g,' ').trim();
    return '<button class="nrow" data-act="nopen" data-b="'+base+'" data-k="'+k+'" data-i="'+i+'"><b>'+esc(n.t||'Untitled note')+'</b><small>'+esc(pv.slice(0,80)||'Empty')+(pv.length>80?'…':'')+'</small></button>'}).join(''):'<p class="empty">No notes yet.</p>')
    +'<button class="btn" data-act="nadd" data-b="'+base+'" data-k="'+k+'">+ Add note</button></div>'}
var NT=null;
function noteHTML(){var o=NT.b?getp(S,NT.b):S,L=o?notesOf(o,NT.k):[],n=L[NT.i];if(!n){NT=null;return ''}
  var p=(NT.b?NT.b+'.':'')+NT.k+'L.'+NT.i;
  return '<div class="sheet tall note-ed" role="dialog" aria-modal="true" aria-label="Edit note"><div class="sh-h"><h3>Note</h3><button class="btn" data-act="nclose">Done</button></div>'
    +fld(p+'.t','Title',{c:'wide',ph:'Untitled note'})
    +'<label class="fld wide grow-ta"><span>Note</span><textarea data-p="'+p+'.b" data-t="text" placeholder="Write anything...">'+esc(n.b||'')+'</textarea></label>'
    +'<div class="sh-f"><button class="btn" data-act="nmove" data-d="-1"'+(NT.i===0?' disabled':'')+'>Move up</button><button class="btn" data-act="nmove" data-d="1"'+(NT.i>=L.length-1?' disabled':'')+'>Move down</button><button class="btn dng" data-act="ndel" data-confirm="1">Delete</button></div></div>'}

/* ---------- item tags and attunement ---------- */
var BASE_TAGS=['Weapon','Armor','Shield','Ring','Potion','Scroll','Wand','Rod','Staff','Wondrous','Ammo','Tool','Pack','Focus','Clothing','Consumable','Magic'];
function itemAutoTags(t){var e=eGet(S,itemRefOf(t)),r=[],n=String(t.n||'').toLowerCase();
  if(e){if(e.k==='w')r.push('Weapon');if(e.k==='a')r.push(e.ar==='Shield'?'Shield':'Armor');
    if(e.k==='m'){r.push('Magic');var mt=String(e.mt||'').toLowerCase();
      if(/ring/.test(mt))r.push('Ring');else if(/potion/.test(mt))r.push('Potion');else if(/scroll/.test(mt))r.push('Scroll');else if(/wand/.test(mt))r.push('Wand');
      else if(/rod/.test(mt))r.push('Rod');else if(/staff/.test(mt))r.push('Staff');else if(/wondrous/.test(mt))r.push('Wondrous');else if(/armor/.test(mt))r.push('Armor');else if(/weapon/.test(mt))r.push('Weapon');else if(/ammunition/.test(mt))r.push('Ammo')}
    var g=(e.g||[]).join(' ');if(/tool|instrument|gaming/.test(g))r.push('Tool');if(e.ct)r.push('Pack');if(/ammunition/.test(g))r.push('Ammo');if(/foci|focus|holy-symbol|druidic/.test(g))r.push('Focus');
    if(e.r&&e.k!=='m')r.push('Magic')}
  if(!e||r.length===0){if(/potion|elixir|philter|oil of/.test(n))r.push('Potion');else if(/scroll/.test(n))r.push('Scroll');else if(/\bring\b/.test(n))r.push('Ring');
    else if(/arrow|bolt|bullet|needle/.test(n))r.push('Ammo');else if(/clothes|robe|cloak|boots|gloves|hat/.test(n))r.push('Clothing')}
  if(r.indexOf('Potion')>=0||r.indexOf('Scroll')>=0||r.indexOf('Ammo')>=0||/ration|torch|oil|candle/.test(n))r.push('Consumable');
  return uniq(r)}
function itemTagsAll(t){return uniq(itemAutoTags(t).concat(t.tags||[]))}
function itemNeedsAtt(t){var e=eGet(S,itemRefOf(t));return !!(e&&e.at)}
function attMax(){var a=0;(S.classes||[]).forEach(function(k){if(k.id==='artificer'){var L=N(k.lvl);a=L>=18?3:L>=14?2:L>=10?1:0}});return 3+a}
function attCount(){return S.items.filter(function(t){return N(t.att)}).length}
function attStrip(){var n=attCount(),m=attMax();return '<div class="attn'+(n>m?' over':'')+'"><b>Attuned '+n+' / '+m+'</b>'+(n>m?'<span>Over the limit: unattune something.</span>':'<span>Tap an item, then Attune.</span>')+'</div>'}

var IF={q:'',f:'all'};
function itemFilterChips(){var cust=[];S.items.forEach(function(t){(t.tags||[]).forEach(function(x){if(cust.indexOf(x)<0)cust.push(x)})});
  var f=[['all','All'],['eq','Equipped'],['att','Attuned'],['Weapon','Weapons'],['Armor','Armor'],['Magic','Magic'],['Consumable','Consumables']].concat(cust.sort().map(function(x){return[x,'#'+x]}));
  return '<div class="chips ichips">'+f.map(function(c){return '<button class="chip'+(IF.f===c[0]?' on':'')+'" data-act="ifil" data-v="'+esc(c[0])+'" aria-pressed="'+(IF.f===c[0])+'">'+esc(c[1])+'</button>'}).join('')+'</div>'}
function itemShown(t){var q=IF.q.trim().toLowerCase(),tags=itemTagsAll(t);
  if(q&&String(t.n||'').toLowerCase().indexOf(q)<0&&!tags.some(function(x){return x.toLowerCase().indexOf(q)>=0}))return false;
  if(IF.f==='all')return true;if(IF.f==='eq')return !!N(t.eq);if(IF.f==='att')return !!N(t.att);return tags.indexOf(IF.f)>=0}
function itemRows(){if(!S.items.length)return '<p class="empty">Nothing carried. Tap Browse gear to add items.</p>';
  var out=S.items.map(function(t,i){if(!itemShown(t))return '';var tags=itemTagsAll(t).slice(0,3),st=itemStat(t);
    return '<div class="irow'+(N(t.att)?' att':'')+'">'+dot('items.'+i+'.eq',N(t.eq),'Equipped')
      +'<button class="iname" data-act="ginfo" data-lp="i'+i+'" data-id="'+itemRefOf(t)+'" data-i="'+i+'"><b>'+esc(t.n||'New item')+(N(t.att)?' <span class="tag att">attuned</span>':'')+provBadge('it',t)+itemWarn(t)+'</b><small>'+(N(t.q)!==1?'×'+N(t.q)+' · ':'')+(st?st.replace(/^ · /,''):'')+(tags.length?(st?' · ':'')+esc(tags.join(', ')):'')+'</small></button>'
      +'<div class="qmini"><button class="bn" data-act="step" data-p="items.'+i+'.q" data-d="-1" data-min="0" data-max="9999" aria-label="Less '+esc(t.n||'item')+'">−</button><b>'+N(t.q)+'</b><button class="bn" data-act="step" data-p="items.'+i+'.q" data-d="1" data-min="0" data-max="9999" aria-label="More '+esc(t.n||'item')+'">+</button></div></div>'
      +delBar('i'+i,'items',i,t.n||'this item')}).join('');
  return out||'<p class="empty">No items match.</p>'}
function itemSheetMine(i){var t=S.items[i],ib='items.'+i+'.',auto=itemAutoTags(t),need=itemNeedsAtt(t);
  return '<h4>On your sheet</h4><div class="line">'+fld(ib+'n','Name',{c:'grow'})+fld(ib+'q','Qty',{t:'num',c:'s'})+fld(ib+'w','Weight (lb)',{t:'num',c:'s'})+'</div>'
    +'<div class="chips" style="margin-top:8px"><button class="chip'+(N(t.eq)?' on':'')+'" data-act="tog" data-p="'+ib+'eq" aria-pressed="'+(!!N(t.eq))+'">Equipped</button><button class="chip'+(N(t.att)?' on':'')+'" data-act="tog" data-p="'+ib+'att" aria-pressed="'+(!!N(t.att))+'">'+(N(t.att)?'Attuned':'Attune')+'</button>'+(function(){var ie=eGet(S,itemRefOf(t));if(!ie||(ie.k!=='a'&&ie.k!=='w'))return '';var pk=N(t.pok);if(!pk&&!/Not proficient/.test(itemWarn(t)))return '';return '<button class="chip'+(pk?' on':'')+'" data-act="tog" data-p="'+ib+'pok" aria-pressed="'+(!!pk)+'">I\'m proficient</button>'})()+'</div>'+(N(t.pok)?'<p class="hint">You marked yourself proficient with this. It shows in the DM check.</p>':'')
    +'<p class="hint">'+(need?'This item needs attunement. ':'')+'Attuned: '+attCount()+' of '+attMax()+'.'+(attCount()>attMax()?' You are over the limit.':'')+'</p>'
    +'<h4>Tags</h4><div class="chips">'+auto.map(function(x){return '<span class="tag">'+esc(x)+'</span>'}).join('')
    +(t.tags||[]).map(function(x,j){return '<button class="chip on" data-act="itagdel" data-i="'+i+'" data-j="'+j+'" aria-label="Remove tag '+esc(x)+'">#'+esc(x)+' ×</button>'}).join('')+'</div>'
    +'<div class="line" style="margin-top:6px"><label class="fld grow"><span>Add your own tag</span><input id="itag" type="text" placeholder="e.g. loot, quest, sell" autocomplete="off" list="itaglist"></label><button class="btn" data-act="itagadd" data-i="'+i+'">Add tag</button></div>'
    +'<datalist id="itaglist">'+BASE_TAGS.map(function(x){return '<option value="'+x+'">'}).join('')+'</datalist>'
    +'<h4>Notes</h4>'+noteListHTML('items.'+i,'note')}

/* ---------- feature categories ---------- */
var FCATS=[['class','Class features'],['species','Species traits'],['feat','Feats'],['bg','Background'],['other','Other']];
var FNAMES=null;
function fnorm(n){return String(n||'').toLowerCase().replace(/^feat:\s*/,'').replace(/\s*\((?:[^()]*|\([^()]*\))*\)\s*$/,'').replace(/[’']/g,"'").trim()}
function featNameSets(){if(FNAMES)return FNAMES;var R={cls:{},ft:{},sp:{},bg:{}};
  ['2014','2024'].forEach(function(y){var D=srd(y),F=D.F||{};
    (D.classes||[]).forEach(function(c){Object.keys(c.lv||{}).forEach(function(L){((c.lv[L]||{}).f||[]).forEach(function(id){if(F[id])R.cls[fnorm(F[id][0])]=1})});
      (c.subs||[]).forEach(function(sb){R.cls[fnorm(sb.name)]=1;Object.keys(sb.lv||{}).forEach(function(L){(sb.lv[L]||[]).forEach(function(id){if(F[id])R.cls[fnorm(F[id][0])]=1})})})});
    Object.keys(D.FT||{}).forEach(function(k){R.ft[fnorm(D.FT[k].n)]=1});
    Object.keys(D.T||{}).forEach(function(k){var t=D.T[k];if(t&&t[0])R.sp[fnorm(t[0])]=1});
    (D.backgrounds||[]).forEach(function(b){R.bg[fnorm(b.name)]=1;if(b.ft&&b.ft[0])R.bg[fnorm(b.ft[0])]=1})});
  return FNAMES=R}
function speciesTraitNames(){return featNameSets().sp}
function featCat(f){if(f.cat)return f.cat;var n=String(f.n||''),k=fnorm(n),R=featNameSets();
  if(/^feat:/i.test(n)||/\bfeat\b.*\(background\)/i.test(n))return 'feat';
  if(/\(background( feature)?\)\s*$/i.test(n))return 'bg';
  if(/^(Fighting Style|Weapon Mastery|Metamagic|Invocation|Eldritch Invocation|Maneuver|Subclass|Expertise|Pact Boon|Spellcasting|Ability Score Improvement|Optional Rule|ASI)\b/i.test(n))return 'class';
  if(/\([^()]*(?:\([^()]*\))?[^()]*\s\d{1,2}\)\s*$/.test(n))return 'class';
  if(S&&S.bg&&k===fnorm(S.bg))return 'bg';
  if(R.ft[k])return 'feat';if(R.sp[k])return 'species';if(R.bg[k])return 'bg';if(R.cls[k])return 'class';
  if(S&&S.race&&k.indexOf(fnorm(S.race).split(' ').pop())===0)return 'species';
  return 'other'}
function featRow(t,i){var o=isOpen('f'+i),first=clean(t.d||'').replace(/\s+/g,' ').slice(0,70);
  return '<div class="item"><button class="who2" data-act="opn" data-lp="f'+i+'" data-id="f'+i+'" aria-expanded="'+o+'"><b>'+esc(t.n||'New feature')+provBadge('ft',t)+'</b>'+featTag(t.n)+(o?'':'<small>'+esc(first)+(t.d&&t.d.length>70?'…':'')+'</small>')+'</button>'
    +delBar('f'+i,'feats',i,t.n||'this feature')+(o?'<div class="line">'+fld('feats.'+i+'.n','Feature or feat',{c:'grow'})+sel('feats.'+i+'.cat','Section',FCATS,{c:'s2'})+'</div>'+area('feats.'+i+'.d','Details (hold to edit)',6,1)+'<div class="btns"><button class="btn" data-act="fhide" data-i="'+i+'">'+(t.hid?'Unhide':'Hide from sheet')+'</button></div>':'')+'</div>'}
function featSec(){var G={};FCATS.forEach(function(c){G[c[0]]=[]});var nh=0;S.feats.forEach(function(f,i){if(f.hid&&!FSH){nh++;return}var c=featCat(f);(G[c]||G.other).push(i)});
  var extra='<span class="btns"><button class="btn" data-act="fpick">Pick a feat</button></span>';
  var body=FCATS.map(function(c){var idx=G[c[0]],o=isOpen('fg'+c[0]);if(!idx.length&&c[0]!=='feat')return '';
    return '<div class="fgrp"><div class="fgh"><button class="fgt" data-act="opn" data-id="fg'+c[0]+'" aria-expanded="'+o+'"><span class="fgi">'+(o?'−':'+')+'</span>'+esc(c[1])+' <span class="note">'+idx.length+'</span></button><button class="btn" data-act="fadd" data-c="'+c[0]+'" aria-label="Add to '+esc(c[1])+'">+ Add</button></div>'
      +(o?'<div class="list" id="L-feats-'+c[0]+'">'+(idx.length?idx.map(function(i){return featRow(S.feats[i],i)}).join(''):'<p class="empty">None yet. Tap Pick a feat.</p>')+'</div>':'')+'</div>'}).join('');
  return sec('Features','',extra+body+(nh||FSH?'<p class="hint"><button class="lnk" data-act="fshow">'+(FSH?'Hide hidden features':'Show hidden ('+nh+')')+'</button></p>':''))}
var FSH=0;

/* ---------- feat picker ---------- */
var FP={q:'',sel:'',ab:'',fs:null};
function fpList(){var q=FP.q.trim().toLowerCase(),r=[];
  ['2014','2024'].forEach(function(y){var FT=srd(y).FT;Object.keys(FT).forEach(function(id){var f=FT[id];if(q&&f.n.toLowerCase().indexOf(q)<0)return;r.push([y+':'+id,f,y])})});
  r.sort(function(a,b){return(b[1].boon?1:0)-(a[1].boon?1:0)||a[1].n.localeCompare(b[1].n)||a[2].localeCompare(b[2])});return r}
function featAbOpts(f){if(Array.isArray(f.ab)&&f.ab.length)return f.ab.slice();var d=String(f.d||''),m=d.match(/Increase (?:your |one )?(?:ability score of your choice|([A-Z][a-z]+(?:,? (?:or )?[A-Z][a-z]+)*)) (?:score )?by 1/),o=[];
  if(/Choose one ability score|one ability (?:score )?of your choice|Choose one ability in which/i.test(d))o=ABILS.slice();
  else if(m&&m[1])m[1].split(/,\s*|\s+or\s+/).forEach(function(w){var k=w.slice(0,3).toLowerCase();if(ABILS.indexOf(k)>=0)o.push(k)});
  return uniq(o)}
function fpHTML(){var L=fpList(),sel=FP.sel?featById(S.ed,FP.sel):null;
  if(sel){var y=edSplit(FP.sel)[0],ao=featAbOpts(sel),pre=sel.pre;var preT=Array.isArray(pre)?pre.map(function(p){return p[0].toUpperCase()+' '+p[1]+'+'}).join(', '):(pre&&pre.minimum_level?'Level '+pre.minimum_level+'+':'');
    return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(sel.n)+'"><div class="sh-h"><h3>'+esc(sel.n)+' <span class="hint">('+y+')</span></h3><button class="btn" data-act="fpback">Back</button></div>'
      +(preT?'<p class="note">Prerequisite: '+esc(preT)+'</p>':'')+(sel.t?'<p class="note">Category: '+esc(sel.t)+'</p>':'')
      +'<p class="txt">'+esc(clean(sel.d))+'</p>'
      +(ao.length?'<label class="fld"><span>Ability score +1</span><select data-fp="ab"><option value="">Do not change my scores</option>'+ao.map(function(a){return '<option value="'+a+'"'+(FP.ab===a?' selected':'')+'>'+AN[a]+' ('+N(S.ab[a])+' → '+Math.min(20,N(S.ab[a])+1)+')</option>'}).join('')+'</select></label>':'')
      +featSpellUI('fp',sel,y,'')
      +'<p class="hint">Adds the feat to your Feats with its full text'+(ao.length?' and raises the score you pick (max 20)':'')+'. Other choices in the text (skills, tools) are yours to note down.</p>'
      +'<div class="sh-f"><button class="btn pri" data-act="fpadd">Add feat</button></div></div>'}
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Pick a feat"><div class="sh-h"><h3>Pick a feat</h3><button class="btn" data-act="close">Done</button></div>'
    +'<label class="fld"><span>Search</span><input data-fp="q" type="text" value="'+esc(FP.q)+'" placeholder="Feat name" autocomplete="off"></label>'
    +'<div id="fpres">'+fpRows(L)+'</div></div>'}
function fpRows(L){L=L||fpList();return L.length?'<div class="list">'+L.slice(0,200).map(function(x){return '<div class="srow"><button class="who2" data-act="fpsel" data-id="'+x[0]+'"><b>'+esc(x[1].n)+' <span class="hint">('+(x[1].boon?'homebrew':x[2])+')</span></b><small>'+esc((x[1].t?x[1].t+' · ':'')+clean(x[1].d).replace(/\s+/g,' ').slice(0,80))+'…</small></button></div>'}).join('')+'</div>'+(L.length>200?'<p class="hint">Showing 200 of '+L.length+'. Search to narrow it down.</p>':''):'<p class="empty">No feats match.</p>'}

/* ---------- spell tags ---------- */
var SP_TAGS=['Innate','Granted','Racial','Item','Ritual','Always prepared'];
function spTagsOf(s){return Array.isArray(s.tags)?s.tags:(s.tags=[])}
var SF={f:'all'};
function spellFilterChips(){var have=[];S.sp.list.forEach(function(s){spTagsOf(s).forEach(function(x){if(have.indexOf(x)<0)have.push(x)})});if(!have.length)return '';
  var f=[['all','All']].concat(have.sort().map(function(x){return[x,x]}));
  return '<div class="chips" style="margin-bottom:8px">'+f.map(function(c){return '<button class="chip'+(SF.f===c[0]?' on':'')+'" data-act="sfil" data-v="'+esc(c[0])+'" aria-pressed="'+(SF.f===c[0])+'">'+esc(c[1])+'</button>'}).join('')+'</div>'}
function spellTagEditor(i){var s=S.sp.list[i];if(!s)return '';var tg=spTagsOf(s),p='sp.list.'+i+'.';
  return '<h4>Your tags</h4><div class="chips">'+SP_TAGS.concat(tg.filter(function(x){return SP_TAGS.indexOf(x)<0})).map(function(x){var on=tg.indexOf(x)>=0;return '<button class="chip'+(on?' on':'')+'" data-act="stag" data-i="'+i+'" data-v="'+esc(x)+'" aria-pressed="'+on+'">'+esc(x)+'</button>'}).join('')+'</div>'
    +'<div class="line" style="margin-top:6px"><label class="fld grow"><span>Add your own tag</span><input id="stagin" type="text" placeholder="e.g. Fey Touched, Boon" autocomplete="off"></label><button class="btn" data-act="stagadd" data-i="'+i+'">Add</button></div>'
    +((tg.indexOf('Innate')>=0||tg.indexOf('Granted')>=0||tg.indexOf('Item')>=0||tg.indexOf('Racial')>=0)?'<div class="line">'+fld(p+'uses','Uses',{t:'num',c:'s'})+fld(p+'used','Used',{t:'num',c:'s'})+fld(p+'rech','Recharge',{c:'grow',ph:'Long rest, dawn, 1/day...'})+'</div>':'')
    +fld(p+'from','Granted by',{c:'wide',ph:'Feat, species, item... e.g. Fey Touched'})
    +fld(p+'note','Your note',{c:'wide',ph:'Anything to remember about this spell'})}
/* spells named in a feat's text (e.g. Fey Touched -> Misty Step) */
function featSpells(f){var d=' '+String(f.d||'').replace(/[*_]/g,'')+' ',dl=d.toLowerCase(),out=[],seen={};
  allSpells().forEach(function(s){var n=s.bn,nl=n.toLowerCase();if(seen[nl]||n.length<4)return;var at=0,ok=false;
    while(!ok){var k=dl.indexOf(nl,at);if(k<0)break;at=k+1;var pre=d.charAt(k-1),post=d.charAt(k+n.length);if(/[A-Za-z]/.test(pre)||/[A-Za-z]/.test(post))continue;
      var cap=/[A-Z]/.test(d.charAt(k)),sp=/^\s+(spell|cantrip)/i.test(d.slice(k+n.length,k+n.length+9)),sch=/^[^.]{0,30}\bschool/i.test(d.slice(k+n.length,k+n.length+40));if((cap||sp)&&!sch)ok=true}
    if(ok){seen[nl]=1;out.push(n)}});return out}

/* ---------- custom content (items, spells, feats) shared as a file ---------- */
function customData(){DB.custom=DB.custom||{items:[],spells:[],feats:[]};['items','spells','feats'].forEach(function(k){if(!Array.isArray(DB.custom[k]))DB.custom[k]=[]});return DB.custom}
function applyCustom(ed,D){var C=(DB&&DB.custom)||null;if(!C||ed!=='2024')return;
  (C.items||[]).forEach(function(x){if(!x||!x.n)return;var id='cu-'+slugd(x.n);D.E[id]={n:x.n,w:N(x.w),c:x.c||'',k:x.mt?'m':'g',r:x.r||'',mt:x.mt||'',at:x.at||'',t:x.t||'',g:['custom'],src:x.src||'Custom'}});
  (C.feats||[]).forEach(function(x){if(!x||!x.n)return;D.FT['cu-'+slugd(x.n)]={n:x.n,d:x.d||'',t:x.cat||'custom',pre:ed==='2024'?{}:[]}});
  (C.spells||[]).forEach(function(x){if(!x||!x.n)return;if(D.spells.some(function(s){return s.n===x.n}))return;
    D.spells.push({n:x.n,lv:N(x.lv),sc:x.sc||'',ct:x.ct||'',rg:x.rg||'',co:x.cp||'',du:x.du||'',cc:/concentration/i.test(x.du||'')?1:0,ri:x.rit?1:0,cl:(x.cl||[]).map(function(c){return String(c).toLowerCase().trim()}),d:x.d||'',hl:x.hl||'',src:x.src||'Custom'})})}
function slugd(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
var CC={k:'items',i:-1};
function ccHTML(){var C=customData(),k=CC.k,L=C[k];
  var tabs=[['items','Items'],['spells','Spells'],['feats','Feats']];
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Custom content"><div class="sh-h"><h3>Custom content</h3><button class="btn" data-act="ccdone">Done</button></div>'
    +'<p class="hint">Add items, spells and feats from books your group owns. They show up in the gear, spell and feat lists for every character. Export them as a file to share with your group, and they import it once.</p>'
    +'<div class="chips">'+tabs.map(function(t){return '<button class="chip'+(k===t[0]?' on':'')+'" data-act="cctab" data-v="'+t[0]+'" aria-pressed="'+(k===t[0])+'">'+t[1]+' ('+C[t[0]].length+')</button>'}).join('')+'</div>';
  if(CC.i>=0&&L[CC.i]){var x=L[CC.i],p='custom.'+k+'.'+CC.i+'.';
    h+='<div class="card">'+ccFld(p+'n','Name')+(k==='items'?'<div class="line">'+ccFld(p+'mt','Type (Ring, Wondrous Item…, blank = gear)')+ccFld(p+'r','Rarity')+'</div><div class="line">'+ccFld(p+'at','Attunement (e.g. Requires attunement)')+ccFld(p+'w','Weight (lb)')+ccFld(p+'c','Cost')+'</div>'
      :k==='spells'?'<div class="line">'+ccFld(p+'lv','Level (0 = cantrip)')+ccFld(p+'sc','School')+'</div><div class="line">'+ccFld(p+'ct','Casting time')+ccFld(p+'rg','Range')+'</div><div class="line">'+ccFld(p+'cp','Components')+ccFld(p+'du','Duration')+'</div>'+ccFld(p+'clt','Classes (comma separated)')
      :ccFld(p+'cat','Category (origin, general, fighting style…)'))
      +ccFld(p+'src','Source book')+'<label class="fld wide"><span>Rules text</span><textarea data-cc="'+p+(k==='feats'?'d':k==='spells'?'d':'t')+'" rows="8">'+esc(k==='items'?x.t||'':x.d||'')+'</textarea></label>'
      +'<div class="btns"><button class="btn" data-act="ccback">Back to list</button><button class="btn dng" data-act="ccdel" data-confirm="1">Delete</button></div></div>'}
  else h+='<div class="list">'+(L.length?L.map(function(x,i){return '<div class="srow"><button class="who2" data-act="ccopen" data-i="'+i+'"><b>'+esc(x.n||'Untitled')+'</b><small>'+esc(x.src||'Custom')+'</small></button></div>'}).join(''):'<p class="empty">Nothing yet.</p>')+'</div>'
    +'<div class="btns"><button class="btn pri" data-act="ccnew">Add '+(k==='items'?'item':k==='spells'?'spell':'feat')+'</button></div>';
  return h+'<h4>Share with your group</h4><p class="hint">Copy this text and send it to your group. They paste it here and tap Import pasted.</p><textarea id="ccjson" rows="4" spellcheck="false" aria-label="Custom content as text">'+esc(JSON.stringify({pocketSheetCustom:1,data:C}))+'</textarea>'
    +'<div class="btns"><button class="btn" data-act="cccopy">Copy</button><button class="btn pri" data-act="ccpaste">Import pasted</button><button class="btn" data-act="ccimp">Import file</button></div></div>'}
function ccMerge(txt){var co=JSON.parse(String(txt)),cdat=co.data||co,cur=customData(),nadd=0;
  ['items','spells','feats'].forEach(function(k){(cdat[k]||[]).forEach(function(x){if(!x||!x.n)return;var ex=cur[k].filter(function(y){return y.n===x.n})[0];if(ex)Object.assign(ex,x);else{cur[k].push(x);nadd++}})});
  ccRefresh();touch();return nadd}
function ccFld(p,l){var v=getp(DB,p);if(p.slice(-4)==='.clt'){var it=getp(DB,p.slice(0,-4));v=(it&&it.cl||[]).join(', ')}return '<label class="fld grow"><span>'+l+'</span><input type="text" data-cc="'+p+'" value="'+esc(v==null?'':v)+'" autocomplete="off"></label>'}
function ccRefresh(){SRDC={};ALLSP=null;INAME=null;FSPC={}}

/* rules text with markdown tables (magic items) rendered as real tables */
function mdTxt(t){var lines=clean(t).split('\n'),out='',tb=[];
  function flush(){if(!tb.length)return;var rows=tb.filter(function(r){return !/^\|?\s*:?-{2,}/.test(r)}).map(function(r){return r.replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim()})});
    out+='<div class="tbl"><table>'+rows.map(function(r,i){return '<tr>'+r.map(function(c){return(i?'<td>':'<th>')+esc(c)+(i?'</td>':'</th>')}).join('')+'</tr>'}).join('')+'</table></div>';tb=[]}
  lines.forEach(function(l){if(/^\s*\|/.test(l))tb.push(l.trim());else{flush();if(/\(table\)\s*$/i.test(l)){out+='<h4>'+esc(l.replace(/\s*\(table\)\s*$/i,''))+'</h4>';return}if(l.trim())out+='<p class="txt">'+esc(l).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')+'</p>'}});flush();return out}

/* compact spell row: prep dot, name + short line, uses pips or Cast */
function spUsePips(s,i){var u=N(s.uses),us=Math.min(u,N(s.used)),h='';for(var j=0;j<u;j++)h+='<button class="pip sq '+(j<u-us?'av':'')+'" data-act="suse" data-i="'+i+'" data-j="'+j+'" aria-pressed="'+(j<u-us)+'" aria-label="'+esc(s.n)+' use '+(j+1)+(j<u-us?', available':', used')+'"></button>';return '<div class="pips spu">'+h+'</div>'}
function spRowC(s,i,g,has){var tg=spTagsOf(s).slice(0,2),brief=spellBrief(has).split(' · ').slice(0,3).join(' · ');
  var badges=(s.ap?'<span class="tag ap">AP</span>':'')+tg.map(function(t){return '<span class="tag mine">'+esc(t)+'</span>'}).join('')+provBadge('sp',s)+(has.cc||s.conc?'<span class="tag">C</span>':'')+(has.ri?'<span class="tag">R</span>':'');
  var lead=g&&!s.ap?'<button class="dot'+(N(s.prep)?' d1':'')+'" data-act="tog" data-p="sp.list.'+i+'.prep" aria-pressed="'+(!!N(s.prep))+'" aria-label="Prepared: '+esc(s.n)+'"></button>':'<span class="dot ghost" aria-hidden="true"></span>';
  var right=N(s.uses)?spUsePips(s,i):(g?'<button class="btn sm" data-act="cast" data-lv="'+g+'">Cast</button>':'');
  return '<div class="srowc">'+lead+'<button class="iname" data-act="sinfo"'+(s.ap?'':' data-lp="s'+i+'"')+' data-n="'+esc(s.n)+'"><b>'+esc(s.n.replace(/\s\((?:2014|2024)\)$/,''))+' '+badges+'</b><small>'+esc(brief)+(s.from?' · from '+esc(s.from):'')+'</small></button>'+right+'</div>'+(s.ap?'':delBar('s'+i,'sp.list',i))}
function spUsesStrip(){var L=[];S.sp.list.forEach(function(s,i){if(N(s.uses))L.push(i)});if(!L.length)return '';
  return '<div class="card usestrip"><b>Limited-use spells</b>'+L.map(function(i){var s=S.sp.list[i];return '<div class="line"><span class="grow">'+esc(s.n.replace(/\s\((?:2014|2024)\)$/,''))+(s.rech?' <small class="note">'+esc(s.rech)+'</small>':'')+'</span>'+spUsePips(s,i)+'</div>'}).join('')+'<p class="hint" style="margin:4px 0 0">Tap a box to mark a use. They refill on rests.</p></div>'}

/* phone back button: closes the open popup, then goes back to the character list, instead of quitting the app */
var NAVD={d:0,ign:0};
/* history depth follows the screen: 0 = character list, 1 = sheet or popup, 2 = popup over a sheet.
   The real depth is read from history.state (not a counter), syncs are batched to the end of the tick,
   and nothing is pushed while a history.go() is still in flight, so a close + open in the same tap
   can't leave the app one entry too low (which made Back leave the web app or do nothing on Android). */
function navDepth(){var st=history.state;return st&&st.ps?N(st.ps):0}
function navSync(){if(NAVD.t)return;NAVD.t=setTimeout(function(){NAVD.t=0;navSyncNow()},0)}
function navSyncNow(){if(NAVD.ign>0){NAVD.re=1;return}
  var d=(HOME?0:1)+(MOD?1:0),cur=navDepth();
  if(d>cur){for(var k=cur+1;k<=d;k++){try{history.pushState({ps:k},'')}catch(x){}}}
  else if(d<cur){NAVD.ign++;try{history.go(d-cur)}catch(x){NAVD.ign--}}
  NAVD.d=d}
window.addEventListener('popstate',function(){if(NAVD.ign>0){NAVD.ign--;if(!NAVD.ign&&NAVD.re){NAVD.re=0;navSyncNow()}return}NAVD.d=navDepth();
  if(MOD){if(MOD==='note'&&NT){var rt=NT.ret;NT=null;touch();if(rt){MOD=rt;paintModal();render();return}}MOD=null;paintModal();render()}
  else if(!HOME){HOME=true;render(false)}});

/* defenses: found automatically in feature text, plus your own */
var DEFK=[['sen','Senses'],['res','Resistances'],['imm','Immunities'],['vul','Vulnerabilities'],['cim','Condition immunities']];
var DMG='acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder';
var DCONDS='blinded|charmed|deafened|exhaustion|frightened|grappled|incapacitated|invisible|paralyzed|petrified|poisoned|prone|restrained|stunned|unconscious';
function defAuto(){var R={sen:{},res:{},imm:{},vul:{},cim:{}},SB={};
  S.feats.forEach(function(f){var d=' '+String(f.d||'')+' ',src=String(f.n||'').replace(/\s*\((?:[^()]*|\([^()]*\))*\)\s*$/,'');
    var srx=/\b(darkvision|blindsight|tremorsense|truesight)\b[^.]{0,60}?(\d+)\s*(?:feet|ft)/gi,sm;var sd=' '+String(f.n||'')+' '+d;while((sm=srx.exec(sd))){var sk=sm[1].toLowerCase(),sv=+sm[2];if(!SB[sk]||sv>SB[sk][0])SB[sk]=[sv,src]}
    function add(k,list){String(list).toLowerCase().split(/,\s*|\s+and\s+|\s+or\s+/).forEach(function(w){w=w.replace(/[^a-z]/g,'');if(!w)return;if(k==='cim'?new RegExp('^('+DCONDS+')$').test(w):new RegExp('^('+DMG+')$').test(w))R[k][w]=R[k][w]||src})}
    var m,re1=new RegExp('(?:have |gain )?resistance (?:to|against) ((?:(?:'+DMG+')(?:,\\s*|\\s+and\\s+|\\s+or\\s+)?)+) damage','ig');while((m=re1.exec(d)))add('res',m[1]);
    var re2=new RegExp('resistant to ((?:(?:'+DMG+')(?:,\\s*|\\s+and\\s+)?)+) damage','ig');while((m=re2.exec(d)))add('res',m[1]);
    var re3=new RegExp('(?:immune to|immunity to) ((?:(?:'+DMG+')(?:,\\s*|\\s+and\\s+)?)+) damage','ig');while((m=re3.exec(d)))add('imm',m[1]);
    var re4=new RegExp('(?:immune to|immunity to) (?:the )?((?:(?:'+DCONDS+')(?:,\\s*|\\s+and\\s+|\\s+or\\s+)?)+)(?: condition)?','ig');while((m=re4.exec(d)))add('cim',m[1]);
    var re5=new RegExp('vulnerab(?:le|ility) to ((?:(?:'+DMG+')(?:,\\s*|\\s+and\\s+)?)+) damage','ig');while((m=re5.exec(d)))add('vul',m[1]);
    var re6=new RegExp('immun[a-z]* to [^.]*?\\bthe ((?:(?:'+DCONDS+')(?:,\\s*|\\s+and\\s+|\\s+or\\s+)?)+) condition','ig');while((m=re6.exec(d)))add('cim',m[1])});
  fxSrc().forEach(function(t){if(!t.rvi)return;['res','vul','imm','cim'].forEach(function(k){(t.rvi[k]||[]).forEach(function(w){w=String(w).toLowerCase();if(w)R[k][w]=R[k][w]||(t.n||'Item')})})});
  Object.keys(SB).forEach(function(k){R.sen[k+' '+SB[k][0]+' ft']=SB[k][1]});
  return R}
function defSec(){S.def=S.def||{};var A=defAuto(),any=false;
  var body=DEFK.map(function(k){var own=(S.def[k[0]]=S.def[k[0]]||[]),auto=Object.keys(A[k[0]]).filter(function(w){return own.map(function(x){return x.toLowerCase()}).indexOf(w)<0&&(S.def.hide||[]).indexOf(k[0]+':'+w)<0});
    if(!own.length&&!auto.length)return '';any=true;
    return '<div class="defrow"><small>'+k[1]+'</small><div class="chips">'+auto.map(function(w){return '<button class="chip def auto" data-act="defhide" data-k="'+k[0]+'" data-v="'+w+'" title="From '+esc(A[k[0]][w])+'" aria-label="'+esc(w)+' from '+esc(A[k[0]][w])+', tap to hide">'+esc(w.charAt(0).toUpperCase()+w.slice(1))+' <span class="tag auto">Auto</span></button>'}).join('')
      +own.map(function(w,i){return '<button class="chip def on" data-act="defdel" data-k="'+k[0]+'" data-i="'+i+'" aria-label="Remove '+esc(w)+'">'+esc(w)+' ×</button>'}).join('')+'</div></div>'}).join('');
  var add='<div class="line" style="margin-top:8px;align-items:flex-end"><label class="fld s2"><span>Type</span><select id="defk">'+DEFK.map(function(k){return '<option value="'+k[0]+'">'+k[1]+'</option>'}).join('')+'</select></label><label class="fld grow"><span>Add</span><input id="defv" type="text" list="defl" placeholder="e.g. Fire, Poisoned" autocomplete="off"></label><button class="btn" data-act="defadd">Add</button></div><datalist id="defl">'+(DMG+'|'+DCONDS).split('|').map(function(w){return '<option value="'+w.charAt(0).toUpperCase()+w.slice(1)+'">'}).join('')+'</datalist>';
  return sec('Defenses','',(any?body:'<p class="empty">No resistances, immunities or vulnerabilities.</p>')+'<p class="hint" style="margin:6px 0 0">Auto ones come from your features. Tap one to hide it.'+((S.def.hide||[]).length?' <button class="lnk" data-act="defunhide">Show hidden ('+S.def.hide.length+')</button>':'')+'</p>'+add)}

/* portrait: picked image is cropped square and shrunk so saves stay small */
function pickPortrait(){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;var fr=new FileReader();
  fr.onload=function(){var im=new Image();im.onload=function(){var z=Math.min(im.width,im.height),cv=document.createElement('canvas');cv.width=cv.height=192;var g=cv.getContext('2d');
    g.drawImage(im,(im.width-z)/2,(im.height-z)/2,z,z,0,0,192,192);S.pic=cv.toDataURL('image/jpeg',0.82);touch();render();if(MOD)paintModal()};im.src=String(fr.result)};fr.readAsDataURL(f)};inp.click()}

/* ---------- feat spell picks (Magic Initiate, Fey Touched, Ritual Caster...) ---------- */
var FSPC={},CLSN=['artificer','bard','cleric','druid','paladin','ranger','sorcerer','warlock','wizard'],SCHN=['abjuration','conjuration','divination','enchantment','evocation','illusion','necromancy','transmutation'],NUMW={a:1,an:1,one:1,two:2,three:3,four:4};
function wordsIn(s,L){var o=[];String(s||'').toLowerCase().replace(/[^a-z]+/g,' ').split(' ').forEach(function(w){if(L.indexOf(w)>=0&&o.indexOf(w)<0)o.push(w)});return o}
function pbFor(l){return 2+Math.floor((Math.max(1,N(l))-1)/4)}
function featPicks(f,y,note){var key=y+'|'+f.n+'|'+(note||'');if(FSPC[key])return FSPC[key];
  var d=String(f.d||'').replace(/[*_]/g,'').replace(/\s+/g,' '),S2=d.replace(/([.!?])\s+/g,'$1\n').split('\n'),G=[],R={fixed:[],groups:G,pick:null,free:''};
  S2.forEach(function(s,si){if(s.indexOf('|')>=0)return;var nx=S2[si+1]||'',both=s+' '+nx,m,g;
    var schOf=function(t){var k=t.match(/from the ([A-Za-z ,]+?) school/i);return k?wordsIn(k[1],SCHN):[]};
    var listOf=function(t){var k=t.match(/from the ([A-Za-z ,]+?) spell list/i);return k?wordsIn(k[1],CLSN):[]};
    m=s.match(/\b(?:learn|know)\s+(a|an|one|two|three)\s+([A-Za-z ,]*?)\s*cantrips?\b/i);
    if(m&&!/different|additional|another/i.test(m[2])){g={lv:0,n:NUMW[m[1].toLowerCase()]||1,cls:wordsIn(m[2],CLSN),sch:[],ri:0,atk:/requires an attack roll/i.test(s)};
      if(!g.cls.length)g.cls=listOf(s).length?listOf(s):listOf(nx);g.sch=schOf(both);G.push(g)}
    var re=/\b(a|an|one|two|three)\s+(?:(?:1st-level|level 1)\s+([A-Za-z ]*?)\s*spells?|([A-Za-z ]*?)\s*(?:1st-level|level 1)\s+spells?)\b/ig,k;
    while((k=re.exec(s))){var mid=(k[2]||'')+(k[3]||'');if(/level|cast|number|additional|another|different/i.test(mid)||/^[^.]{0,40}based on/i.test(s.slice(k.index+k[0].length))||/cast\s*$/i.test(s.slice(Math.max(0,k.index-8),k.index)))continue;
      g={lv:1,n:NUMW[k[1].toLowerCase()]||1,cls:wordsIn(mid,CLSN),sch:schOf(both),ri:/ritual tag/i.test(both)?1:0,atk:0};
      if(!g.cls.length)g.cls=listOf(s);if(!g.cls.length&&/(same|that) (spell )?list/i.test(s)&&G.length){g.inh=1;g.cls=G[G.length-1].cls.slice()}G.push(g)}
    if(/number of level 1 spells equal to your Proficiency Bonus/i.test(s))G.push({lv:1,n:'pb',cls:[],sch:[],ri:/ritual/i.test(s)?1:0,atk:0})});
  for(var gi=G.length-1;gi>=0;gi--){var gg=G[gi];if(!gg.cls.length&&!gg.sch.length&&!gg.ri&&!gg.atk&&gg.n!=='pb')G.splice(gi,1)}
  G.forEach(function(g){if(g.inh&&g.cls.length>1)R.pick=g.cls.slice()});
  if(/without (expending )?a spell slot|at its lowest level|once without a spell slot|cast it again using this feat|cast it again through the mark/i.test(d))R.free=/short or long rest/i.test(d)?'Short or long rest':'Long rest';
  var aw=d.match(/always have the ([A-Z][A-Za-z' ]+?) spell prepared/);
  var fxT=S2.filter(function(s){return s.indexOf('|')<0&&/\b(learn|know|always have|can cast the)\b/i.test(s)&&!/already know/i.test(s)}).join(' ');
  R.fixed=featSpells({d:fxT}).filter(function(n){if(!allSpells().some(function(s){return s.bn===n}))return false;if(/^(Light|Resistance|Shield|Jump|Divination|Command|Fear|Wish|Gust|Slow|Sleep|Message|Guidance|Friends|Mending|Light)$/.test(n))return new RegExp('\\b'+n+'\\s+(spell|cantrip)','i').test(fxT);return true});
  if(aw&&R.fixed.indexOf(aw[1])<0&&allSpells().some(function(s){return s.bn===aw[1]}))R.fixed.push(aw[1]);
  return(FSPC[key]=R)}
function fspObj(o){var p=o.split('~'),root=p[0]==='fp'?FP:p[0]==='u'?U:W,h=root,k='fs';if(!root)return{p:{},off:{}};
  if(p[1]==='asi'){h=root.asi[p[2]]||(root.asi[p[2]]={})}else if(p[1])k=p[1]+'fs';
  var st=h[k];if(!st||typeof st!=='object')st=h[k]={cls:'',p:{},off:{}};st.p=st.p||{};st.off=st.off||{};return st}
function fspLvl(o){var p=o.split('~')[0];return p==='w'?N(W&&W.lvl):p==='u'?N(S.level)+1:N(S.level)}
function fspPool(y,g,cl){return srd(y).spells.filter(function(s){return s.lv===g.lv&&(!cl.length||(s.cl||[]).some(function(c){return cl.indexOf(c)>=0}))&&(!g.sch.length||g.sch.indexOf(String(s.sc).toLowerCase())>=0)&&(!g.ri||s.ri)&&(!g.atk||/spell attack/i.test(s.d))}).map(function(s){return s.n}).sort()}
function fspCls(R,g,st){return R.pick&&(g.inh||g.cls.length>1)?(st.cls?[st.cls]:null):g.cls}
function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function featSpellUI(o,f,y,note){if(!f)return '';var R=featPicks(f,y,note);if(!R.fixed.length&&!R.groups.length)return '';var st=fspObj(o),lv=fspLvl(o);
  if(R.pick&&!st.cls){var nc=wordsIn(note,CLSN)[0];if(nc&&R.pick.indexOf(nc)>=0)st.cls=nc}
  var h='<div class="fsp"><h4>Spells from this feat</h4>';
  if(R.fixed.length)h+='<div class="chips">'+R.fixed.map(function(n){var on=!st.off[n];return '<button class="chip'+(on?' on':'')+'" data-act="fspoff" data-o="'+o+'" data-n="'+esc(n)+'" aria-pressed="'+on+'">'+esc(n)+'</button>'}).join('')+'</div>';
  if(R.pick)h+='<label class="fld"><span>Spell list</span><select data-fsp="'+o+'|cls"><option value="">Choose...</option>'+R.pick.map(function(c){return '<option value="'+c+'"'+(st.cls===c?' selected':'')+'>'+cap1(c)+'</option>'}).join('')+'</select></label>';
  R.groups.forEach(function(g,gi){var n=g.n==='pb'?pbFor(lv):g.n,cl=fspCls(R,g,st),cur=st.p[gi]||[];
    var lbl=(g.lv?'Level 1 spell':'Cantrip')+(n>1?'s':'')+(cl&&cl.length?' · '+cl.map(cap1).join(', '):'')+(g.sch.length?' · '+g.sch.map(cap1).join(' or '):'')+(g.ri?' · ritual':'')+(g.atk?' · attack roll':'');
    h+='<div class="fspg"><div class="line"><b>'+esc(lbl)+'</b><span class="hint">'+cur.length+' of '+n+'</span></div>';
    if(!cl){h+='<p class="hint">Pick the spell list first.</p></div>';return}
    h+=(cur.length?'<div class="chips">'+cur.map(function(x){return '<button class="chip on" data-act="fspdel" data-o="'+o+'" data-g="'+gi+'" data-n="'+esc(x)+'" aria-label="Remove '+esc(x)+'">'+esc(x)+' ✕</button>'}).join('')+'</div>':'');
    if(cur.length<n){var pool=fspPool(y,g,cl).filter(function(x){return cur.indexOf(x)<0});h+='<label class="fld"><span>Add</span><select data-fsp="'+o+'|'+gi+'"><option value="">Choose a spell ('+pool.length+')</option>'+pool.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')+'</select></label>'}
    h+='</div>'});
  return h+'<p class="hint">Added to your Spells tagged Granted and marked from '+esc(f.n)+'.'+(R.free?' Each non-cantrip gets 1 free cast per '+R.free.toLowerCase()+'.':'')+'</p></div>'}
function featSpellApply(c,f,y,st,note){if(!f)return 0;var R=featPicks(f,y,note),names=[];st=st||{p:{},off:{}};
  R.fixed.forEach(function(n){if(!(st.off||{})[n])names.push(n)});R.groups.forEach(function(g,gi){((st.p||{})[gi]||[]).forEach(function(n){if(names.indexOf(n)<0)names.push(n)})});
  names.forEach(function(n){var tn=spTag(n,y);addSpellTo(c,tn,1);c.sp.list.forEach(function(x){if(x.n===tn){x.tags=uniq((x.tags||[]).concat(['Granted']));x.from=x.from||f.n;x.by='auto';if(R.free&&N(x.lv)>0&&!N(x.uses)){x.uses=1;x.used=0;x.rech=R.free}}})});
  return names.length}
function asiFeatSpells(c,a,ed){if(!a||a.mode!=='feat'||!a.feat)return 0;var f=featById(ed,a.feat);return featSpellApply(c,f,edSplit(a.feat)[0]||ed,a.fs,'')}

/* ---------- provenance: auto / picked / custom (for DM proofreading) ---------- */
function markBy(arr,n0,by){(arr||[]).slice(n0).forEach(function(x){if(x&&!x.by)x.by=by})}
function provOf(k,o){if(!o)return '';if(o.by==='user')return 'custom';if(o.ed)return 'edited';
  if(k==='sp'&&o.n&&!findSpell(o.n,S.ed))return 'custom';if(k==='it'&&o.n&&!itemRefOf(o)&&!itemByName(o.n))return 'custom';
  return o.by==='book'?'picked':o.by==='auto'?'auto':'old'}
var INAME=null;function inorm(n){return String(n||'').toLowerCase().replace(/\bfeet\b/g,'ft').replace(/[^a-z0-9]+/g,'')}
function itemByName(n){if(!INAME){INAME={};['2014','2024'].forEach(function(y){var E=srd(y).E;Object.keys(E).forEach(function(id){if(!E[id].shop)INAME[inorm(E[id].n)]=y+':'+id})})}return INAME[inorm(n)]||''}
function provBadge(k,o){var p=provOf(k,o);return p==='custom'?'<span class="tag cust">Custom</span>':p==='edited'?'<span class="tag cust">Edited</span>':p==='picked'?'<span class="tag pick">Picked</span>':''}
/* ---------- DM check: what the player typed or picked, and counts against the rules ---------- */
function spCounts(s){return !(s.ap||s.from||N(s.nc)||spTagsOf(s).some(function(t){return /^(Granted|Racial|Innate|Item)$/.test(t)}))}
function dmLimits(){var cn=0,lim=0,book=0,isBook=false,mode='';
  S.classes.forEach(function(k){var cd=kDef(S,k);if(!cd||!cd.sc)return;var row=cd.lv[k.lvl]||{},m=mod(abv(cd.sc.ab));cn+=N(row.cn);
    if(kEd(S,k)==='2024'){lim+=N(row.pr);mode='prepared'}
    else if(cd.sc.prep==='full'){lim+=Math.max(1,m+k.lvl);mode='prepared';if(cd.id==='wizard'){isBook=true;book+=6+2*(k.lvl-1)}}
    else if(cd.sc.prep==='half'||cd.sc.prep==='arthalf'){if(k.lvl>=2||cd.sc.prep==='arthalf')lim+=Math.max(1,m+Math.floor(k.lvl/2));mode='prepared'}
    else if(row.kn!=null){lim+=N(row.kn);mode=mode||'known'}});
  if(cn){var hasRac=S.sp.list.some(function(s){return spTagsOf(s).some(function(t){return /^(Racial|Innate)$/.test(t)})});
    S.feats.forEach(function(f){var c=featCat(f);if(c!=='class'&&!(c==='species'&&!hasRac))return;if(/(one|two) of the following/i.test(f.d||''))return;if(S.sp.list.some(function(s){return s.from&&f.n&&String(f.n).indexOf(s.from)===0}))return;
      if(/^(spellcasting|pact magic)\b/i.test(String(f.n||'')))return;var m=String(f.d||'').match(/\b(?:learn|know|gain)\s+(one|two|three)\s+(?:extra|additional|bonus|more)\s+(?:[A-Za-z]+\s+)?cantrips?\b/i);if(m&&!/\bthe\s+[A-Z]/.test(m[0]))cn+=({one:1,two:2,three:3})[m[1].toLowerCase()]})}
  var L=S.sp.list.filter(spCounts),hc=L.filter(function(s){return !N(s.lv)}).length,lv=L.filter(function(s){return N(s.lv)>0});
  var r=[];if(cn||hc)r.push(['Cantrips',hc,cn]);
  if(lim||lv.length){if(mode==='known')r.push(['Spells known',lv.length,lim]);else r.push(['Spells prepared',lv.filter(function(s){return N(s.prep)}).length,lim])}
  if(isBook)r.push(['Spellbook (free picks; copied spells can add more)',lv.length,book]);
  return r}
function dmHP(){var tot=0,maxp=0,first=true,cm=mod(S.ab.con),hb=N(S.hpb);S.classes.forEach(function(k){var cd=kDef(S,k);if(!cd)return;for(var l=1;l<=N(k.lvl);l++){if(first){tot+=cd.hd;maxp+=cd.hd;first=false}else{tot+=hpAvg(cd.hd);maxp+=cd.hd}tot+=cm+hb;maxp+=cm+hb}});return tot?[tot,maxp]:null}
function dmHTML(){var groups={custom:[],edited:[],picked:[],auto:0,old:0},add=function(k,lbl,o,extra){var p=provOf(k,o);if(p==='auto'||p==='old'){groups[p]++;return}groups[p].push([lbl,o.n||'(no name)',extra||''])};
  S.feats.forEach(function(f){add('ft','Feature',f)});S.sp.list.forEach(function(s){add('sp','Spell',s,s.from?'from '+s.from:'')});S.items.forEach(function(t){add('it','Item',t,N(t.q)!==1?'×'+N(t.q):'')});
  var row=function(x){return '<div class="dmr"><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b>'+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</div>'};
  var lst=function(t,a,cls,hint){return a.length?'<h4>'+t+' <span class="tag '+cls+'">'+a.length+'</span></h4>'+(hint?'<p class="hint">'+hint+'</p>':'')+'<div class="dml">'+a.map(row).join('')+'</div>':''};
  var lim=dmLimits(),hp=dmHP(),flags=[];
  var ncL=S.sp.list.filter(function(s){return N(s.nc)}).map(function(s){return s.n}),pkL=S.items.filter(function(t){return N(t.pok)}).map(function(t){return t.n});
  if(ncL.length)flags.push('Player marked these spells as not counting toward limits: '+ncL.join(', ')+'.');if(pkL.length)flags.push('Player marked themselves proficient with: '+pkL.join(', ')+'.');
  lim.forEach(function(l){if(l[1]>l[2])flags.push(l[0]+': '+l[1]+' on the sheet, rules allow '+l[2]+'.')});
  var mx=0;try{var aso=autoSlotsFor(S.classes,S.ed);(aso.slots||[]).forEach(function(v,i){if(N(v))mx=i+1});if(aso.pact)mx=Math.max(mx,N(aso.pact.lvl))}catch(x){}
  if(S.classes.length){var hi=S.sp.list.filter(function(s){return spCounts(s)&&N(s.lv)>mx});if(hi.length)flags.push((mx?'Highest spell slot is level '+mx:'No spell slots yet')+', but the sheet has '+hi.map(function(s){return s.n+' (level '+N(s.lv)+')'}).join(', ')+'.')}
  ABILS.forEach(function(a){if(N(S.ab[a])>20)flags.push(AN[a]+' is '+N(S.ab[a])+' (above 20 needs an Epic Boon or magic item).')});
  if(hp&&N(S.hp.max)>hp[1])flags.push('Max HP '+N(S.hp.max)+' is above the highest possible roll total ('+hp[1]+').');
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="DM check"><div class="sh-h"><h3>DM check</h3><button class="btn" data-act="close">Done</button></div>'
    +'<p class="note">'+esc(S.name||'Unnamed')+' · Level '+S.level+' '+esc(S.cls||'')+'. Hand this screen to your DM.</p>'+(function(){var q=advData().q,m=advMarks();return '<p class="note">Adventurer: '+esc(advRank(m).r[0])+' rank, '+m+' marks from '+q.length+' quest'+(q.length===1?'':'s')+(q.length?' ('+q.map(function(x){return esc(x.n)+' '+N(x.sk)}).join(', ')+')':'')+'.</p>'})()
    +(flags.length?'<div class="card dmflag"><b>Worth a look</b>'+flags.map(function(f){return '<p>'+esc(f)+'</p>'}).join('')+'</div>':'<div class="card dmok"><b>No rule flags</b><p class="hint" style="margin:0">Spell counts, scores and HP are within the rules.</p></div>')
    +(lim.length?'<h4>Spell counts</h4><div class="dml">'+lim.map(function(l){var over=l[1]>l[2];return '<div class="dmr'+(over?' over':'')+'"><b>'+esc(l[0])+'</b><small>'+l[1]+' of '+l[2]+'</small></div>'}).join('')+'</div><p class="hint">Spells granted by feats, species, items and subclasses don\'t count.</p>':'')
    +(hp?'<h4>Hit points</h4><div class="dml"><div class="dmr"><b>Max HP '+N(S.hp.max)+'</b><small>average '+hp[0]+' · highest possible '+hp[1]+'</small></div></div>':'')
    +lst('Custom',groups.custom,'cust','Typed in by the player, or not found in the book data. Check these against the source.')
    +lst('Edited',groups.edited,'cust','Started from the book or the builder, then the text was changed.')
    +lst('Picked by the player',groups.picked,'pick','Taken from the book list, so the text is right. Check the player was allowed to take it.')
    +'<p class="hint">'+groups.auto+' entries were added by the builder or level up'+(groups.old?', '+groups.old+' were made before tracking started (v1.41) and can\'t be sorted.':'.')+'</p></div>';
  return h}
function yrChips(act,cur){cur=cur||'';return '<div class="chips" style="margin:6px 0">'+[['','Both years'],['2014','2014'],['2024','2024']].map(function(c){return '<button class="chip'+(cur===c[0]?' on':'')+'" data-act="'+act+'" data-v="'+c[0]+'" aria-pressed="'+(cur===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>'}
/* proficiency and strength warnings for gear (like the original app) */
function featPros(){var o=[];S.feats.forEach(function(f){if(/(one|two) of the following/i.test(f.d||''))return;String((f.n||'')+'. '+(f.d||'')).replace(/\s+/g,' ').replace(/([.!?])\s+/g,'$1\n').split('\n').forEach(function(s){
    if(!/\b(gain|gains|have|get|learn|trained|training|proficient|proficiency)\b/i.test(s)||/prerequisite|must (have|be|already)|\bif you (are|have|were)|requires?\b|already have/i.test(s))return;
    if(!/(proficiency|proficient|training|trained)/i.test(s))return;o.push(s.toLowerCase())})});return o.join(' ')}
function proList(){var L=(S.wpro||[]).map(norm),t=(String(S.prof||'')+' '+featPros()).toLowerCase();if(L.indexOf(norm('all armor'))>=0||/all armou?r/.test(t))['light armor','medium armor','heavy armor'].forEach(function(x){L.push(norm(x))});[['light armor',/light( and medium)? armou?r|light,/],['medium armor',/medium armou?r|medium (and|or) heavy armou?r/],['heavy armor',/heavy armou?r/],['shield',/shields?\b/],['simple weapon',/simple (?:and martial |or martial )?weapons?/],['martial weapon',/martial weapons?/]].forEach(function(x){if(x[1].test(t))L.push(norm(x[0]))});return L}
function itemWarn(t){var e=eGet(S,itemRefOf(t));if(!e)return '';var L=proList();if(!L.length)return '';var w=[];
  if(e.k==='a'&&N(t.eq)){var cat=norm(e.ar==='Shield'?'shield':e.ar+' armor');if(L.indexOf(cat)<0&&L.indexOf(norm(e.n))<0)w.push('Not proficient');if(N(e.st)&&abv('str')<N(e.st))w.push('Needs Str '+e.st)}
  if(e.k==='w'&&!weaponProf({wpro:L.map(function(x){return x})},e)&&!weaponProf(S,e))w.push('Not proficient');
  if(N(t.pok))w=w.filter(function(x){return x!=='Not proficient'});
  return w.map(function(x){return ' <span class="tag cust">'+x+'</span>'}).join('')}
function costCp(c){var m=String(c||'').replace(/,/g,'').match(/([\d.]+)\s*(cp|sp|ep|gp|pp)/i);return m?+m[1]*{cp:1,sp:10,ep:50,gp:100,pp:1000}[m[2].toLowerCase()]:0}
function itemsSummary(){var n=0,cp=0;S.items.forEach(function(t){var q=N(t.q);n+=q;var e=eGet(S,itemRefOf(t))||(itemByName(t.n)?eGet(S,itemByName(t.n)):null);if(e)cp+=costCp(e.c)*q});
  return S.items.length?'<p class="note isum">'+S.items.length+' entr'+(S.items.length===1?'y':'ies')+' · '+n+' item'+(n===1?'':'s')+(cp?' · worth about '+(cp>=100?Math.round(cp/100)+' gp':cp+' cp')+' at book prices':'')+'</p>':''}
/* random name for the builder, flavored by species */
var RN={elf:[['Ae','Thal','Lia','Syl','Ela','Fae','Ili','Va'],['rin','wyn','thas','ndra','riel','lith','neth','sar']],dwarf:[['Thor','Bru','Dag','Gim','Hel','Kil','Ror','Vond'],['in','dak','grim','rek','na','dra','bek','hild']],halfling:[['Pip','Mer','Ros','Cor','Lav','Wil','Tob','Bree'],['pin','ry','ie','do','a','lo','by','wick']],gnome:[['Fiz','Bim','Nim','Zook','Wren','Ori','Tink','Gal'],['zle','ble','wick','ana','sprocket','lin','ko','dabble']],orc:[['Gor','Ush','Thok','Mog','Shar','Kra','Dur','Yev'],['ash','nak','ra','gul','ka','gar','ok','rash']],dragon:[['Ar','Kriv','Bala','Sora','Medr','Nala','Tor','Vyr'],['jhan','ash','sar','nax','ith','thra','inn','oth']],tiefling:[['Ak','Mor','Lev','Dam','Ori','Nem','Zar','Cri'],['menos','thai','ia','akos','bis','eia','ius','ella']],any:[['Al','Bran','Cor','Der','Elin','Fen','Gwen','Hal','Ivo','Jas','Kae','Lor','Mar','Nia','Ros','Tam'],['ric','a','wen','ford','ias','ra','eth','an','o','ine','mund','is']]};
var RNS=['the Bold','Ashfall','Brightwater','Stormbrook','Ironhand','Thornwood','Duskmantle','Oakenshield','Gallowglass','Swiftwind','Emberheart','Mossbottom'];
function randName(){var sp=(W&&wSp())||null,k=String(sp?sp.name:'').toLowerCase(),key=Object.keys(RN).filter(function(x){return x!=='any'&&k.indexOf(x)>=0})[0]||(k.indexOf('goliath')>=0?'orc':'any'),L=RN[key],r=function(a){return a[Math.floor(Math.random()*a.length)]};
  return r(L[0])+r(L[1])+(Math.random()<.6?' '+r(RNS):'')}
function senseShort(){try{var A=defAuto(),hid=(S.def&&S.def.hide)||[],L=Object.keys(A.sen).filter(function(w){return hid.indexOf('sen:'+w)<0}).concat((S.def&&S.def.sen)||[]);return L.length?'<br>'+esc(L.map(function(w){return w.replace(/^(\w)(\w+) (\d+) ft$/i,function(m,a,b,c){return a.toUpperCase()+b+' '+c})}).join(', ')):''}catch(x){return ''}}
function spChoiceState(){if(!S.classes.length)return '<span data-c="prepn"></span> prepared';var L=dmLimits(),o=[],u=[];L.forEach(function(l){if(/Spellbook/.test(l[0]))return;var w=/Cantrip/.test(l[0])?'cantrip':/known/.test(l[0])?'known':'prepared',d=l[1]-l[2];if(d>0)o.push(d+' '+w+(w==='cantrip'&&d>1?'s':'')+' over');else if(d<0)u.push(-d+' '+w+(w==='cantrip'&&d<-1?'s':''))});
  return o.length?'<span class="warnt">'+o.join(', ')+'</span>':u.length?u.join(', ')+' to pick':'All set'}
function spcHTML(){var L=dmLimits(),C=S.sp.list.map(function(s,i){return[s,i]}).filter(function(x){return spCounts(x[0])}),NC=S.sp.list.map(function(s,i){return[s,i]}).filter(function(x){return N(x[0].nc)});
  var row=function(x,on){var s=x[0];return '<div class="dmr"><b>'+esc(s.n)+'</b><small>'+(N(s.lv)?'Level '+N(s.lv)+(N(s.prep)?' · prepared':' · not prepared'):'Cantrip')+'</small><button class="btn" data-act="spnc" data-i="'+x[1]+'">'+(on?'Doesn\'t count':'Counts again')+'</button></div>'};
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Spell choices"><div class="sh-h"><h3>Spell choices</h3><button class="btn" data-act="close">Done</button></div>'
    +'<div class="dml">'+L.map(function(l){var over=l[1]>l[2];return '<div class="dmr'+(over?' over':'')+'"><b>'+esc(l[0])+'</b><small>'+l[1]+' of '+l[2]+'</small></div>'}).join('')+'</div>'
    +'<p class="hint">Spells from feats, species, items and subclasses (always prepared) don\'t count. Extra cantrips from features like Thaumaturge or Magician raise the cantrip limit.</p>'
    +'<h4>Cantrips that count</h4><div class="dml">'+(C.filter(function(x){return !N(x[0].lv)}).map(function(x){return row(x,1)}).join('')||'<p class="empty">None.</p>')+'</div>'
    +'<h4>Prepared spells that count</h4><div class="dml">'+(C.filter(function(x){return N(x[0].lv)&&N(x[0].prep)}).map(function(x){return row(x,1)}).join('')||'<p class="empty">None.</p>')+'</div>'
    +(NC.length?'<h4>You marked as not counting</h4><div class="dml">'+NC.map(function(x){return row(x,0)}).join('')+'</div>':'')
    +'<p class="hint">Got a spell from somewhere the app missed, like a species trait or a magic item? Tap Doesn\'t count on it. The DM check lists what you marked.</p></div>'}
/* builder pick lists: search + year chips + cards, like the original's builder */
var WPL={open:{},q:{},yr:{},n:{},o:{}};
function wPick(path,label,opts,cur){WPL.o[path]=opts;var sel=opts.filter(function(o){return o[0]===cur})[0];
  if(sel&&!WPL.open[path])return '<div class="fld"><span>'+esc(label)+'</span></div><div class="wpc on"><div><b>'+esc(sel[1])+'</b>'+(sel[2]?'<small>'+esc(sel[2])+'</small>':'')+'</div><button class="btn" data-act="wplopen" data-p="'+path+'">Change</button></div>';
  var yr=WPL.yr[path]||'';
  return '<div class="fld"><span>'+esc(label)+'</span></div><label class="fld isearch"><span>Search</span><input type="search" data-wq="'+path+'" value="'+esc(WPL.q[path]||'')+'" placeholder="Search options" autocomplete="off"></label>'
    +'<div class="chips" style="margin:6px 0">'+[['','All'],['2024','2024'],['2014','2014']].map(function(c){return '<button class="chip'+(yr===c[0]?' on':'')+'" data-act="wplyr" data-p="'+path+'" data-v="'+c[0]+'" aria-pressed="'+(yr===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>'
    +'<div class="wplw"><div class="wpl" id="wpl-'+path+'">'+wPickRows(path,cur)+'</div></div>'}
function wPickRows(path,cur){var q=String(WPL.q[path]||'').trim().toLowerCase(),yr=WPL.yr[path]||'',n=WPL.n[path]||40;
  var L=(WPL.o[path]||[]).filter(function(o){return(!yr||!o[3]||o[3]===yr)&&(!q||(o[1]+' '+(o[2]||'')).toLowerCase().indexOf(q)>=0)});
  return (L.length?L.slice(0,n).map(function(o){return '<button class="wpc'+(o[0]===cur?' on':'')+'" data-act="wpick" data-p="'+path+'" data-v="'+esc(o[0])+'"><b>'+esc(o[1])+'</b>'+(o[2]?'<small>'+esc(o[2])+'</small>':'')+'</button>'}).join(''):'<p class="empty">Nothing matches.</p>')
    +(L.length>n?'<button class="btn" data-act="wplmore" data-p="'+path+'">Show more ('+(L.length-n)+' left)</button>':'')}
function asiTxt(a){return Object.keys(a||{}).map(function(k){return(a[k]>0?'+':'')+a[k]+' '+k.toUpperCase()}).join(', ')}
/* phone back button in the Android app: close the popup, then the sheet, then ask before exiting */
var BKX=0;function backBtn(A){if(MOD==='wiz'&&W&&W.step>0){var ns=W.step-1;while(ns>0&&wSkip(ns))ns--;W.step=ns;paintModal();var sh0=$('#modal .sheet');if(sh0)sh0.scrollTop=0;return}
  if(MOD||!HOME){if(navDepth()>0&&!NAVD.ign){try{history.back();return}catch(x){}}
    if(MOD){if(MOD==='note'&&NT&&NT.ret){var rt=NT.ret;NT=null;touch();MOD=rt;paintModal();render();return}MOD=null;paintModal();render();return}
    HOME=true;render(false);return}
  var now=Date.now();if(now-BKX<2200){try{A.exitApp()}catch(x){}return}BKX=now;show('Back','press again to exit')}
(function(){try{var C=window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;if(!A||!A.addListener)return;A.addListener('backButton',function(){if(document.getElementById('doomov'))return;backBtn(A)})}catch(x){}})();
